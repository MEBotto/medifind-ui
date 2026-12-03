import { baseApi } from "@/services/baseApi";

import type {
  MyProfile,
  ProfileOwner,
  AvatarData,
  UpdateAvatarInput,
  UpdateMyProfileInput,
  ProfileResponse,
} from "./types/profile.types";

export type {
  MyProfile,
  ProfileOwner,
  AvatarData,
} from "./types/profile.types";

export const profileApi = baseApi
  .enhanceEndpoints({
    addTagTypes: ["MyProfile"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      // Get authenticated profile

      getMyProfile: builder.query<MyProfile, ProfileOwner>({
        query: (owner) => ({
          url: "/auth/me",
          sessionOwner: owner,
        }),

        transformResponse: (response: ProfileResponse<MyProfile>) =>
          response.data,

        providesTags: (_result, _error, owner) => [
          {
            type: "MyProfile",
            id: owner.userId,
          },
        ],

        keepUnusedDataFor: 0,
      }),

      // Update personal information

      updateMyProfile: builder.mutation<MyProfile, UpdateMyProfileInput>({
        query: ({ owner, data }) => ({
          url: "/users/me",
          method: "PATCH",
          body: data,
          sessionOwner: owner,
        }),

        transformResponse: (response: ProfileResponse<MyProfile>) =>
          response.data,

        invalidatesTags: (result, _error, { owner }) =>
          result
            ? [
                {
                  type: "MyProfile",
                  id: owner.userId,
                },
              ]
            : [],

        async onQueryStarted({ owner }, { dispatch, queryFulfilled }) {
          try {
            const { data } = await queryFulfilled;

            dispatch(
              profileApi.util.updateQueryData(
                "getMyProfile",
                owner,
                (draft) => {
                  draft.username = data.username;
                  draft.firstName = data.firstName;
                  draft.lastName = data.lastName;
                  draft.dni = data.dni;
                  draft.phone = data.phone;
                },
              ),
            );
          } catch {
            // Handled by the form.
          }
        },
      }),

      // Upload, replace or delete avatar

      setMyAvatar: builder.mutation<AvatarData, UpdateAvatarInput>({
        query: ({ owner, file }) => ({
          url: "/users/me/avatar",

          method: file ? "PUT" : "DELETE",

          sessionOwner: owner,

          ...(file
            ? {
                body: file,

                headers: {
                  "Content-Type": file.type,
                },
              }
            : {}),
        }),

        transformResponse: (response: ProfileResponse<AvatarData>) =>
          response.data,

        invalidatesTags: (result, _error, { owner }) =>
          result
            ? [
                {
                  type: "MyProfile",
                  id: owner.userId,
                },
              ]
            : [],

        async onQueryStarted({ owner }, { dispatch, queryFulfilled }) {
          try {
            const { data } = await queryFulfilled;

            dispatch(
              profileApi.util.updateQueryData(
                "getMyProfile",
                owner,
                (draft) => {
                  draft.avatarId = data.avatarId;
                  draft.avatarUrl = data.avatarUrl;
                },
              ),
            );
          } catch {
            // Handled by the component.
          }
        },
      }),
    }),
  });

export const {
  useGetMyProfileQuery,
  useLazyGetMyProfileQuery,
  useUpdateMyProfileMutation,
  useSetMyAvatarMutation,
} = profileApi;
