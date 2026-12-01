import type {
  CatalogProduct,
  ProductAvailability,
  NamedReference,
} from "../catalogApi";

export type CatalogMode = "global" | "pharmacy";

export interface CatalogListing {
  product: CatalogProduct;
  availability: ProductAvailability;
}

export type CatalogSort =
  | "relevance"
  | "price-asc"
  | "price-desc"
  | "name-asc"
  | "name-desc"
  | "distance-asc";

export interface CatalogFilters {
  search: string;

  categoryIds: string[];
  laboratoryIds: string[];
  pharmacyIds: string[];

  minPrice: number | null;
  maxPrice: number | null;

  availableOnly: boolean;

  sort: CatalogSort;
  page: number;
}

export type CatalogMultiFilterKey =
  | "categoryIds"
  | "laboratoryIds"
  | "pharmacyIds";

export type CatalogFilterKey =
  | CatalogMultiFilterKey
  | "search"
  | "minPrice"
  | "maxPrice"
  | "availableOnly";

export interface CatalogFilterOption extends NamedReference {
  count: number;
}

export interface CatalogFilterOptions {
  categories: CatalogFilterOption[];
  laboratories: CatalogFilterOption[];
  pharmacies: CatalogFilterOption[];
}

export interface CatalogActiveFilter {
  key: string;
  type: CatalogFilterKey;
  label: string;
  value?: string;
}

export const CATALOG_PAGE_SIZE = 12;

export const DEFAULT_CATALOG_FILTERS: CatalogFilters = {
  search: "",

  categoryIds: [],
  laboratoryIds: [],
  pharmacyIds: [],

  minPrice: null,
  maxPrice: null,

  availableOnly: false,

  sort: "relevance",
  page: 1,
};

export const CATALOG_SORT_OPTIONS: {
  value: CatalogSort;
  label: string;
}[] = [
  { value: "relevance", label: "Relevancia" },
  { value: "price-asc", label: "Menor precio" },
  { value: "price-desc", label: "Mayor precio" },
  { value: "name-asc", label: "Nombre (A-Z)" },
  { value: "name-desc", label: "Nombre (Z-A)" },
  { value: "distance-asc", label: "Más cercanos" },
];

export function getCatalogSortOptions(
  mode: CatalogMode = "global",
  remote = false,
  hasLocation = false,
) {
  return CATALOG_SORT_OPTIONS.filter((option) => {
    if (option.value === "distance-asc") {
      if (mode === "pharmacy") {
        return false;
      }

      if (remote && !hasLocation) {
        return false;
      }
    }

    if (remote && option.value === "relevance") {
      return false;
    }

    return true;
  });
}

export const CATALOG_ROW_OPTIONS = [2, 3, 4, 6] as const;

export type CatalogRowsPerPage = (typeof CATALOG_ROW_OPTIONS)[number];
