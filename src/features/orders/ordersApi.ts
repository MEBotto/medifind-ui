import { baseApi } from "@/services/baseApi";
import type { RequestSessionOwner } from "@/services/baseApi";
import type {
  CheckoutInput,
  CheckoutOrder,
  CheckoutResponse,
  Order,
  OrderOwner,
} from "./orderTypes";

const unavailable = () => ({
  error: {
    status: "CUSTOM_ERROR" as const,
    error: "Order operations are not available yet.",
  },
});

function getSessionOwner(owner: OrderOwner): RequestSessionOwner {
  return {
    userId: owner.userId,
    role: "CUSTOMER",
    generation: owner.generation,
  };
}

export const ordersApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["Cart", "Orders"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getMyOrders: builder.query<Order[], void>({
        queryFn: unavailable,
        keepUnusedDataFor: 0,
      }),
      getMyOrder: builder.query<Order, string>({
        queryFn: unavailable,
        keepUnusedDataFor: 0,
      }),
      checkout: builder.mutation<CheckoutOrder[], CheckoutInput>({
        query: ({ groups, idempotencyKey, mode, ...owner }) => ({
          url: "/orders/checkout",
          method: "POST",
          headers: { "Idempotency-Key": idempotencyKey, "Checkout-Mode": mode },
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

export const { useGetMyOrdersQuery, useGetMyOrderQuery, useCheckoutMutation } =
  ordersApi;
