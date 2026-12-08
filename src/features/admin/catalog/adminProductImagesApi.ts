import { baseApi } from "@/services/baseApi";
import type { AdminOwner } from "@/features/admin/adminApi";

export type ProductImage = { id: string; position: number; imageUrl: string };
type GalleryArgs = { owner: AdminOwner; productId: string };
type GalleryChange = GalleryArgs &
  (
    | { action: "add"; file: Blob }
    | { action: "replace"; assetId: string; file: Blob }
    | { action: "remove"; assetId: string }
    | { action: "reorder"; imageIds: string[] }
  );

const galleryPath = (id: string) => `/catalog/${encodeURIComponent(id)}/images`;

export const adminProductImagesApi = baseApi
  .enhanceEndpoints({
    addTagTypes: [
      "AdminProductImages",
      "AdminMasterCatalog",
      "Catalog",
      "Inventory",
    ],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      adminProductImages: builder.query<ProductImage[], GalleryArgs>({
        query: ({ owner, productId }) => ({
          url: galleryPath(productId),
          sessionOwner: owner,
          cache: "no-store",
        }),
        providesTags: (_result, _error, { productId }) => [
          { type: "AdminProductImages", id: productId },
        ],
        keepUnusedDataFor: 0,
      }),
      adminChangeProductImages: builder.mutation<
        ProductImage | ProductImage[] | null,
        GalleryChange
      >({
        query: (args) => {
          const { owner, productId } = args;
          const url = galleryPath(productId);
          if (args.action === "reorder")
            return {
              url: `${url}/order`,
              method: "PUT",
              body: { imageIds: args.imageIds },
              sessionOwner: owner,
            };
          if (args.action === "remove")
            return {
              url: `${url}/${encodeURIComponent(args.assetId)}`,
              method: "DELETE",
              sessionOwner: owner,
            };
          return {
            url:
              args.action === "replace"
                ? `${url}/${encodeURIComponent(args.assetId)}`
                : url,
            method: args.action === "replace" ? "PUT" : "POST",
            body: args.file,
            headers: { "Content-Type": args.file.type },
            sessionOwner: owner,
          };
        },
        invalidatesTags: (_result, _error, { productId }) => [
          { type: "AdminProductImages", id: productId },
          "AdminMasterCatalog",
          "Catalog",
          "Inventory",
        ],
      }),
    }),
  });

export const {
  useAdminProductImagesQuery,
  useAdminChangeProductImagesMutation,
} = adminProductImagesApi;
