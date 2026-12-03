import { baseApi } from "@/services/baseApi";

import type {
  ProfileOwner,
  ProfileResponse,
} from "@/features/users/types/profile.types";

import type {
  ActiveSession,
  RevokeSessionInput,
} from "@/features/users/types/session.types";

export const sessionsApi = baseApi
  .enhanceEndpoints({
    addTagTypes: ["MySessions"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      // Get active sessions

      getMySessions: builder.query<ActiveSession[], ProfileOwner>({
        query: (owner) => ({
          url: "/users/me/sessions",
          sessionOwner: owner,
        }),

        transformResponse: (response: ProfileResponse<ActiveSession[]>) =>
          response.data,

        providesTags: (_result, _error, owner) => [
          {
            type: "MySessions",
            id: owner.userId,
          },
        ],

        keepUnusedDataFor: 0,
      }),

      // Revoke a specific session

      revokeMySession: builder.mutation<void, RevokeSessionInput>({
        query: ({ owner, sessionId }) => ({
          url: `/users/me/sessions/${encodeURIComponent(sessionId)}`,
          method: "DELETE",
          sessionOwner: owner,
        }),

        invalidatesTags: (_result, error, { owner }) =>
          !error
            ? [
                {
                  type: "MySessions",
                  id: owner.userId,
                },
              ]
            : [],
      }),

      // Revoke all sessions except the current one

      revokeOtherSessions: builder.mutation<void, ProfileOwner>({
        query: (owner) => ({
          url: "/users/me/sessions/others",
          method: "DELETE",
          sessionOwner: owner,
        }),

        invalidatesTags: (_result, error, owner) =>
          !error
            ? [
                {
                  type: "MySessions",
                  id: owner.userId,
                },
              ]
            : [],
      }),
    }),
  });

export const {
  useGetMySessionsQuery,
  useRevokeMySessionMutation,
  useRevokeOtherSessionsMutation,
} = sessionsApi;
