import { baseApi } from "@/services/baseApi";
import type { AdminOwner } from "@/features/admin/adminApi";

export type ReferenceKind = "categories" | "laboratories";
export type CatalogReference = { id: string; name: string | null };
export type CatalogProduct = {
  id: string;
  name: string;
  description: string | null;
  barcode: string | null;
  presentation: string | null;
  dose: number | null;
  unit: string | null;
  category: CatalogReference | null;
  laboratory: CatalogReference | null;
  imageUrl: string | null;
  images: { id: string; position: number; imageUrl: string }[];
  pharmacyCount: number;
};
export type CatalogProductInput = {
  name: string;
  description: string | null;
  barcode: string | null;
  presentation: string | null;
  dose: number | null;
  unit: string | null;
  categoryId: string | null;
  laboratoryId: string | null;
};
export type CatalogPage<T> = {
  data: T[];
  pagination: { page: number; limit: number; total: number; pages: number };
};
type PageArgs = {
  owner: AdminOwner;
  page: number;
  limit: number;
  search?: string;
  order?: "ASC" | "DESC";
};
type ProductArgs = PageArgs & { categoryId?: string; laboratoryId?: string };
const root = "/admin/catalog";
export const adminCatalogApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["AdminMasterCatalog", "Catalog"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      adminCatalogProducts: builder.query<
        CatalogPage<CatalogProduct>,
        ProductArgs
      >({
        query: ({ owner, ...params }) => ({
          url: `${root}/products`,
          params,
          sessionOwner: owner,
          cache: "no-store",
        }),
        providesTags: ["AdminMasterCatalog"],
        keepUnusedDataFor: 0,
      }),
      adminCatalogProduct: builder.query<
        CatalogProduct,
        { owner: AdminOwner; id: string }
      >({
        query: ({ owner, id }) => ({
          url: `${root}/products/${encodeURIComponent(id)}`,
          sessionOwner: owner,
          cache: "no-store",
        }),
        providesTags: ["AdminMasterCatalog"],
        keepUnusedDataFor: 0,
      }),
      adminCatalogReferences: builder.query<
        CatalogPage<CatalogReference>,
        PageArgs & { kind: ReferenceKind }
      >({
        query: ({ owner, kind, ...params }) => ({
          url: `${root}/${kind}`,
          params,
          sessionOwner: owner,
          cache: "no-store",
        }),
        providesTags: ["AdminMasterCatalog"],
        keepUnusedDataFor: 0,
      }),
      adminCatalogSaveProduct: builder.mutation<
        CatalogProduct,
        { owner: AdminOwner; id?: string; body: Partial<CatalogProductInput> }
      >({
        query: ({ owner, id, body }) => ({
          url: id
            ? `${root}/products/${encodeURIComponent(id)}`
            : `${root}/products`,
          method: id ? "PATCH" : "POST",
          body,
          sessionOwner: owner,
        }),
        invalidatesTags: (_r, error) =>
          error ? [] : ["AdminMasterCatalog", "Catalog"],
      }),
      adminCatalogSaveReference: builder.mutation<
        CatalogReference,
        { owner: AdminOwner; kind: ReferenceKind; id?: string; name: string }
      >({
        query: ({ owner, kind, id, name }) => ({
          url: id
            ? `${root}/${kind}/${encodeURIComponent(id)}`
            : `${root}/${kind}`,
          method: id ? "PATCH" : "POST",
          body: { name },
          sessionOwner: owner,
        }),
        invalidatesTags: (_r, error) =>
          error ? [] : ["AdminMasterCatalog", "Catalog"],
      }),
    }),
  });
export const {
  useAdminCatalogProductsQuery,
  useAdminCatalogProductQuery,
  useAdminCatalogReferencesQuery,
  useAdminCatalogSaveProductMutation,
  useAdminCatalogSaveReferenceMutation,
} = adminCatalogApi;
