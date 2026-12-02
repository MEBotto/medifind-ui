import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";

import { clearSession, setSession } from "@/features/auth/authSlice";

import type { AuthState, Session } from "@/features/auth/authSlice";

// Request types

export interface RequestSessionOwner {
  userId: string;
  role?: string;
  generation?: number;
}

export interface SessionFetchArgs extends FetchArgs {
  sessionOwner?: RequestSessionOwner;
}

type Query = BaseQueryFn<
  string | SessionFetchArgs,
  unknown,
  FetchBaseQueryError
>;

type QueryApi = Parameters<Query>[1];
type QueryOptions = Parameters<Query>[2];

interface SessionSnapshot {
  userId: string | null;
  role: string | null;
  generation: number;
}

// Base HTTP configuration

const rawQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || "/api",

  timeout: 15000,

  credentials: "include",
});

// Authentication helpers

function getAuthState(api: QueryApi): AuthState {
  return (
    api.getState() as {
      auth: AuthState;
    }
  ).auth;
}

function captureSession(api: QueryApi): SessionSnapshot {
  const auth = getAuthState(api);

  return {
    userId: auth.session?.user.id ?? null,

    role: auth.session?.user.role ?? null,

    generation: auth.generation,
  };
}

function isSessionCurrent(api: QueryApi, snapshot: SessionSnapshot): boolean {
  const current = captureSession(api);

  return (
    current.userId === snapshot.userId &&
    current.role === snapshot.role &&
    current.generation === snapshot.generation
  );
}

function isExpectedOwner(api: QueryApi, owner?: RequestSessionOwner): boolean {
  if (!owner) {
    return true;
  }

  const auth = getAuthState(api);

  return (
    auth.initialized &&
    auth.session?.user.id === owner.userId &&
    (owner.role === undefined || auth.session.user.role === owner.role) &&
    (owner.generation === undefined || auth.generation === owner.generation)
  );
}

function sessionChangedError(): {
  error: FetchBaseQueryError;
} {
  return {
    error: {
      status: "CUSTOM_ERROR",

      error: "The authentication session changed during the request.",

      data: {
        code: "SESSION_CHANGED",

        message: "La sesión cambió durante la operación.",
      },
    },
  };
}

// Request helpers

function getRequestOwner(
  args: string | SessionFetchArgs,
): RequestSessionOwner | undefined {
  return typeof args === "string" ? undefined : args.sessionOwner;
}

function createHttpRequest(
  args: string | SessionFetchArgs,
  token?: string,
): FetchArgs {
  if (typeof args === "string") {
    const headers = new Headers();

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    return {
      url: args,
      headers,
    };
  }

  const request: SessionFetchArgs = {
    ...args,
  };

  // Internal metadata must never be
  // forwarded to fetch or the backend.

  delete request.sessionOwner;

  const headers = new Headers(request.headers as HeadersInit | undefined);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  } else {
    headers.delete("Authorization");
  }

  return {
    ...request,
    headers,
  };
}

// Refresh coordination

const activeRefreshes = new Map<string, Promise<boolean>>();

function getRefreshKey(snapshot: SessionSnapshot): string {
  return JSON.stringify([snapshot.userId, snapshot.role, snapshot.generation]);
}

