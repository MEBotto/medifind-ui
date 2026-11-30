import { normalizeText } from "@/lib/normalizeText";
import { formatPrice } from "@/lib/formatters";

import { getProductName } from "./getProductName";

import type { NamedReference } from "../catalogApi";

import {
  CATALOG_SORT_OPTIONS,
  DEFAULT_CATALOG_FILTERS,
  type CatalogMode,
  type CatalogListing,
  type CatalogFilters,
  type CatalogSort,
  type CatalogFilterOptions,
  type CatalogFilterOption,
  type CatalogActiveFilter,
} from "../types/catalogFilters.types";

export function parseCatalogPrice(
  value: string | number | null | undefined,
): number | null {
  if (value === null || value === undefined || String(value).trim() === "") {
    return null;
  }

  const price = Number(value);

  return Number.isFinite(price) && price >= 0 ? price : null;
}

function parsePage(value: string | null): number {
  const page = Number(value);

  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
}

function parseSort(value: string | null): CatalogSort {
  const option = CATALOG_SORT_OPTIONS.find((item) => item.value === value);

  return option?.value ?? "relevance";
}

function parseIds(params: URLSearchParams, key: string): string[] {
  return [
    ...new Set(
      params
        .getAll(key)
        .flatMap((value) => value.split(","))
        .map((value) => value.trim())
        .filter(Boolean),
    ),
  ];
}

// URL -> Filters
export function readCatalogFilters(
  params: URLSearchParams,
  mode: CatalogMode = "global",
): CatalogFilters {
  let minPrice = parseCatalogPrice(params.get("minPrice"));

  let maxPrice = parseCatalogPrice(params.get("maxPrice"));

  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  return {
    search: params.get("q")?.trim() ?? "",

    categoryIds: parseIds(params, "category"),
    laboratoryIds: parseIds(params, "laboratory"),
    pharmacyIds: mode === "pharmacy" ? [] : parseIds(params, "pharmacy"),

    minPrice,
    maxPrice,

    availableOnly: params.get("available") === "true",

    sort:
      mode === "pharmacy" && params.get("sort") === "distance-asc"
        ? "relevance"
        : parseSort(params.get("sort")),
    page: parsePage(params.get("page")),
  };
}

// Filters -> URL
export function writeCatalogFilters(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.search.trim()) {
    params.set("q", filters.search.trim());
  }

  if (filters.categoryIds.length > 0) {
    params.set("category", filters.categoryIds.join(","));
  }

  if (filters.laboratoryIds.length > 0) {
    params.set("laboratory", filters.laboratoryIds.join(","));
  }

  if (filters.pharmacyIds.length > 0) {
    params.set("pharmacy", filters.pharmacyIds.join(","));
  }

  if (filters.minPrice !== null) {
    params.set("minPrice", String(filters.minPrice));
  }

  if (filters.maxPrice !== null) {
    params.set("maxPrice", String(filters.maxPrice));
  }

  if (filters.availableOnly) {
    params.set("available", "true");
  }

  if (filters.sort !== "relevance") {
    params.set("sort", filters.sort);
  }

  if (filters.page > 1) {
    params.set("page", String(filters.page));
  }

  return params;
}

// Build filter options and listing counts.
function collectOptions(
  listings: readonly CatalogListing[],
  getReference: (listing: CatalogListing) => NamedReference | null | undefined,
): CatalogFilterOption[] {
  const options = new Map<string, CatalogFilterOption>();

  listings.forEach((listing) => {
    const reference = getReference(listing);

    if (!reference) return;

    const existing = options.get(reference.id);

    if (existing) {
      existing.count += 1;
    } else {
      options.set(reference.id, {
        id: reference.id,
        name: reference.name,
        count: 1,
      });
    }
  });

  return [...options.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "es"),
  );
}

export function getCatalogFilterOptions(
  listings: readonly CatalogListing[],
): CatalogFilterOptions {
  return {
    categories: collectOptions(listings, ({ product }) => product.category),

    laboratories: collectOptions(listings, ({ product }) => product.laboratory),

    pharmacies: collectOptions(
      listings,
      ({ availability }) => availability.pharmacy,
    ),
  };
}

function matchesSelection(selectedIds: string[], id?: string | null): boolean {
  if (selectedIds.length === 0) {
    return true;
  }

  return Boolean(id && selectedIds.includes(id));
}

