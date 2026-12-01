import { useMemo } from "react";

import { useLocation } from "@/features/location/hooks/useLocation";

import {
  useGetPublicPharmaciesQuery,
  type PublicPharmacySearch,
} from "../publicPharmacyApi";

import { mapPublicPharmacy } from "../utils/mapPublicPharmacy";

interface UsePublicPharmaciesOptions {
  filters?: PublicPharmacySearch;
  skip?: boolean;
  useGeolocation?: boolean;
  pollingInterval?: number;
}

export function usePublicPharmacies({
  filters,
  skip = false,
  useGeolocation = true,
  pollingInterval = 60_000,
}: UsePublicPharmaciesOptions = {}) {
  const { locationParams, radiusKm, hasLocation } = useLocation();

  const isLocationEnabled = useGeolocation && hasLocation;

  const params: PublicPharmacySearch = {
    ...filters,

    ...(isLocationEnabled ? locationParams : {}),

    orderBy: filters?.orderBy ?? (isLocationEnabled ? "distance" : "name"),

    order: filters?.order ?? "ASC",
  };

  const query = useGetPublicPharmaciesQuery(params, {
    skip,

    refetchOnMountOrArgChange: true,

    pollingInterval,

    skipPollingIfUnfocused: true,
  });

  const response = query.currentData;

  const pharmacies = useMemo(
    () => (response?.data ?? []).map(mapPublicPharmacy),
    [response],
  );

  return {
    ...query,

    response,
    pharmacies,

    total: response?.total ?? 0,
    totalPages: response?.totalPages ?? 0,

    isLocationEnabled,
    radiusKm,

    isInitialLoading: !response && (query.isLoading || query.isFetching),
  };
}
