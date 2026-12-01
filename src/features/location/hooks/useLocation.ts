import { useCallback, useMemo } from "react";

import { useAppDispatch, useAppSelector } from "@/app/hooks";

import {
  selectLocation,
  requestLocation,
  setRadiusKm,
  clearLocation,
  clearLocationError,
} from "../locationSlice";

import type { LocationQueryParams } from "../location.types";

export function useLocation() {
  const dispatch = useAppDispatch();

  const { coordinates, status, radiusKm, error } =
    useAppSelector(selectLocation);

  const hasLocation = coordinates !== null;

  const isLoading = status === "loading";

  const isDenied = status === "denied";

  const requestCurrentLocation = useCallback(async () => {
    const result = await dispatch(requestLocation());

    return requestLocation.fulfilled.match(result);
  }, [dispatch]);

  const disableLocation = useCallback(() => {
    dispatch(clearLocation());
  }, [dispatch]);

  const changeRadius = useCallback(
    (radius: number) => {
      dispatch(setRadiusKm(radius));
    },
    [dispatch],
  );

  const clearError = useCallback(() => {
    dispatch(clearLocationError());
  }, [dispatch]);

  const coordinatesParams = useMemo(() => {
    if (!coordinates) return undefined;

    return {
      lat: coordinates.lat,
      lng: coordinates.lng,
    };
  }, [coordinates]);

  const locationParams = useMemo<LocationQueryParams | undefined>(() => {
    if (!coordinates) return undefined;

    return {
      lat: coordinates.lat,
      lng: coordinates.lng,
      radiusKm,
    };
  }, [coordinates, radiusKm]);

  return {
    coordinates,
    status,
    radiusKm,
    error,

    hasLocation,
    isLoading,
    isDenied,

    coordinatesParams,
    locationParams,

    requestCurrentLocation,
    disableLocation,
    changeRadius,
    clearError,
  };
}
