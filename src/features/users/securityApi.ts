import { store } from "@/app/store";

import { clearSession } from "@/features/auth/authSlice";

import type { ProfileOwner } from "@/features/users/types/profile.types";

import type {
  ChangePasswordDTO,
  SecurityApiError,
} from "@/features/users/types/security.types";

function isCurrentOwner(owner: ProfileOwner) {
  const { auth } = store.getState();

  return (
    auth.initialized &&
    auth.session?.user.id === owner.userId &&
    auth.generation === owner.generation &&
    (owner.role === undefined || auth.session.user.role === owner.role)
  );
}

export async function changeMyPassword(
  owner: ProfileOwner,
  data: ChangePasswordDTO,
): Promise<boolean> {
  async function execute() {
    if (!isCurrentOwner(owner)) {
      throw {
        code: "SESSION_CHANGED",
      } satisfies SecurityApiError;
    }

    const token = store.getState().auth.session?.token;

    if (!token) {
      throw {
        code: "SESSION_CHANGED",
      } satisfies SecurityApiError;
    }

    const baseUrl = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

    let response: Response;

    try {
      response = await fetch(`${baseUrl}/users/me/password`, {
        method: "PATCH",

        credentials: "omit",

        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },

        body: JSON.stringify(data),

        cache: "no-store",

        signal: AbortSignal.timeout(15000),
      });
    } catch {
      throw {
        code: "PASSWORD_REQUEST_UNCERTAIN",
      } satisfies SecurityApiError;
    }

    if (!isCurrentOwner(owner)) {
      return false;
    }

    if (!response.ok) {
      const error = await response.json().catch(() => null);

      throw {
        status: response.status,
        code: error?.code,
        message: error?.message,
      } satisfies SecurityApiError;
    }

    // Successful password change invalidates
    // all previous authentication credentials.

    store.dispatch(clearSession());

    return true;
  }

  // Coordinate with the existing authentication
  // refresh and logout operations.

  if (typeof navigator.locks?.request === "function") {
    return navigator.locks.request("medifind-auth", execute);
  }

  return execute();
}
