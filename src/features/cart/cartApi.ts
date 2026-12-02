import { baseApi, type RequestSessionOwner } from "@/services/baseApi";

export interface RemoteCartItem {
  listingId: string;
  productId: string;
  pharmacyId: string;
  name: string;
  pharmacyName: string;
  presentation: string | null;
  quantity: number;
  price: string | null;
  available: boolean;
  sufficientStock: boolean;
  updatedAt: string;
}
export interface RemoteCart {
  items: RemoteCartItem[];
}
export interface CartMergeItem {
  listingId: string;
  quantity: number;
}
export interface CartMergeAdjustment {
  listingId: string;
  requestedQuantity: number;
  addedQuantity: number;
  reason:
    | "insufficient_stock"
    | "unavailable"
    | "cart_limit"
    | "quantity_limit";
}
export interface CartMergeResult extends RemoteCart {
  adjustments: CartMergeAdjustment[];
  replayed: boolean;
}
interface ApiResponse<T> {
  status: "success";
  data: T;
}
export interface CartOwner {
  userId: string;
  generation: number;
}
function getSessionOwner(owner: CartOwner): RequestSessionOwner {
  return {
    userId: owner.userId,
    role: "CUSTOMER",
    generation: owner.generation,
  };
}
export const cartApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["Cart"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getCart: builder.query<RemoteCart, CartOwner>({
        query: (owner) => ({
          url: "/cart",
          method: "GET",
          sessionOwner: getSessionOwner(owner),
        }),
        transformResponse: (response: ApiResponse<RemoteCart>) => response.data,
        providesTags: (_result, _error, { userId }) => [
          { type: "Cart", id: userId },
        ],
        keepUnusedDataFor: 0,
      }),
      incrementCartItem: builder.mutation<
        RemoteCart,
        CartOwner & {
          listingId: string;
          quantity: number;
          idempotencyKey: string;
        }
      >({
        query: ({ listingId, quantity, idempotencyKey, ...owner }) => ({
          url: `/cart/items/${listingId}/increment`,
          method: "POST",
          body: { quantity },
          headers: { "Idempotency-Key": idempotencyKey },
          sessionOwner: getSessionOwner(owner),
        }),
        transformResponse: (response: ApiResponse<RemoteCart>) => response.data,
        invalidatesTags: (_result, _error, { userId }) => [
          { type: "Cart", id: userId },
        ],
      }),
      setCartItemQuantity: builder.mutation<
        RemoteCart,
        CartOwner & { listingId: string; quantity: number }
      >({
        query: ({ listingId, quantity, ...owner }) => ({
          url: `/cart/items/${listingId}`,
          method: "PUT",
          body: { quantity },
          sessionOwner: getSessionOwner(owner),
        }),
        transformResponse: (response: ApiResponse<RemoteCart>) => response.data,
        invalidatesTags: (_result, _error, { userId }) => [
          { type: "Cart", id: userId },
        ],
      }),
      removeCartItem: builder.mutation<
        RemoteCart,
        CartOwner & { listingId: string }
      >({
        query: ({ listingId, ...owner }) => ({
          url: `/cart/items/${listingId}`,
          method: "DELETE",
          sessionOwner: getSessionOwner(owner),
        }),
        transformResponse: (response: ApiResponse<RemoteCart>) => response.data,
        invalidatesTags: (_result, _error, { userId }) => [
          { type: "Cart", id: userId },
        ],
      }),
      clearRemoteCart: builder.mutation<RemoteCart, CartOwner>({
        query: (owner) => ({
          url: "/cart",
          method: "DELETE",
          sessionOwner: getSessionOwner(owner),
        }),
        transformResponse: (response: ApiResponse<RemoteCart>) => response.data,
        invalidatesTags: (_result, _error, { userId }) => [
          { type: "Cart", id: userId },
        ],
      }),
      mergeCart: builder.mutation<
        CartMergeResult,
        CartOwner & { items: CartMergeItem[]; idempotencyKey: string }
      >({
        query: ({ items, idempotencyKey, ...owner }) => ({
          url: "/cart/merge",
          method: "POST",
          body: { items },
          headers: { "Idempotency-Key": idempotencyKey },
          sessionOwner: getSessionOwner(owner),
        }),
        transformResponse: (response: ApiResponse<CartMergeResult>) =>
          response.data,
        invalidatesTags: (_result, _error, { userId }) => [
          { type: "Cart", id: userId },
        ],
      }),
    }),
    overrideExisting: false,
  });
export const {
  useGetCartQuery,
  useLazyGetCartQuery,
  useIncrementCartItemMutation,
  useSetCartItemQuantityMutation,
  useRemoveCartItemMutation,
  useClearRemoteCartMutation,
  useMergeCartMutation,
} = cartApi;