export function filterCatalogListings(
  listings: readonly CatalogListing[],
  filters: CatalogFilters,
  mode: CatalogMode = "global",
): CatalogListing[] {
  const search = normalizeText(filters.search);

  const searchTerms = search.split(/\s+/).filter(Boolean);

  return listings.filter(({ product, availability }) => {
    const searchableText = normalizeText(
      [
        product.name,
        getProductName(product),
        product.description,
        product.barcode,
        product.presentation,
        product.category?.name,
        product.laboratory?.name,
        ...(mode === "global"
          ? [availability.pharmacy.name, availability.pharmacy.address]
          : []),
      ]
        .filter(Boolean)
        .join(" "),
    );

    const matchesSearch = searchTerms.every((term) =>
      searchableText.includes(term),
    );

    const matchesCategory = matchesSelection(
      filters.categoryIds,
      product.category?.id,
    );

    const matchesLaboratory = matchesSelection(
      filters.laboratoryIds,
      product.laboratory?.id,
    );

    const matchesPharmacy =
      mode === "pharmacy" ||
      matchesSelection(filters.pharmacyIds, availability.pharmacy.id);

    const matchesAvailability =
      !filters.availableOnly || availability.available;

    const price = parseCatalogPrice(availability.price);

    const matchesMinPrice =
      filters.minPrice === null ||
      (price !== null && price >= filters.minPrice);

    const matchesMaxPrice =
      filters.maxPrice === null ||
      (price !== null && price <= filters.maxPrice);

    return (
      matchesSearch &&
      matchesCategory &&
      matchesLaboratory &&
      matchesPharmacy &&
      matchesAvailability &&
      matchesMinPrice &&
      matchesMaxPrice
    );
  });
}

function compareNullableNumbers(
  a: number | null,
  b: number | null,
  direction: "asc" | "desc" = "asc",
): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;

  return direction === "asc" ? a - b : b - a;
}

function getSearchScore(
  listing: CatalogListing,
  search: string,
  mode: CatalogMode,
): number {
  if (!search) return 0;

  const name = normalizeText(getProductName(listing.product));

  const laboratory = normalizeText(listing.product.laboratory?.name ?? "");

  const pharmacy = normalizeText(listing.availability.pharmacy.name);

  if (name === search) return 100;
  if (name.startsWith(search)) return 80;
  if (name.includes(search)) return 60;
  if (laboratory.includes(search)) return 40;
  if (mode === "global" && pharmacy.includes(search)) return 20;

  return 0;
}

export function sortCatalogListings(
  listings: readonly CatalogListing[],
  sort: CatalogSort,
  search = "",
  mode: CatalogMode = "global",
): CatalogListing[] {
  const normalizedSearch = normalizeText(search);

  return [...listings].sort((a, b) => {
    const nameA = getProductName(a.product);
    const nameB = getProductName(b.product);

    const priceA = parseCatalogPrice(a.availability.price);

    const priceB = parseCatalogPrice(b.availability.price);

    let comparison = 0;

    switch (
      mode === "pharmacy" && sort === "distance-asc" ? "relevance" : sort
    ) {
      case "price-asc":
        comparison = compareNullableNumbers(priceA, priceB);
        break;

      case "price-desc":
        comparison = compareNullableNumbers(priceA, priceB, "desc");
        break;

      case "name-asc":
        comparison = nameA.localeCompare(nameB, "es");
        break;

      case "name-desc":
        comparison = nameB.localeCompare(nameA, "es");
        break;

      case "distance-asc":
        comparison = compareNullableNumbers(
          a.availability.distanceKm,
          b.availability.distanceKm,
        );
        break;

      case "relevance": {
        const scoreA = getSearchScore(a, normalizedSearch, mode);

        const scoreB = getSearchScore(b, normalizedSearch, mode);

        comparison = scoreB - scoreA;

        if (comparison === 0) {
          comparison =
            Number(b.availability.available) - Number(a.availability.available);
        }

        break;
      }
    }

    return (
      comparison ||
      nameA.localeCompare(nameB, "es") ||
      a.availability.listingId.localeCompare(b.availability.listingId)
    );
  });
}

export function getCatalogActiveFilters(
  filters: CatalogFilters,
  options: CatalogFilterOptions,
): CatalogActiveFilter[] {
  const activeFilters: CatalogActiveFilter[] = [];

  if (filters.search) {
    activeFilters.push({
      key: "search",
      type: "search",
      label: `Búsqueda: ${filters.search}`,
    });
  }

  const groups = [
    {
      type: "categoryIds" as const,
      ids: filters.categoryIds,
      options: options.categories,
    },
    {
      type: "laboratoryIds" as const,
      ids: filters.laboratoryIds,
      options: options.laboratories,
    },
    {
      type: "pharmacyIds" as const,
      ids: filters.pharmacyIds,
      options: options.pharmacies,
    },
  ];

  groups.forEach((group) => {
    group.ids.forEach((id) => {
      const option = group.options.find((item) => item.id === id);

      activeFilters.push({
        key: `${group.type}-${id}`,
        type: group.type,
        value: id,
        label: option?.name ?? id,
      });
    });
  });

  if (filters.minPrice !== null) {
    activeFilters.push({
      key: "minPrice",
      type: "minPrice",
      label: `Desde ${formatPrice(filters.minPrice)}`,
    });
  }

  if (filters.maxPrice !== null) {
    activeFilters.push({
      key: "maxPrice",
      type: "maxPrice",
      label: `Hasta ${formatPrice(filters.maxPrice)}`,
    });
  }

  if (filters.availableOnly) {
    activeFilters.push({
      key: "availableOnly",
      type: "availableOnly",
      label: "Solo disponibles",
    });
  }

  return activeFilters;
}

export function resetCatalogFilters(): CatalogFilters {
  return {
    ...DEFAULT_CATALOG_FILTERS,
    categoryIds: [],
    laboratoryIds: [],
    pharmacyIds: [],
  };
}
