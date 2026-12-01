import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useDebounce } from "@/hooks/useDebounce";

import {
  useGetPublicListingsQuery,
  useGetCatalogFiltersQuery,
  type PublicListingsQuery,
} from "../catalogApi";

import {
  getCatalogActiveFilters,
  readCatalogFilters,
  writeCatalogFilters,
  resetCatalogFilters,
} from "../utils/catalogFilters";

import {
  CATALOG_PAGE_SIZE,
  type CatalogListing,
  type CatalogFilters,
  type CatalogFilterOptions,
  type CatalogMultiFilterKey,
  type CatalogActiveFilter,
  type CatalogSort,
  type CatalogMode,
} from "../types/catalogFilters.types";

import { useLocation } from "@/features/location/hooks/useLocation";

const SEARCH_DEBOUNCE = 400;

const MAX_SEARCH_LENGTH = 100;
const MAX_FILTER_IDS = 100;
const MAX_PAGE_SIZE = 100;
const MAX_PAGE = 10000;
const MAX_PRICE = 9999999999.99;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EMPTY_OPTIONS: CatalogFilterOptions = {
  categories: [],
  laboratories: [],
  pharmacies: [],
};

const EMPTY_LISTINGS: CatalogListing[] = [];

// Normalize sorting to supported backend options

function normalizeSort(sort: CatalogSort, hasLocation = false): CatalogSort {
  if (sort === "relevance") {
    return "name-asc";
  }

  if (sort === "distance-asc" && !hasLocation) {
    return "name-asc";
  }

  return sort;
}
// Convert frontend sorting to backend parameters

function getSortParams(
  sort: CatalogSort,
): Pick<PublicListingsQuery, "orderBy" | "order"> {
  switch (sort) {
    case "distance-asc":
      return {
        orderBy: "distance",
        order: "ASC",
      };

    case "price-asc":
      return {
        orderBy: "price",
        order: "ASC",
      };

    case "price-desc":
      return {
        orderBy: "price",
        order: "DESC",
      };

    case "name-desc":
      return {
        orderBy: "name",
        order: "DESC",
      };

    default:
      return {
        orderBy: "name",
        order: "ASC",
      };
  }
}

// Validate filter IDs

function sanitizeIds(ids: string[]): string[] {
  return [...new Set(ids.filter((id) => UUID_REGEX.test(id)))].slice(
    0,
    MAX_FILTER_IDS,
  );
}

// Serialize filter IDs

function serializeIds(ids: string[]): string | undefined {
  const validIds = sanitizeIds(ids);

  return validIds.length > 0 ? validIds.join(",") : undefined;
}

// Validate prices

function sanitizePrice(price: number | null): number | null {
  if (
    price === null ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > MAX_PRICE
  ) {
    return null;
  }

  return Number(price.toFixed(2));
}

// Serialize prices

function serializePrice(price: number | null): string | undefined {
  const validPrice = sanitizePrice(price);

  return validPrice === null ? undefined : validPrice.toFixed(2);
}

// Normalize catalog filters

function normalizeFilters(
  filters: CatalogFilters,
  hasLocation = false,
): CatalogFilters {
  let minPrice = sanitizePrice(filters.minPrice);

  let maxPrice = sanitizePrice(filters.maxPrice);

  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  return {
    ...filters,

    search: filters.search.trim().slice(0, MAX_SEARCH_LENGTH),

    categoryIds: sanitizeIds(filters.categoryIds),

    laboratoryIds: sanitizeIds(filters.laboratoryIds),

    pharmacyIds: sanitizeIds(filters.pharmacyIds),

    minPrice,
    maxPrice,

    sort: normalizeSort(filters.sort, hasLocation),

    page: Math.max(1, Math.min(filters.page, MAX_PAGE)),
  };
}

interface UsePublicCatalogFiltersOptions {
  pageSize?: number;
  mode?: CatalogMode;
  pharmacyId?: string;
  enabled?: boolean;
  filterOptions?: CatalogFilterOptions;
}

