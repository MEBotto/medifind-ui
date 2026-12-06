import { baseApi } from "@/services/baseApi";
import type { InventoryOwner } from "@/features/inventory/inventoryApi";
import type { NamedReference } from "./catalogApi";

export type RequestStatus = "PENDING" | "APPROVED" | "REJECTED";
export type CatalogRequestType =
  | "PRODUCT"
  | "LABORATORY"
  | "CATEGORY"
  | "PRODUCT_IMAGES";
export type ProductPayload = {
  name: string;
  description?: string;
  barcode?: string;
  presentation?: string;
  dose?: number;
  unit?: string;
  laboratoryId?: string;
  categoryId?: string;
  parentRequestId?: string;
};
export type CatalogRequestInput =
  | { type: "PRODUCT"; payload: ProductPayload; imageIds?: string[] }
  | { type: "LABORATORY" | "CATEGORY"; payload: { name: string } }
  | {
      type: "PRODUCT_IMAGES";
      payload: { name: string; productId: string };
      imageIds: string[];
    };
export type ReviewedCatalogPayload = {
  name: string;
  description?: string | null;
  barcode?: string | null;
  presentation?: string | null;
  dose?: number | null;
  unit?: string | null;
  laboratoryId?: string | null;
  categoryId?: string | null;
};
export type CatalogRequest = (
  | { type: "PRODUCT"; payload: ProductPayload }
  | { type: "LABORATORY" | "CATEGORY"; payload: { name: string } }
  | { type: "PRODUCT_IMAGES"; payload: { name: string; productId: string } }
) & {
  id: string;
  status: RequestStatus;
  createdAt: string;
  reviewedAt: string | null;
  rejectionReason: string | null;
  pharmacy?: NamedReference;
  laboratoryName?: string | null;
  categoryName?: string | null;
  parentRequest?: { id: string; status: RequestStatus };
  reviewedPayload?: ReviewedCatalogPayload | null;
  reviewNotes?: string | null;
  resolvedEntityId?: string | null;
  resolution?: "CREATED" | "LINKED" | null;
  reviewedLaboratoryName?: string | null;
  reviewedCategoryName?: string | null;
};
export type Review =
  | { decision: "APPROVE"; payload?: ProductPayload; notes?: string }
  | { decision: "LINK"; entityId: string; notes?: string }
  | { decision: "REJECT"; reason: string; notes?: string };
export type RequestPageInput = InventoryOwner & {
  page: number;
  limit: number;
  status?: RequestStatus;
  type?: CatalogRequestType;
  search?: string;
  sort: "newest" | "oldest";
};
export interface RequestPage {
  requests: CatalogRequest[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  summary: Record<RequestStatus, number>;
}
export type ReferenceType = "LABORATORY" | "CATEGORY";
export interface ReferencePage {
  data: NamedReference[];
  pagination: { page: number; limit: number; hasMore: boolean };
}
const sessionOwner = (owner: InventoryOwner) => ({
  userId: owner.userId,
  generation: owner.generation,
  role: "PHARMACIST",
});

export const catalogRequestsApi = baseApi
  .enhanceEndpoints({
    addTagTypes: [
      "CatalogRequests",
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
      getCatalogRequests: builder.query<CatalogRequest[], RequestStatus | void>(
        {
          query: (status) => ({
            url: "/catalog-requests",
            params: status ? { status } : undefined,
            cache: "no-store",
          }),
          providesTags: ["CatalogRequests"],
        },
      ),
      createCatalogRequest: builder.mutation<
        CatalogRequest,
        CatalogRequestInput
      >({
        query: (body) => ({ url: "/catalog-requests", method: "POST", body }),
        invalidatesTags: ["CatalogRequests"],
      }),
      reviewCatalogRequest: builder.mutation<
        CatalogRequest,
        { id: string; body: Review }
      >({
        query: ({ id, body }) => ({
          url: "/catalog-requests/" + encodeURIComponent(id) + "/review",
          method: "PATCH",
          body,
        }),
        invalidatesTags: [
          "CatalogRequests",
          "Catalog",
          "Inventory",
          "Category",
          "Laboratory",
          "Notifications",
          "CatalogFilters",
        ],
      }),
      getMyCatalogRequestsPage: builder.query<RequestPage, RequestPageInput>({
        query: ({ userId, generation, pharmacyId, ...params }) => ({
          url: "/catalog-requests/page",
          params,
          cache: "no-store",
          sessionOwner: sessionOwner({ userId, generation, pharmacyId }),
        }),
        providesTags: ["CatalogRequests"],
        keepUnusedDataFor: 0,
      }),
      searchCatalogReferences: builder.query<
        ReferencePage,
        InventoryOwner & {
          type: ReferenceType;
          search: string;
          page: number;
          limit: number;
        }
      >({
        query: ({ userId, generation, pharmacyId, ...params }) => ({
          url: "/catalog-requests/references/search",
          params,
          cache: "no-store",
          sessionOwner: sessionOwner({ userId, generation, pharmacyId }),
        }),
        providesTags: (_result, _error, arg) => [
          arg.type === "LABORATORY" ? "Laboratory" : "Category",
        ],
        keepUnusedDataFor: 60,
      }),
      stageCatalogImage: builder.mutation<
        { id: string },
        { owner: InventoryOwner; file: Blob }
      >({
        query: ({ owner, file }) => ({
          url: "/catalog-requests/images/stage",
          method: "POST",
          body: file,
          headers: { "Content-Type": file.type },
          sessionOwner: sessionOwner(owner),
        }),
      }),
      getRequestImages: builder.query<
        { id: string; position: number; imageUrl: string }[],
        { owner: InventoryOwner; id: string }
      >({
        query: ({ owner, id }) => ({
          url: `/catalog-requests/${encodeURIComponent(id)}/images`,
          cache: "no-store",
          sessionOwner: sessionOwner(owner),
        }),
        providesTags: ["CatalogRequests"],
        keepUnusedDataFor: 0,
      }),
      submitMyCatalogRequest: builder.mutation<
        CatalogRequest,
        { owner: InventoryOwner; body: CatalogRequestInput }
      >({
        query: ({ owner, body }) => ({
          url: "/catalog-requests",
          method: "POST",
          body,
          sessionOwner: sessionOwner(owner),
        }),
        invalidatesTags: ["CatalogRequests"],
      }),
    }),
  });
export const {
  useGetCatalogRequestsQuery,
  useLazyGetCatalogRequestsQuery,
  useCreateCatalogRequestMutation,
  useReviewCatalogRequestMutation,
  useGetMyCatalogRequestsPageQuery,
  useSubmitMyCatalogRequestMutation,
  useStageCatalogImageMutation,
  useGetRequestImagesQuery,
} = catalogRequestsApi;