function refresh(
  api: QueryApi,
  options: QueryOptions,
  snapshot: SessionSnapshot,
  token: string,
): Promise<boolean> {
  if (!snapshot.userId || !isSessionCurrent(api, snapshot)) {
    return Promise.resolve(false);
  }

  const key = getRefreshKey(snapshot);

  const existing = activeRefreshes.get(key);

  if (existing) {
    return existing;
  }

  const run = async (): Promise<boolean> => {
    if (!isSessionCurrent(api, snapshot)) {
      return false;
    }

    const currentToken = getAuthState(api).session?.token;

    if (!currentToken) {
      return false;
    }

    // Another operation may have already
    // refreshed the token.

    if (currentToken !== token) {
      return true;
    }

    const controller = new AbortController();

    const result = await rawQuery(
      createHttpRequest(
        {
          url: "/auth/refresh",
          method: "POST",
        },

        token,
      ),

      {
        ...api,

        signal: controller.signal,

        abort: () => controller.abort(),
      },

      options,
    );

    // Never apply a refresh response
    // to another authentication session.

    if (!isSessionCurrent(api, snapshot)) {
      return false;
    }

    const latestToken = getAuthState(api).session?.token;

    if (latestToken !== token) {
      return Boolean(latestToken);
    }

    if (result.data) {
      const data = (
        result.data as {
          data?: Session;
        }
      ).data;

      if (
        data?.token &&
        data.user?.id === snapshot.userId &&
        data.user.role === snapshot.role
      ) {
        api.dispatch(setSession(data));

        return isSessionCurrent(api, snapshot);
      }
    }

    if (result.error?.status === 401 || result.error?.status === 403) {
      if (isSessionCurrent(api, snapshot)) {
        api.dispatch(clearSession());
      }
    }

    return false;
  };

  const operation: Promise<boolean> = Promise.resolve()
    .then(async (): Promise<boolean> => {
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.locks?.request === "function"
      ) {
        return await navigator.locks.request("medifind-auth", run);
      }

      return await run();
    })
    .catch(() => false)
    .finally(() => {
      activeRefreshes.delete(key);
    });

  activeRefreshes.set(key, operation);

  return operation;
}

// Authentication endpoints

const AUTH_ENDPOINTS = new Set([
  "login",
  "register",
  "refresh",
  "logout",
  "renewSession",
]);

// Protected base query

const baseQuery: Query = async (args, api, options) => {
  const owner = getRequestOwner(args);

  if (api.signal.aborted || !isExpectedOwner(api, owner)) {
    return sessionChangedError();
  }

  const snapshot = captureSession(api);

  const session = getAuthState(api).session;

  const token = session?.token;

  // Capture the token explicitly.
  // Do not retrieve a different token
  // asynchronously from prepareHeaders.

  const result = await rawQuery(
    createHttpRequest(args, token),

    api,

    options,
  );

  if (
    api.signal.aborted ||
    !isSessionCurrent(api, snapshot) ||
    !isExpectedOwner(api, owner)
  ) {
    return sessionChangedError();
  }

  // Authentication endpoints must not
  // recursively trigger token refresh.

  if (
    result.error?.status !== 401 ||
    !session ||
    !token ||
    AUTH_ENDPOINTS.has(api.endpoint)
  ) {
    return result;
  }

  const latestToken = getAuthState(api).session?.token;

  if (!latestToken) {
    return result;
  }

  // Refresh only if the token has not
  // already changed within this session.

  if (latestToken === token) {
    const refreshed = await refresh(api, options, snapshot, token);

    if (
      !isSessionCurrent(api, snapshot) ||
      !isExpectedOwner(api, owner) ||
      api.signal.aborted
    ) {
      return sessionChangedError();
    }

    if (!refreshed) {
      return result;
    }
  }

  // Validate again before retrying.

  if (
    api.signal.aborted ||
    !isSessionCurrent(api, snapshot) ||
    !isExpectedOwner(api, owner)
  ) {
    return sessionChangedError();
  }

  const refreshedToken = getAuthState(api).session?.token;

  if (!refreshedToken) {
    return sessionChangedError();
  }

  const retryResult = await rawQuery(
    createHttpRequest(args, refreshedToken),

    api,

    options,
  );

  // Discard responses belonging to
  // an expired or replaced session.

  if (
    api.signal.aborted ||
    !isSessionCurrent(api, snapshot) ||
    !isExpectedOwner(api, owner)
  ) {
    return sessionChangedError();
  }

  return retryResult;
};

// RTK Query API

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery,

  endpoints: (builder) => ({
    renewSession: builder.mutation<boolean, void>({
      queryFn: async (_arg, api, options) => {
        const snapshot = captureSession(api);

        const token = getAuthState(api).session?.token;

        if (!token) {
          return {
            data: false,
          };
        }

        const renewed = await refresh(api, options, snapshot, token);

        return {
          data:
            renewed && !api.signal.aborted && isSessionCurrent(api, snapshot),
        };
      },
    }),
  }),
});