export function usePublicCatalogFilters({
  pageSize = CATALOG_PAGE_SIZE,
  mode = "global",
  pharmacyId,
  enabled = true,
  filterOptions,
}: UsePublicCatalogFiltersOptions = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const { hasLocation, locationParams, radiusKm } = useLocation();

  const isLocationEnabled =
    mode === "global" && hasLocation && locationParams !== undefined;

  const geoParams = isLocationEnabled ? locationParams : undefined;

  const locationKey = geoParams
    ? `${geoParams.lat}:${geoParams.lng}:${geoParams.radiusKm}`
    : "global";

  // Validate pharmacy context

  const hasValidPharmacy =
    mode !== "pharmacy" || Boolean(pharmacyId && UUID_REGEX.test(pharmacyId));

  const queryEnabled = enabled && hasValidPharmacy;

  // URL filters

  const filters = useMemo(
    () =>
      normalizeFilters(
        readCatalogFilters(searchParams, mode),
        isLocationEnabled,
      ),
    [searchParams, mode, isLocationEnabled],
  );

  const [previousLocationKey, setPreviousLocationKey] = useState(locationKey);

  const locationChanged = previousLocationKey !== locationKey;

  const effectivePage = locationChanged ? 1 : filters.page;

  useEffect(() => {
    if (!queryEnabled || !locationChanged) {
      return;
    }

    setSearchParams(
      (previous) =>
        writeCatalogFilters(
          normalizeFilters(
            {
              ...readCatalogFilters(previous, mode),
              page: 1,
            },
            isLocationEnabled,
          ),
        ),
      { replace: true },
    );
  }, [queryEnabled, locationChanged, mode, isLocationEnabled, setSearchParams]);

  if (queryEnabled && locationChanged && filters.page === 1) {
    setPreviousLocationKey(locationKey);
  }

  // Search draft

  const [searchDraft, setSearchDraft] = useState({
    source: filters.search,
    value: filters.search,
  });

  const searchTerm =
    searchDraft.source === filters.search ? searchDraft.value : filters.search;

  const debouncedSearch = useDebounce(searchTerm, SEARCH_DEBOUNCE);

  const isDebouncing = searchTerm.trim() !== filters.search;

  // Synchronize debounced search with URL

  useEffect(() => {
    if (!queryEnabled || locationChanged) {
      return;
    }

    if (
      debouncedSearch !== searchTerm ||
      debouncedSearch.trim() === filters.search
    ) {
      return;
    }

    setSearchParams(
      (previous) =>
        writeCatalogFilters(
          normalizeFilters(
            {
              ...readCatalogFilters(previous, mode),

              search: debouncedSearch.trim(),

              page: 1,
            },
            isLocationEnabled,
          ),
        ),
      { replace: true },
    );
  }, [
    queryEnabled,
    locationChanged,
    debouncedSearch,
    searchTerm,
    filters.search,
    setSearchParams,
    mode,
    isLocationEnabled,
  ]);

  // Update URL filters

  const updateFilters = (
    updater: (current: CatalogFilters) => CatalogFilters,
  ) => {
    setSearchParams((previous) =>
      writeCatalogFilters(
        normalizeFilters(
          updater(
            normalizeFilters(
              readCatalogFilters(previous, mode),
              isLocationEnabled,
            ),
          ),
          isLocationEnabled,
        ),
      ),
    );
  };
  // Fetch catalog filter options

  const {
    currentData: remoteFilterOptions,

    isLoading: isLoadingFilters,

    isFetching: isFetchingFilters,

    isError: isFiltersError,

    error: filtersError,

    refetch: refetchFilters,
  } = useGetCatalogFiltersQuery(
    mode === "pharmacy" ? { pharmacyId } : geoParams,
    {
      skip: !queryEnabled || filterOptions !== undefined,

      refetchOnMountOrArgChange: 300,
    },
  );

  // Resolve filter options

  const options = useMemo<CatalogFilterOptions>(() => {
    const source = filterOptions ?? remoteFilterOptions ?? EMPTY_OPTIONS;

    if (mode === "pharmacy") {
      return {
        categories: source.categories,
        laboratories: source.laboratories,
        pharmacies: [],
      };
    }

    return source;
  }, [filterOptions, remoteFilterOptions, mode]);

  // Build backend query parameters

  const queryParams = useMemo<PublicListingsQuery>(
    () => ({
      q: filters.search || undefined,

      categoryId: serializeIds(filters.categoryIds),

      laboratoryId: serializeIds(filters.laboratoryIds),

      pharmacyId:
        mode === "pharmacy" ? pharmacyId : serializeIds(filters.pharmacyIds),

      minPrice: serializePrice(filters.minPrice),

      maxPrice: serializePrice(filters.maxPrice),

      available: filters.availableOnly ? true : undefined,

      ...geoParams,

      ...getSortParams(filters.sort),

      page: effectivePage,

      limit: Math.min(Math.max(Math.floor(pageSize), 1), MAX_PAGE_SIZE),
    }),
    [filters, pageSize, mode, pharmacyId, geoParams, effectivePage],
  );

  // Fetch paginated catalog listings

  const {
    currentData,

    isLoading,

    isFetching,

    isError,

    error,

    refetch,
  } = useGetPublicListingsQuery(queryParams, {
    skip: !queryEnabled,

    refetchOnMountOrArgChange: true,
  });

  // Catalog results

  const paginatedListings = currentData?.data ?? EMPTY_LISTINGS;

  const total = currentData?.pagination.total ?? 0;

  const totalPages = Math.max(1, currentData?.pagination.pages ?? 1);

  const currentPage = effectivePage;

  // Correct invalid pages after receiving results

  useEffect(() => {
    if (!queryEnabled || !currentData || locationChanged) {
      return;
    }

    if (currentPage <= totalPages) {
      return;
    }

    setSearchParams(
      (previous) =>
        writeCatalogFilters(
          normalizeFilters(
            {
              ...readCatalogFilters(previous, mode),

              page: totalPages,
            },
            isLocationEnabled,
          ),
        ),
      { replace: true },
    );
  }, [
    queryEnabled,
    currentData,
    currentPage,
    totalPages,
    mode,
    isLocationEnabled,
    locationChanged,
    setSearchParams,
  ]);

  // Active filters

  const activeFilters = useMemo(
    () => getCatalogActiveFilters(filters, options),
    [filters, options],
  );

  // Search handlers

  const setSearchTerm = (value: string) => {
    setSearchDraft({
      source: filters.search,

      value: value.slice(0, MAX_SEARCH_LENGTH),
    });
  };

  const clearSearch = () => {
    setSearchDraft({
      source: "",
      value: "",
    });

    updateFilters((current) => ({
      ...current,

      search: "",

      page: 1,
    }));
  };

  // Category, laboratory and pharmacy filters

  const toggleFilter = (key: CatalogMultiFilterKey, id: string) => {
    if (!UUID_REGEX.test(id)) {
      return;
    }

    if (mode === "pharmacy" && key === "pharmacyIds") {
      return;
    }

    updateFilters((current) => ({
      ...current,

      [key]: current[key].includes(id)
        ? current[key].filter((value) => value !== id)
        : [...current[key], id],

      page: 1,
    }));
  };

  // Price filters

  const setPriceRange = (minPrice: number | null, maxPrice: number | null) => {
    updateFilters((current) => ({
      ...current,

      minPrice,
      maxPrice,

      page: 1,
    }));
  };

  // Availability filter

  const setAvailableOnly = (value: boolean) => {
    updateFilters((current) => ({
      ...current,

      availableOnly: value,

      page: 1,
    }));
  };

  // Sorting

  const setSort = (sort: CatalogSort) => {
    updateFilters((current) => ({
      ...current,

      sort: normalizeSort(sort, isLocationEnabled),

      page: 1,
    }));
  };

  // Pagination

  const setPage = (page: number) => {
    updateFilters((current) => ({
      ...current,

      page: Math.max(1, Math.min(page, totalPages, MAX_PAGE)),
    }));
  };

  // Remove individual active filter

  const removeFilter = (filter: CatalogActiveFilter) => {
    switch (filter.type) {
      case "search":
        clearSearch();
        break;

      case "categoryIds":
      case "laboratoryIds":
      case "pharmacyIds":
        if (filter.value) {
          toggleFilter(filter.type, filter.value);
        }
        break;

      case "minPrice":
        setPriceRange(null, filters.maxPrice);
        break;

      case "maxPrice":
        setPriceRange(filters.minPrice, null);
        break;

      case "availableOnly":
        setAvailableOnly(false);
        break;
    }
  };

  // Reset catalog filters

  const clearFilters = () => {
    setSearchDraft({
      source: "",
      value: "",
    });

    setSearchParams(
      writeCatalogFilters({
        ...resetCatalogFilters(),

        sort: "name-asc",
      }),
    );
  };

  return {
    filters,
    options,

    // Location
    isLocationEnabled,
    radiusKm,

    searchTerm,
    setSearchTerm,
    clearSearch,

    // Listings request state
    isDebouncing,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,

    // Filter options request state
    isLoadingFilters,
    isFetchingFilters,
    isFiltersError,
    filtersError,
    refetchFilters,

    // Active filters
    activeFilters,
    activeFiltersCount: activeFilters.length,
    hasFilters: activeFilters.length > 0,

    // Results
    paginatedListings,
    total,

    // Backend does not provide a filtered
    // distinct pharmacy count yet.
    pharmaciesCount: undefined,

    // Pagination
    currentPage,
    totalPages,
    pageSize,

    // Filter handlers
    toggleFilter,
    setPriceRange,
    setAvailableOnly,
    setSort,
    setPage,

    removeFilter,
    clearFilters,
  };
}
