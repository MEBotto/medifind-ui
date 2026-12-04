import { baseApi, type RequestSessionOwner } from "@/services/baseApi";

import type { OrderResponse } from "@/features/orders/orderTypes";

import type {
  PharmacyOrderOwner,
  PharmacyOrderPage,
  PharmacyOrderListInput,
  PharmacyOrderDetail,
  PharmacyOrderDetailInput,
  UpdatePharmacyOrderStateInput,
  UpdatePharmacyOrderStateResult,
  CancelPharmacyOrderInput,
  CancelPharmacyOrderResult,
} from "./types/pharmacyOrder.types";

function getSessionOwner(owner: PharmacyOrderOwner): RequestSessionOwner {
  return {
    userId: owner.userId,
    generation: owner.generation,
    role: "PHARMACIST",
  };
}

function getOrderUrl(pharmacyId: string, orderId: string) {
  return `/orders/pharmacy/${encodeURIComponent(pharmacyId)}/${encodeURIComponent(orderId)}`;
}

export const pharmacyOrdersApi = baseApi
  .enhanceEndpoints({
    addTagTypes: ["PharmacyOrders", "Inventory", "Catalog"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      // Pharmacy orders

      getPharmacyOrders: builder.query<
        PharmacyOrderPage,
        PharmacyOrderListInput
      >({
        query: ({
          pharmacyId,
          page,
          limit,
          search,
          state,
          dateFrom,
          dateTo,
          sort = "newest",
          ...owner
        }) => ({
          url: `/orders/pharmacy/${encodeURIComponent(pharmacyId)}`,

          method: "GET",

          params: {
            page,
            limit,
            sort,

            ...(search?.trim() ? { search: search.trim() } : {}),

            ...(state ? { state } : {}),

            ...(dateFrom ? { dateFrom } : {}),

            ...(dateTo ? { dateTo } : {}),
          },

          sessionOwner: getSessionOwner({
            ...owner,
            pharmacyId,
          }),
        }),

        transformResponse: (response: OrderResponse<PharmacyOrderPage>) =>
          response.data,

        providesTags: (_result, _error, owner) => [
          {
            type: "PharmacyOrders",
            id: `LIST:${owner.pharmacyId}`,
          },
        ],

        keepUnusedDataFor: 0,
      }),

      // Order detail

      getPharmacyOrder: builder.query<
        PharmacyOrderDetail,
        PharmacyOrderDetailInput
      >({
        query: (owner) => ({
          url: getOrderUrl(owner.pharmacyId, owner.orderId),

          method: "GET",

          sessionOwner: getSessionOwner(owner),
        }),

        transformResponse: (response: OrderResponse<PharmacyOrderDetail>) =>
          response.data,

        providesTags: (_result, _error, owner) => [
          {
            type: "PharmacyOrders",
            id: `DETAIL:${owner.pharmacyId}:${owner.orderId}`,
          },
        ],

        keepUnusedDataFor: 0,
      }),

      // Update order state

      updatePharmacyOrderState: builder.mutation<
        UpdatePharmacyOrderStateResult,
        UpdatePharmacyOrderStateInput
      >({
        query: ({ state, ...owner }) => ({
          url: `${getOrderUrl(owner.pharmacyId, owner.orderId)}/state`,

          method: "PATCH",

          body: { state },

          sessionOwner: getSessionOwner(owner),
        }),

        transformResponse: (
          response: OrderResponse<UpdatePharmacyOrderStateResult>,
        ) => response.data,

        invalidatesTags: (_result, _error, owner) => [
          {
            type: "PharmacyOrders",
            id: `LIST:${owner.pharmacyId}`,
          },
          {
            type: "PharmacyOrders",
            id: `DETAIL:${owner.pharmacyId}:${owner.orderId}`,
          },
        ],
      }),

      // Cancel order

      cancelPharmacyOrder: builder.mutation<
        CancelPharmacyOrderResult,
        CancelPharmacyOrderInput
      >({
        query: ({ reason, ...owner }) => ({
          url: `${getOrderUrl(owner.pharmacyId, owner.orderId)}/cancel`,

          method: "POST",

          body: {
            reason: reason.trim(),
          },

          sessionOwner: getSessionOwner(owner),
        }),

        transformResponse: (
          response: OrderResponse<CancelPharmacyOrderResult>,
        ) => response.data,

        invalidatesTags: (_result, _error, owner) => [
          {
            type: "PharmacyOrders",
            id: `LIST:${owner.pharmacyId}`,
          },
          {
            type: "PharmacyOrders",
            id: `DETAIL:${owner.pharmacyId}:${owner.orderId}`,
          },
          "Inventory",
          "Catalog",
        ],
      }),
    }),

    overrideExisting: false,
  });

export const {
  useGetPharmacyOrdersQuery,
  useGetPharmacyOrderQuery,
  useUpdatePharmacyOrderStateMutation,
  useCancelPharmacyOrderMutation,
} = pharmacyOrdersApi;
