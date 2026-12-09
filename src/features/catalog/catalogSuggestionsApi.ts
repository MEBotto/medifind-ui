import { baseApi, type RequestSessionOwner } from "@/services/baseApi";

export type SuggestionKind = "PRODUCT" | "CATEGORY" | "LABORATORY";
export type SuggestionInput = {
  type: SuggestionKind;
  name: string;
  barcode?: string;
  dose?: string;
  unit?: string;
  presentation?: string;
  laboratoryId?: string;
};
export type CatalogSuggestion = {
  id: string;
  name: string;
  nameSimilarity: number;
  score: number;
  barcodeMatch: boolean;
  conflicts: string[];
  unknown: string[];
  barcode?: string | null;
  dose?: number | null;
  unit?: string | null;
  presentation?: string | null;
  laboratoryId?: string | null;
  laboratoryName?: string | null;
};
export const catalogSuggestionsApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["Catalog", "AdminMasterCatalog"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      catalogSuggestions: builder.query<
        CatalogSuggestion[],
        { owner: RequestSessionOwner; input: SuggestionInput }
      >({
        query: ({ owner, input }) => ({
          url: "/catalog-requests/suggestions",
          params: input,
          sessionOwner: owner,
          cache: "no-store",
        }),
        providesTags: ["Catalog", "AdminMasterCatalog"],
        keepUnusedDataFor: 0,
      }),
    }),
  });
export const { useCatalogSuggestionsQuery } = catalogSuggestionsApi;
