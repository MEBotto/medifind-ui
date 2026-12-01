import { baseApi } from "@/services/baseApi";

export interface NamedReference {
  id: string;
  name: string;
}

export interface CatalogProduct {
  id: string;
  name: string;
  description: string | null;
  barcode: string | null;
  image?: string | null;
  presentation: string | null;
  dose: number | null;
  unit: string | null;
  laboratory?: NamedReference | null;
  category?: NamedReference | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface CatalogSearch {
  q: string;
  page?: number;
  limit?: number;
}

export interface PharmacySearch {
  productId: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  orderBy?: "distance" | "price" | "name";
  order?: "ASC" | "DESC";
  page?: number;
  limit?: number;
}

export interface ProductAvailability {
  listingId: string;

  pharmacy: {
    id: string;
    name: string;
    address: string | null;
    lat: number | null;
    lng: number | null;
    phone: string | null;
  };

  price: string | null;
  available: boolean;
  updatedAt: string;
  distanceKm: number | null;
}

export interface ListingDetail extends Omit<
  ProductAvailability,
  "distanceKm" | "pharmacy"
> {
  product: CatalogProduct;

  pharmacy: ProductAvailability["pharmacy"] & {
    weeklyHours: unknown[];
  };
}

export interface PharmacyListingDetailQuery {
  productId: string;
  pharmacyId: string;
}

export interface PublicCatalogListing {
  product: CatalogProduct;
  availability: ProductAvailability;
}

export interface PublicListingsQuery {
  q?: string;

  pharmacyId?: string;
  categoryId?: string;
  laboratoryId?: string;

  minPrice?: string;
  maxPrice?: string;

  available?: boolean;

  lat?: number;
  lng?: number;
  radiusKm?: number;

  orderBy?: "name" | "price" | "updatedAt" | "distance";
  order?: "ASC" | "DESC";

  page?: number;
  limit?: number;
}

export interface PublicCatalogFiltersQuery {
  pharmacyId?: string;

  lat?: number;
  lng?: number;
  radiusKm?: number;
}

export interface PublicListingsResponse {
  data: PublicCatalogListing[];
  pagination: Pagination;
}

export interface PublicCatalogFilterOption extends NamedReference {
  count: number;
}

export interface PublicCatalogFiltersResponse {
  categories: PublicCatalogFilterOption[];
  laboratories: PublicCatalogFilterOption[];
  pharmacies: PublicCatalogFilterOption[];
}

export const catalogApi = baseApi
  .enhanceEndpoints({
    addTagTypes: ["Catalog", "CatalogFilters"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      // Get catalog product detail
      getCatalogProduct: builder.query<CatalogProduct, string>({
        query: (id) => "/catalog/" + encodeURIComponent(id),

        providesTags: ["Catalog"],
      }),

      // Get listing detail by listing ID
      getListingDetail: builder.query<ListingDetail, string>({
        query: (id) => "/catalog/listings/" + encodeURIComponent(id),

        providesTags: ["Catalog"],
      }),

      // Get listing detail by product and pharmacy
      getPharmacyListingDetail: builder.query<
        ListingDetail,
        PharmacyListingDetailQuery
      >({
        query: ({ productId, pharmacyId }) =>
          `/catalog/${encodeURIComponent(productId)}/pharmacies/${encodeURIComponent(pharmacyId)}`,

        providesTags: ["Catalog"],
      }),

      // Search unique catalog products
      searchCatalog: builder.query<
        {
          data: CatalogProduct[];
          pagination: Pagination;
        },
        CatalogSearch
      >({
        query: (params) => ({
          url: "/catalog",
          params,
        }),

        providesTags: ["Catalog"],
      }),

      // Get pharmacies offering a product
      getProductPharmacies: builder.query<
        {
          product: CatalogProduct;
          pharmacies: ProductAvailability[];
          pagination: Pagination;
        },
        PharmacySearch
      >({
        query: ({ productId, ...params }) => ({
          url: "/catalog/" + encodeURIComponent(productId) + "/pharmacies",

          params,
        }),

        providesTags: ["Catalog"],
      }),

      // Get paginated public listings
      getPublicListings: builder.query<
        PublicListingsResponse,
        PublicListingsQuery
      >({
        query: (params) => ({
          url: "/catalog/listings",
          params,
        }),

        providesTags: ["Catalog"],
      }),

      // Get public catalog filter options
      getCatalogFilters: builder.query<
        PublicCatalogFiltersResponse,
        PublicCatalogFiltersQuery | void
      >({
        query: (params) => ({
          url: "/catalog/filters",
          params: params || undefined,
        }),

        providesTags: ["Catalog", "CatalogFilters"],

        keepUnusedDataFor: 300,
      }),
    }),
  });

export const {
  useGetCatalogProductQuery,
  useLazyGetCatalogProductQuery,

  useGetListingDetailQuery,
  useLazyGetListingDetailQuery,

  useGetPharmacyListingDetailQuery,
  useLazyGetPharmacyListingDetailQuery,

  useSearchCatalogQuery,
  useLazySearchCatalogQuery,

  useGetProductPharmaciesQuery,
  useLazyGetProductPharmaciesQuery,

  useGetPublicListingsQuery,
  useLazyGetPublicListingsQuery,

  useGetCatalogFiltersQuery,
  useLazyGetCatalogFiltersQuery,
} = catalogApi;
