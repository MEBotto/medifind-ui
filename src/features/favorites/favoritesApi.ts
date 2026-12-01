import { baseApi } from "@/services/baseApi";

import type { Pharmacy } from "@/features/pharmacies/pharmacyApi";

export interface Favorite {
  id: string;
  active: boolean;
  pharmacy?: Pharmacy;
}

interface Envelope<T> {
  data: T;
}

interface UpdateFavoriteInput {
  id: string;
  active: boolean;
}

export const favoritesApi = baseApi
  .enhanceEndpoints({
    addTagTypes: ["Favorites"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      // Get user favorites

      getFavorites: builder.query<Favorite[], void>({
        query: () => "/favouritepharmacys",

        transformResponse: (response: Envelope<Favorite[]>) => response.data,

        providesTags: ["Favorites"],
      }),

      // Get favorite detail

      getFavorite: builder.query<Favorite, string>({
        query: (id) => `/favouritepharmacys/${encodeURIComponent(id)}`,

        transformResponse: (response: Envelope<Favorite>) => response.data,

        providesTags: ["Favorites"],
      }),

      // Add or reactivate favorite

      addFavorite: builder.mutation<Favorite, string>({
        query: (idPharmacy) => ({
          url: "/favouritepharmacys",

          method: "POST",

          body: {
            idPharmacy,
          },
        }),

        transformResponse: (response: Envelope<Favorite>) => response.data,

        invalidatesTags: ["Favorites"],
      }),

      // Update favorite

      updateFavorite: builder.mutation<Favorite, UpdateFavoriteInput>({
        query: ({ id, active }) => ({
          url: `/favouritepharmacys/${encodeURIComponent(id)}`,

          method: "PUT",

          body: {
            active,
          },
        }),

        transformResponse: (response: Envelope<Favorite>) => response.data,

        invalidatesTags: ["Favorites"],
      }),

      // Remove favorite

      deleteFavorite: builder.mutation<null, string>({
        query: (id) => ({
          url: `/favouritepharmacys/${encodeURIComponent(id)}`,

          method: "DELETE",
        }),

        transformResponse: () => null,

        invalidatesTags: ["Favorites"],
      }),
    }),
  });

export const {
  useGetFavoritesQuery,
  useLazyGetFavoritesQuery,

  useGetFavoriteQuery,

  useAddFavoriteMutation,
  useUpdateFavoriteMutation,
  useDeleteFavoriteMutation,
} = favoritesApi;
