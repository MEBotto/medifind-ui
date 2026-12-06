import { baseApi, type RequestSessionOwner } from "@/services/baseApi";
import type {
  CatalogProduct,
  NamedReference,
} from "@/features/catalog/catalogApi";

export interface InventoryProduct extends CatalogProduct {
  imageUrl?: string | null;
  images?: { id: string; position: number; imageUrl: string }[];
}
export interface InventoryListing {
  id: string;
  product: InventoryProduct;
  pharmacy?: NamedReference;
  price: string | null;
  quantity: number;
  lowStockThreshold: number;
  active: boolean;
  updatedAt: string;
}
export interface InventoryUpdate {
  price?: string | null;
  quantity?: number;
  expectedQuantity?: number;
  lowStockThreshold?: number;
  active?: boolean;
}
export interface InventoryCreate extends Omit<
  InventoryUpdate,
  "expectedQuantity"
> {
  productId: string;
  pharmacyId?: string;
}
export interface InventoryOwner {
  userId: string;
  generation: number;
  pharmacyId: string;
}
function getSessionOwner(owner: InventoryOwner): RequestSessionOwner {
  return {
    userId: owner.userId,
    generation: owner.generation,
    role: "PHARMACIST",
  };
}
export type InventoryStatus =
  | "all"
  | "active"
  | "inactive"
  | "low"
  | "out"
  | "unpriced";
export type InventorySort = "recent" | "name" | "stock_asc" | "stock_desc";
export interface InventoryPageInput extends InventoryOwner {
  page: number;
  limit: number;
  search?: string;
  status?: InventoryStatus;
  sort?: InventorySort;
}
export interface InventorySummary {
  total: number;
  active: number;
  inactive: number;
  low: number;
  out: number;
  unpriced: number;
}
export interface InventoryPage {
  listings: InventoryListing[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  summary: InventorySummary;
  lowStockThreshold: number;
}
export interface EditInventoryInput extends InventoryOwner {
  id: string;
  body: InventoryUpdate;
}
export interface CreateInventoryInput extends InventoryOwner {
  body: Omit<InventoryCreate, "pharmacyId">;
}
export interface InventoryCatalogInput extends InventoryOwner {
  search?: string;
}
export interface AvailableInventoryCatalogInput extends InventoryOwner {
  search: string;
  page: number;
  limit: number;
}
export interface AvailableInventoryCatalogPage {
  data: InventoryProduct[];
  pagination: { page: number; limit: number; hasMore: boolean };
}
const inventoryTags = ["Inventory", "Catalog", "CatalogFilters"] as const;

export const inventoryApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["Inventory", "Catalog", "CatalogFilters"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getInventoryCatalog: builder.query<InventoryProduct[], string | void>({
        query: (search) => ({
          url: "/pharmacy-inventory/catalog",
          params: search ? { search } : undefined,
        }),
        providesTags: ["Catalog"],
      }),
      searchInventoryCatalog: builder.query<
        InventoryProduct[],
        InventoryCatalogInput
      >({
        query: ({ search, ...owner }) => ({
          url: "/pharmacy-inventory/catalog",
          params: search?.trim() ? { search: search.trim() } : undefined,
          sessionOwner: getSessionOwner(owner),
        }),
        providesTags: ["Catalog"],
        keepUnusedDataFor: 0,
      }),
      // Search only products not yet associated with this pharmacy.
      searchAvailableInventoryCatalog: builder.query<
        AvailableInventoryCatalogPage,
        AvailableInventoryCatalogInput
      >({
        query: ({ search, page, limit, ...owner }) => ({
          url: "/pharmacy-inventory/catalog/search",
          params: { pharmacyId: owner.pharmacyId, search, page, limit },
          cache: "no-store",
          sessionOwner: getSessionOwner(owner),
        }),
        providesTags: ["Inventory", "Catalog"],
        keepUnusedDataFor: 60,
      }),
      getInventory: builder.query<InventoryListing[], string | void>({
        query: (pharmacyId) => ({
          url: "/pharmacy-inventory",
          params: pharmacyId ? { pharmacyId } : undefined,
        }),
        providesTags: ["Inventory"],
      }),
      getInventoryPage: builder.query<InventoryPage, InventoryPageInput>({
        query: ({
          page,
          limit,
          search,
          status = "all",
          sort = "recent",
          ...owner
        }) => ({
          url: "/pharmacy-inventory/page",
          method: "GET",
          params: {
            pharmacyId: owner.pharmacyId,
            page,
            limit,
            status,
            sort,
            ...(search?.trim() ? { search: search.trim() } : {}),
          },
          cache: "no-store",
          sessionOwner: getSessionOwner(owner),
        }),
        providesTags: ["Inventory"],
        keepUnusedDataFor: 0,
      }),
      addInventory: builder.mutation<InventoryListing, InventoryCreate>({
        query: (body) => ({ url: "/pharmacy-inventory", method: "POST", body }),
        invalidatesTags: [...inventoryTags],
      }),
      createInventoryListing: builder.mutation<
        InventoryListing,
        CreateInventoryInput
      >({
        query: ({ body, ...owner }) => ({
          url: "/pharmacy-inventory",
          method: "POST",
          body: { ...body, pharmacyId: owner.pharmacyId },
          sessionOwner: getSessionOwner(owner),
        }),
        invalidatesTags: [...inventoryTags],
      }),
      updateInventory: builder.mutation<
        InventoryListing,
        { id: string; body: InventoryUpdate }
      >({
        query: ({ id, body }) => ({
          url: `/pharmacy-inventory/${encodeURIComponent(id)}`,
          method: "PATCH",
          body,
        }),
        invalidatesTags: [...inventoryTags],
      }),
      editInventoryListing: builder.mutation<
        InventoryListing,
        EditInventoryInput
      >({
        query: ({ id, body, ...owner }) => ({
          url: `/pharmacy-inventory/${encodeURIComponent(id)}`,
          method: "PATCH",
          body,
          sessionOwner: getSessionOwner(owner),
        }),
        invalidatesTags: [...inventoryTags],
      }),
      deactivateInventory: builder.mutation<InventoryListing, string>({
        query: (id) => ({
          url: `/pharmacy-inventory/${encodeURIComponent(id)}`,
          method: "DELETE",
        }),
        invalidatesTags: [...inventoryTags],
      }),
    }),
    overrideExisting: false,
  });

export const {
  useGetInventoryCatalogQuery,
  useLazyGetInventoryCatalogQuery,
  useSearchInventoryCatalogQuery,
  useLazySearchAvailableInventoryCatalogQuery,
  useGetInventoryQuery,
  useLazyGetInventoryQuery,
  useGetInventoryPageQuery,
  useLazyGetInventoryPageQuery,
  useAddInventoryMutation,
  useCreateInventoryListingMutation,
  useUpdateInventoryMutation,
  useEditInventoryListingMutation,
  useDeactivateInventoryMutation,
} = inventoryApi;
