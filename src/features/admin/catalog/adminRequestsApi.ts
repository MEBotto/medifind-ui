import { baseApi } from "@/services/baseApi";
import type { AdminOwner } from "@/features/admin/adminApi";
import type {
  CatalogRequest,
  CatalogRequestType,
  RequestPage,
  RequestStatus,
  Review,
} from "@/features/catalog/catalogRequestsApi";

export type AdminRequestFilters = {
  owner: AdminOwner;
  page: number;
  limit: number;
  status?: RequestStatus;
  type?: CatalogRequestType;
  search?: string;
  pharmacyId?: string;
  sort: "newest" | "oldest";
};
export type ProposalImage = { id: string; position: number; imageUrl: string };
import type { ReviewImageSelection } from "./reviewImageDraft";
type AdminReview =
  | (Extract<Review, { decision: "APPROVE" }> & {
      imageSelection?: ReviewImageSelection;
    })
  | Exclude<Review, { decision: "APPROVE" }>;

export const adminRequestsApi = baseApi
  .enhanceEndpoints({
    addTagTypes: [
      "AdminCatalogRequests",
      "CatalogRequests",
      "AdminMasterCatalog",
      "Catalog",
      "Inventory",
      "Category",
      "Laboratory",
      "Notifications",
      "CatalogFilters",
    ],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      adminCatalogRequests: builder.query<RequestPage, AdminRequestFilters>({
        query: ({ owner, ...params }) => ({
          url: "/catalog-requests/page",
          params,
          sessionOwner: owner,
          cache: "no-store",
        }),
        providesTags: ["AdminCatalogRequests"],
        keepUnusedDataFor: 0,
      }),
      adminRequestImages: builder.query<
        ProposalImage[],
        { owner: AdminOwner; id: string }
      >({
        query: ({ owner, id }) => ({
          url: `/catalog-requests/${encodeURIComponent(id)}/images`,
          sessionOwner: owner,
          cache: "no-store",
        }),
        providesTags: ["AdminCatalogRequests"],
        keepUnusedDataFor: 0,
      }),
      adminReviewRequest: builder.mutation<
        CatalogRequest,
        { owner: AdminOwner; id: string; body: AdminReview }
      >({
        query: ({ owner, id, body }) => ({
          url: `/catalog-requests/${encodeURIComponent(id)}/review`,
          method: "PATCH",
          body,
          sessionOwner: owner,
        }),
        invalidatesTags: (_result, error) =>
          error
            ? []
            : [
                "AdminCatalogRequests",
                "CatalogRequests",
                "AdminMasterCatalog",
                "Catalog",
                "Inventory",
                "Category",
                "Laboratory",
                "Notifications",
                "CatalogFilters",
              ],
      }),
    }),
  });
export const {
  useAdminCatalogRequestsQuery,
  useAdminRequestImagesQuery,
  useAdminReviewRequestMutation,
} = adminRequestsApi;
