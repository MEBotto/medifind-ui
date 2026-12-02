import type {
  Middleware,
  ThunkDispatch,
  UnknownAction,
} from "@reduxjs/toolkit";

import type { AuthState } from "@/features/auth/authSlice";

import { baseApi } from "@/services/baseApi";

interface StateWithAuth {
  auth: AuthState;
}

type SessionDispatch = ThunkDispatch<StateWithAuth, unknown, UnknownAction>;

export const sessionIsolationMiddleware: Middleware<
  object,
  StateWithAuth,
  SessionDispatch
> = (store) => (next) => (action) => {
  const previousGeneration = store.getState().auth.generation;

  const result = next(action);

  const currentGeneration = store.getState().auth.generation;

  if (previousGeneration === currentGeneration) {
    return result;
  }

  // Cancel running queries

  const runningQueries = store.dispatch(baseApi.util.getRunningQueriesThunk());

  for (const query of runningQueries) {
    query.abort();
  }

  // Cancel running mutations

  const runningMutations = store.dispatch(
    baseApi.util.getRunningMutationsThunk(),
  );

  for (const mutation of runningMutations) {
    mutation.abort();
  }

  // Clear RTK Query cache

  store.dispatch(baseApi.util.resetApiState());

  return result;
};
