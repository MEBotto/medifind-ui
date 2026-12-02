import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: string | null;
  avatarId?: string | null;
  avatarUrl?: string | null;
}

export interface Session {
  user: AuthUser;
  token: string;
}

export interface AuthState {
  session: Session | null;
  initialized: boolean;
  generation: number;
}

export function tokenExpiry(token: string): number {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");

    const exp = JSON.parse(atob(payload)).exp;

    return typeof exp === "number" && Number.isFinite(exp) ? exp * 1000 : 0;
  } catch {
    return 0;
  }
}

const initialState: AuthState = {
  session: null,
  initialized: false,
  generation: 0,
};

const slice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    setSession: (state, { payload }: PayloadAction<Session>) => {
      const previousUser = state.session?.user;

      const identityChanged =
        !previousUser ||
        previousUser.id !== payload.user.id ||
        previousUser.role !== payload.user.role;

      if (identityChanged) {
        state.generation++;
      }

      state.session = payload;
      state.initialized = true;
    },

    clearSession: (state) => {
      state.generation++;

      state.session = null;
      state.initialized = true;
    },
  },
});

export const { setSession, clearSession } = slice.actions;

export default slice.reducer;

// Selectors

export const selectAuthSession = (state: { auth: AuthState }) =>
  state.auth.session;

export const selectAuthInitialized = (state: { auth: AuthState }) =>
  state.auth.initialized;

export const selectAuthGeneration = (state: { auth: AuthState }) =>
  state.auth.generation;

export const selectAuthUser = (state: { auth: AuthState }) =>
  state.auth.session?.user ?? null;
