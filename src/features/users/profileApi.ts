import { baseApi, type RequestSessionOwner } from '@/services/baseApi';
import type { AuthUser } from '@/features/auth/authSlice';

export type ProfileOwner = RequestSessionOwner & { generation: number };
export interface MyProfile extends AuthUser { pharmacyId: string | null; permissions: string[] }
export interface AvatarData { avatarId: string | null; avatarUrl: string | null }
type Envelope<T> = { data: T };

export const profileApi = baseApi.enhanceEndpoints({ addTagTypes: ['MyProfile'] }).injectEndpoints({
  endpoints: builder => ({
    getMyProfile: builder.query<MyProfile, ProfileOwner>({
      query: owner => ({ url: '/auth/me', sessionOwner: owner }),
      transformResponse: (response: Envelope<MyProfile>) => response.data,
      providesTags: ['MyProfile'],
      keepUnusedDataFor: 0,
    }),
    setMyAvatar: builder.mutation<AvatarData, { owner: ProfileOwner; file?: Blob }>({
      query: ({ owner, file }) => ({
        url: '/users/me/avatar',
        method: file ? 'PUT' : 'DELETE',
        sessionOwner: owner,
        ...(file ? { body: file, headers: { 'Content-Type': file.type } } : {}),
      }),
      transformResponse: (response: Envelope<AvatarData>) => response.data,
      invalidatesTags: result => result ? ['MyProfile'] : [],
      async onQueryStarted({ owner }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(profileApi.util.updateQueryData('getMyProfile', owner, draft => {
            draft.avatarId = data.avatarId;
            draft.avatarUrl = data.avatarUrl;
          }));
        } catch { /* The caller displays the mutation error. */ }
      },
    }),
    // Binary image data stays outside Redux; only a boolean result is dispatched.
    readPrivateImage: builder.mutation<boolean, { endpoint: string; owner: ProfileOwner; receive: (blob: Blob) => void }>({
      async queryFn({ endpoint, owner, receive }, api, _options, baseQuery) {
        if (!/^\/media\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(endpoint)) {
          return { error: { status: 'CUSTOM_ERROR', error: 'Invalid media endpoint' } };
        }
        const result = await baseQuery({ url: endpoint, sessionOwner: owner, cache: 'no-store',
          responseHandler: async response => response.ok ? response.blob() : response.json().catch(() => null) });
        if (result.error) return { error: result.error };
        if (api.signal.aborted || !(result.data instanceof Blob) || result.data.type !== 'image/webp') {
          return { error: { status: 'CUSTOM_ERROR', error: 'Invalid image response' } };
        }
        receive(result.data);
        return { data: true };
      },
    }),
  }),
});
export const { useGetMyProfileQuery, useSetMyAvatarMutation } = profileApi;
