import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type { RootState } from "@/app/store";

import {
  DEFAULT_LOCATION_RADIUS,
  type LocationCoordinates,
  type LocationState,
  type LocationStatus,
} from "./location.types";

interface LocationRequestError {
  status: LocationStatus;
  message: string;
}

const initialState: LocationState = {
  coordinates: null,
  status: "idle",
  radiusKm: DEFAULT_LOCATION_RADIUS,
  error: null,
  requestId: null,
};

export const requestLocation = createAsyncThunk<
  LocationCoordinates,
  void,
  {
    state: RootState;
    rejectValue: LocationRequestError;
  }
>(
  "location/requestLocation",
  async (_, { rejectWithValue }) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      return rejectWithValue({
        status: "unavailable",
        message: "Tu navegador no permite obtener la ubicación.",
      });
    }

    if (!window.isSecureContext) {
      return rejectWithValue({
        status: "unavailable",
        message: "La ubicación requiere una conexión segura.",
      });
    }

    try {
      const position = await new Promise<GeolocationPosition>(
        (resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 60000,
          });
        },
      );

      return {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: position.timestamp,
      };
    } catch (error) {
      const geoError = error as GeolocationPositionError;

      switch (geoError.code) {
        case 1:
          return rejectWithValue({
            status: "denied",
            message:
              "El permiso de ubicación está bloqueado. Podés habilitarlo desde la configuración de tu navegador.",
          });

        case 2:
          return rejectWithValue({
            status: "unavailable",
            message: "No pudimos determinar tu ubicación actual.",
          });

        case 3:
          return rejectWithValue({
            status: "error",
            message:
              "La solicitud de ubicación tardó demasiado. Intentá nuevamente.",
          });

        default:
          return rejectWithValue({
            status: "error",
            message: "Ocurrió un error al obtener tu ubicación.",
          });
      }
    }
  },
  {
    condition: (_, { getState }) => {
      return getState().location.status !== "loading";
    },
  },
);

const locationSlice = createSlice({
  name: "location",

  initialState,

  reducers: {
    setRadiusKm(state, action: PayloadAction<number>) {
      const radius = action.payload;

      if (Number.isFinite(radius) && radius > 0 && radius <= 500) {
        state.radiusKm = radius;
      }
    },

    clearLocation(state) {
      state.coordinates = null;
      state.status = "idle";
      state.error = null;
      state.requestId = null;
    },

    clearLocationError(state) {
      state.error = null;

      if (state.status !== "loading") {
        state.status = state.coordinates ? "granted" : "idle";
      }
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(requestLocation.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.requestId = action.meta.requestId;
      })

      .addCase(requestLocation.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) {
          return;
        }

        state.coordinates = action.payload;
        state.status = "granted";
        state.error = null;
        state.requestId = null;
      })

      .addCase(requestLocation.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) {
          return;
        }

        state.coordinates = null;
        state.status = action.payload?.status ?? "error";

        state.error =
          action.payload?.message ?? "No pudimos obtener tu ubicación.";

        state.requestId = null;
      });
  },
});

export const { setRadiusKm, clearLocation, clearLocationError } =
  locationSlice.actions;

// Selectors

export const selectLocation = (state: RootState) => state.location;

export const selectLocationCoordinates = (state: RootState) =>
  state.location.coordinates;

export const selectLocationStatus = (state: RootState) => state.location.status;

export const selectLocationRadius = (state: RootState) =>
  state.location.radiusKm;

export const selectHasLocation = (state: RootState) =>
  state.location.coordinates !== null;

export default locationSlice.reducer;
