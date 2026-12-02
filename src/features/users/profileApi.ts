import { baseApi } from "@/services/baseApi";
import type {
  MyProfile,
  ProfileOwner,
  AvatarData,
  UpdateAvatarInput,
  ProfileResponse,
} from "./types/profile.types";
export type {
  MyProfile,
  ProfileOwner,
  AvatarData,
} from "./types/profile.types";

export const profileApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["MyProfile"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getMyProfile: builder.query<MyProfile, ProfileOwner>({
        query: (owner) => ({ url: "/auth/me", sessionOwner: owner }),
        transformResponse: (r: ProfileResponse<MyProfile>) => r.data,
        providesTags: (_r, _e, owner) => [
          { type: "MyProfile", id: owner.userId },
        ],
        keepUnusedDataFor: 0,
      }),
      setMyAvatar: builder.mutation<AvatarData, UpdateAvatarInput>({
        query: ({ owner, file }) => ({
          url: "/users/me/avatar",
          method: file ? "PUT" : "DELETE",
          sessionOwner: owner,
          ...(file
            ? { body: file, headers: { "Content-Type": file.type } }
            : {}),
        }),
        transformResponse: (r: ProfileResponse<AvatarData>) => r.data,
        invalidatesTags: (r, _e, { owner }) =>
          r ? [{ type: "MyProfile", id: owner.userId }] : [],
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
            /* The component handles errors. */
          }
        },
      }),
    }),
  });
export const {
  useGetMyProfileQuery,
  useLazyGetMyProfileQuery,
  useSetMyAvatarMutation,
} = profileApi;
