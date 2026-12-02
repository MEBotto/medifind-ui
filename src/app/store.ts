import { combineReducers, configureStore } from "@reduxjs/toolkit";

import { setupListeners } from "@reduxjs/toolkit/query";

import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";

import cartReducer from "@/features/cart/cartSlice";
import authReducer from "@/features/auth/authSlice";
import locationReducer from "@/features/location/locationSlice";

import { baseApi } from "@/services/baseApi";

import { createPersistConfig } from "./persistence/persistConfig";

import { sessionIsolationMiddleware } from "./middleware/sessionIsolationMiddleware";

// Root reducer

const rootReducer = combineReducers({
  auth: authReducer,

  cart: cartReducer,

  location: locationReducer,

  [baseApi.reducerPath]: baseApi.reducer,
});

// Persistence configuration

const persistConfig = createPersistConfig<ReturnType<typeof rootReducer>>();

// Persisted reducer

const persistedReducer = persistReducer(persistConfig, rootReducer);

// Redux store

export const store = configureStore({
  reducer: persistedReducer,

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(sessionIsolationMiddleware, baseApi.middleware),

  devTools: import.meta.env.DEV,
});

// Redux Persist

export const persistor = persistStore(store);

// RTK Query listeners

setupListeners(store.dispatch);

// Types

export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
