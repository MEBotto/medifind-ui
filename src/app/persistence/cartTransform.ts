import { createTransform } from "redux-persist";
import type {
  CartItem,
  CartState,
  ParkedCart,
} from "@/features/cart/cartSlice";
import { sanitizePendingCartMerge } from "@/features/cart/cartMergePersistence";
const MAX_ITEMS = 100;
const MAX_QUANTITY = 999;
const MAX_UNIT_PRICE = Math.floor(
  Number.MAX_SAFE_INTEGER / (MAX_ITEMS * MAX_QUANTITY),
);
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function isUuid(v: unknown): v is string {
  return typeof v === "string" && UUID_REGEX.test(v);
}
function nonEmpty(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}
function optionalString(v: unknown) {
  return v == null || typeof v === "string";
}
function optionalBoolean(v: unknown) {
  return v === undefined || typeof v === "boolean";
}
function isValidCartItem(v: unknown): v is CartItem {
  return (
    isRecord(v) &&
    nonEmpty(v.listingId) &&
    nonEmpty(v.productId) &&
    nonEmpty(v.pharmacyId) &&
    nonEmpty(v.name) &&
    nonEmpty(v.pharmacyName) &&
    optionalString(v.image) &&
    optionalString(v.presentation) &&
    typeof v.quantity === "number" &&
    Number.isSafeInteger(v.quantity) &&
    v.quantity >= 1 &&
    v.quantity <= MAX_QUANTITY &&
    typeof v.unitPriceCents === "number" &&
    Number.isSafeInteger(v.unitPriceCents) &&
    v.unitPriceCents >= 0 &&
    v.unitPriceCents <= MAX_UNIT_PRICE &&
    optionalBoolean(v.hasUnknownPrice) &&
    optionalBoolean(v.available) &&
    optionalBoolean(v.sufficientStock) &&
    (v.stock == null ||
      (typeof v.stock === "number" &&
        Number.isSafeInteger(v.stock) &&
        v.stock >= 0))
  );
}
function sanitizeCartItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const items: CartItem[] = [];
  const ids = new Set<string>();
  for (const item of value) {
    if (items.length >= MAX_ITEMS) break;
    if (!isValidCartItem(item)) continue;
    const listingId = item.listingId.toLowerCase();
    if (ids.has(listingId)) continue;
    ids.add(listingId);
    items.push({
      listingId,
      productId: item.productId.toLowerCase(),
      pharmacyId: item.pharmacyId.toLowerCase(),
      name: item.name,
      pharmacyName: item.pharmacyName,
      image: item.image,
      presentation: item.presentation,
      unitPriceCents: item.hasUnknownPrice ? 0 : item.unitPriceCents,
      hasUnknownPrice: item.hasUnknownPrice === true,
      quantity: item.quantity,
      available: item.available,
      sufficientStock: item.sufficientStock,
      stock: item.stock,
    });
  }
  return items;
}
function sanitizeParkedCarts(value: unknown): Record<string, ParkedCart> {
  const result: Record<string, ParkedCart> = {};
  if (!isRecord(value)) return result;
  for (const [userId, cart] of Object.entries(value)) {
    if (!isUuid(userId) || !isRecord(cart)) continue;
    const items = sanitizeCartItems(cart.items);
    const pendingMerge = sanitizePendingCartMerge(cart.pendingMerge, userId);
    if (
      (cart.pendingMerge != null && !pendingMerge) ||
      (!items.length && !pendingMerge)
    )
      continue;
    result[userId] = {
      items,
      pendingMerge,
      batchId: isUuid(cart.batchId) ? cart.batchId : null,
    };
  }
  return result;
}
function sanitizeCart(value: unknown): CartState {
  const v = isRecord(value) ? value : {};
  const ownerId = isUuid(v.ownerId) ? v.ownerId : null;
  let items = sanitizeCartItems(v.items);
  const pendingMerge = ownerId
    ? sanitizePendingCartMerge(v.pendingMerge, ownerId)
    : null;
  if (
    (v.ownerId != null && !ownerId) ||
    (v.pendingMerge != null && !pendingMerge)
  )
    items = [];
  return {
    ownerId,
    items,
    guestItems: sanitizeCartItems(v.guestItems),
    parkedCarts: sanitizeParkedCarts(v.parkedCarts),
    pendingMerge,
    batchId: items.length && isUuid(v.batchId) ? v.batchId : null,
    guestBatchId: isUuid(v.guestBatchId) ? v.guestBatchId : null,
    syncStatus: "idle",
    syncError: null,
  };
}
export const cartTransform = createTransform<CartState, CartState>(
  sanitizeCart,
  sanitizeCart,
  { whitelist: ["cart"] },
);
