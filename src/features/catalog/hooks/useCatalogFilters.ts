import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDebounce } from "@/hooks/useDebounce";
import {
  filterCatalogListings,
  sortCatalogListings,
  getCatalogFilterOptions,
  getCatalogActiveFilters,
  readCatalogFilters,
  writeCatalogFilters,
  resetCatalogFilters,
} from "../utils/catalogFilters";
import {
  CATALOG_PAGE_SIZE,
  type CatalogListing,
  type CatalogFilters,
  type CatalogMultiFilterKey,
  type CatalogActiveFilter,
  type CatalogSort,
  type CatalogMode,
} from "../types/catalogFilters.types";

const SEARCH_DEBOUNCE = 400;

export function useCatalogFilters(
  listings: readonly CatalogListing[],
  pageSize = CATALOG_PAGE_SIZE,
  mode: CatalogMode = "global",
  enabled = true,
) {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(
    () => readCatalogFilters(searchParams, mode),
    [searchParams, mode],
  );
  const [searchDraft, setSearchDraft] = useState({
    source: filters.search,
    value: filters.search,
  });
  const searchTerm =
    searchDraft.source === filters.search ? searchDraft.value : filters.search;
  const debouncedSearch = useDebounce(searchTerm, SEARCH_DEBOUNCE);
  const isDebouncing = searchTerm.trim() !== filters.search;

  useEffect(() => {
    if (!enabled) return;
    if (
      debouncedSearch !== searchTerm ||
      debouncedSearch.trim() === filters.search
    )
      return;
    setSearchParams(
      (previous) =>
        writeCatalogFilters({
          ...readCatalogFilters(previous, mode),
          search: debouncedSearch.trim(),
          page: 1,
        }),
      { replace: true },
    );
  }, [
    enabled,
    debouncedSearch,
    searchTerm,
    filters.search,
    setSearchParams,
    mode,
  ]);

  const updateFilters = (
    updater: (current: CatalogFilters) => CatalogFilters,
  ) => {
    setSearchParams((previous) =>
      writeCatalogFilters(updater(readCatalogFilters(previous, mode))),
    );
  };
  const options = useMemo(() => getCatalogFilterOptions(listings), [listings]);
  const activeFilters = useMemo(
    () => getCatalogActiveFilters(filters, options),
    [filters, options],
  );
  const filteredListings = useMemo(
    () =>
      sortCatalogListings(
        filterCatalogListings(listings, filters, mode),
        filters.sort,
        filters.search,
        mode,
      ),
    [listings, filters, mode],
  );
  const total = filteredListings.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(filters.page, totalPages);
  const paginatedListings = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredListings.slice(start, start + pageSize);
  }, [filteredListings, currentPage, pageSize]);
  const pharmaciesCount = useMemo(
    () =>
      new Set(
        filteredListings.map(({ availability }) => availability.pharmacy.id),
      ).size,
    [filteredListings],
  );

  const setSearchTerm = (value: string) =>
    setSearchDraft({ source: filters.search, value });
  const clearSearch = () => {
    setSearchDraft({ source: "", value: "" });
    updateFilters((current) => ({ ...current, search: "", page: 1 }));
  };
  const toggleFilter = (key: CatalogMultiFilterKey, id: string) => {
    if (mode === "pharmacy" && key === "pharmacyIds") return;
    updateFilters((current) => ({
      ...current,
      [key]: current[key].includes(id)
        ? current[key].filter((value) => value !== id)
        : [...current[key], id],
      page: 1,
    }));
  };
  const setPriceRange = (minPrice: number | null, maxPrice: number | null) => {
    updateFilters((current) => ({ ...current, minPrice, maxPrice, page: 1 }));
  };
  const setAvailableOnly = (value: boolean) => {
    updateFilters((current) => ({ ...current, availableOnly: value, page: 1 }));
  };
  const setSort = (sort: CatalogSort) => {
    updateFilters((current) => ({
      ...current,
      sort: mode === "pharmacy" && sort === "distance-asc" ? "relevance" : sort,
      page: 1,
    }));
  };
  const setPage = (page: number) => {
    updateFilters((current) => ({
      ...current,
      page: Math.max(1, Math.min(page, totalPages)),
    }));
  };
  const removeFilter = (filter: CatalogActiveFilter) => {
    switch (filter.type) {
      case "search":
        clearSearch();
        break;
      case "categoryIds":
      case "laboratoryIds":
      case "pharmacyIds":
        if (filter.value) toggleFilter(filter.type, filter.value);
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
  const clearFilters = () => {
    setSearchDraft({ source: "", value: "" });
    setSearchParams(writeCatalogFilters(resetCatalogFilters()));
  };
  return {
    filters,
    options,
    searchTerm,
    setSearchTerm,
    clearSearch,
    isDebouncing,
    activeFilters,
    activeFiltersCount: activeFilters.length,
    hasFilters: activeFilters.length > 0,
    filteredListings,
    paginatedListings,
    total,
    pharmaciesCount,
    currentPage,
    totalPages,
    pageSize,
    toggleFilter,
    setPriceRange,
    setAvailableOnly,
    setSort,
    setPage,
    removeFilter,
    clearFilters,
  };
}
