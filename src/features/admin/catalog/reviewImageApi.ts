import { baseApi } from "@/services/baseApi";
import type { AdminOwner } from "@/features/admin/adminApi";
export const reviewImageApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    stageReviewImage: builder.mutation<
      { id: string },
      { owner: AdminOwner; id: string; file: Blob }
    >({
      query: ({ owner, id, file }) => ({
        url: `/catalog-requests/${encodeURIComponent(id)}/review-images/stage`,
        method: "POST",
        body: file,
        headers: { "Content-Type": file.type },
        sessionOwner: owner,
      }),
    }),
  }),
});
export const { useStageReviewImageMutation } = reviewImageApi;
