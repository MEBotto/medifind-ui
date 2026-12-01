export interface LocationCoordinates {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: number;
}

export type LocationStatus =
  | "idle"
  | "loading"
  | "granted"
  | "denied"
  | "unavailable"
  | "error";

export interface LocationState {
  coordinates: LocationCoordinates | null;
  status: LocationStatus;
  radiusKm: number;
  error: string | null;
  requestId: string | null;
}

export interface LocationQueryParams {
  lat: number;
  lng: number;
  radiusKm: number;
}

export const DEFAULT_LOCATION_RADIUS = 5;

export const LOCATION_RADIUS_OPTIONS = [1, 3, 5, 10, 25, 50] as const;
