import { baseApi, type RequestSessionOwner } from "@/services/baseApi";

import type {
  CheckoutInput,
  CheckoutOrder,
  CheckoutResponse,
  OrderOwner,
  OrderListInput,
  OrderPage,
  OrderDetail,
  OrderDetailInput,
  OrderResponse,
  CancelOrderInput,
  CancelOrderResult,
} from "./orderTypes";

function getSessionOwner(owner: OrderOwner): RequestSessionOwner {
  return {
    userId: owner.userId,
    role: "CUSTOMER",
    generation: owner.generation,
  };
}

export const ordersApi = baseApi
  .enhanceEndpoints({
    addTagTypes: ["Cart", "Orders"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      // List orders

      getMyOrders: builder.query<OrderPage, OrderListInput>({
        query: ({ page, limit, search, state, sort = "newest", ...owner }) => ({
          url: "/orders/me",
          method: "GET",

          params: {
            page,
            limit,
            sort,

            ...(search?.trim() ? { search: search.trim() } : {}),

            ...(state ? { state } : {}),
          },

          sessionOwner: getSessionOwner(owner),
        }),

        transformResponse: (response: OrderResponse<OrderPage>) =>
          response.data,

        providesTags: (_result, _error, owner) => [
          {
            type: "Orders",
            id: owner.userId,
          },
        ],

        keepUnusedDataFor: 0,
      }),

      // Order detail

      getMyOrder: builder.query<OrderDetail, OrderDetailInput>({
        query: ({ orderId, ...owner }) => ({
          url: `/orders/me/${encodeURIComponent(orderId)}`,
          sessionOwner: getSessionOwner(owner),
        }),

        transformResponse: (response: OrderResponse<OrderDetail>) =>
          response.data,

        providesTags: (_result, _error, owner) => [
          {
            type: "Orders",
            id: owner.userId,
          },
        ],

        keepUnusedDataFor: 0,
      }),

      // Cancel order

      cancelMyOrder: builder.mutation<CancelOrderResult, CancelOrderInput>({
        query: ({ orderId, reason, ...owner }) => ({
          url: `/orders/me/${encodeURIComponent(orderId)}/cancel`,
          method: "POST",
          body: { reason },

          sessionOwner: getSessionOwner(owner),
        }),

        transformResponse: (response: OrderResponse<CancelOrderResult>) =>
          response.data,

        async onQueryStarted(
          { orderId, userId, generation },
          { dispatch, queryFulfilled },
        ) {
          try {
            const { data } = await queryFulfilled;

            dispatch(
              ordersApi.util.updateQueryData(
                "getMyOrder",
                { orderId, userId, generation },
                (draft) => {
                  draft.state = data.state;
                  draft.voidedAt = data.voidedAt;
                  draft.voidReason = data.voidReason;
                },
              ),
            );
          } catch {
            // Handled by the dialog.
          }
        },

        invalidatesTags: (_result, _error, owner) => [
          {
            type: "Orders",
            id: owner.userId,
          },
        ],
      }),

      // Checkout

      checkout: builder.mutation<CheckoutOrder[], CheckoutInput>({
        query: ({ groups, idempotencyKey, mode, ...owner }) => ({
          url: "/orders/checkout",
          method: "POST",

          headers: {
            "Idempotency-Key": idempotencyKey,
            "Checkout-Mode": mode,
          },

          body: groups,
          sessionOwner: getSessionOwner(owner),
        }),

        transformResponse: (response: CheckoutResponse) => response.data,

        invalidatesTags: (_result, _error, { userId }) => [
          { type: "Cart", id: userId },
          { type: "Orders", id: userId },
        ],
      }),
    }),

    overrideExisting: false,
  });

export const {
  useGetMyOrdersQuery,
  useGetMyOrderQuery,
  useCancelMyOrderMutation,
  useCheckoutMutation,
} = ordersApi;
