import { useState } from "react";

import { useLocation } from "@/features/location/hooks/useLocation";

import {
  useGetProductPharmaciesQuery,
  type PharmacySearch,
  type ProductAvailability,
} from "../catalogApi";

export type ProductPharmacySort =
  | "price-asc"
  | "price-desc"
  | "distance"
  | "name";

interface UseProductPharmaciesOptions {
  productId?: string;
  enabled?: boolean;
  excludePharmacyId?: string;
}

const EMPTY_PHARMACIES: ProductAvailability[] = [];

const PAGE_SIZE = 50;

function getSortParams(
  sort: ProductPharmacySort,
): Pick<PharmacySearch, "orderBy" | "order"> {
  switch (sort) {
    case "price-desc":
      return {
        orderBy: "price",
        order: "DESC",
      };

    case "distance":
      return {
        orderBy: "distance",
        order: "ASC",
      };

    case "name":
      return {
        orderBy: "name",
        order: "ASC",
      };

    default:
      return {
        orderBy: "price",
        order: "ASC",
      };
  }
}

export function useProductPharmacies({
  productId,
  enabled = true,
  excludePharmacyId,
}: UseProductPharmaciesOptions) {
  const { hasLocation, locationParams, radiusKm } = useLocation();

  const isLocationEnabled = hasLocation && locationParams !== undefined;

  const [selectedSort, setSelectedSort] =
    useState<ProductPharmacySort>("price-asc");

  const sort =
    selectedSort === "distance" && !isLocationEnabled
      ? "price-asc"
      : selectedSort;

  const query = useGetProductPharmaciesQuery(
    {
      productId: productId ?? "",

      ...(isLocationEnabled ? locationParams : undefined),

      ...getSortParams(sort),

      page: 1,
      limit: PAGE_SIZE,
    },
    {
      skip: !enabled || !productId,

      refetchOnMountOrArgChange: true,
    },
  );

  const response = query.currentData;

  const allPharmacies = response?.pharmacies ?? EMPTY_PHARMACIES;

  const pharmacies = excludePharmacyId
    ? allPharmacies.filter((item) => item.pharmacy.id !== excludePharmacyId)
    : allPharmacies;

  const total = response?.pagination.total ?? 0;

  const hasMorePharmacies = total > allPharmacies.length;

  const setSort = (value: ProductPharmacySort) => {
    if (value === "distance" && !isLocationEnabled) {
      setSelectedSort("price-asc");
      return;
    }

    setSelectedSort(value);
  };

  return {
    ...query,

    response,

    pharmacies,
    allPharmacies,

    total,
    hasMorePharmacies,

    sort,
    setSort,

    isLocationEnabled,
    radiusKm,

    isInitialLoading: !response && (query.isLoading || query.isFetching),

    hasError: query.isError && !response,
  };
}
