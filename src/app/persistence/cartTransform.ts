import { createTransform } from "redux-persist";

import type { CartItem } from "@/features/cart/cartSlice";

interface PersistedCartState {
  ownerId: string | null;
  items: CartItem[];
}

const MAX_ITEMS = 100;
const MAX_QUANTITY = 999;

const MAX_UNIT_PRICE = Math.floor(
  Number.MAX_SAFE_INTEGER / (MAX_ITEMS * MAX_QUANTITY),
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isOptionalString(value: unknown): value is string | null | undefined {
  return value == null || typeof value === "string";
}

function isValidCartItem(value: unknown): value is CartItem {
  if (!isRecord(value)) return false;

  return (
    isNonEmptyString(value.listingId) &&
    isNonEmptyString(value.productId) &&
    isNonEmptyString(value.pharmacyId) &&
    isNonEmptyString(value.name) &&
    isNonEmptyString(value.pharmacyName) &&
    isOptionalString(value.image) &&
    isOptionalString(value.presentation) &&
    typeof value.quantity === "number" &&
    Number.isSafeInteger(value.quantity) &&
    value.quantity >= 1 &&
    value.quantity <= MAX_QUANTITY &&
    typeof value.unitPriceCents === "number" &&
    Number.isSafeInteger(value.unitPriceCents) &&
    value.unitPriceCents >= 0 &&
    value.unitPriceCents <= MAX_UNIT_PRICE &&
    (value.available === undefined || typeof value.available === "boolean") &&
    (value.stock == null ||
      (typeof value.stock === "number" &&
        Number.isSafeInteger(value.stock) &&
        value.stock >= 0))
  );
}

function sanitizeCart(value: unknown): PersistedCartState {
  const emptyCart: PersistedCartState = {
    ownerId: null,
    items: [],
  };

  if (!isRecord(value)) {
    return emptyCart;
  }

  if (value.ownerId !== null && !isNonEmptyString(value.ownerId)) {
    return emptyCart;
  }

  if (!Array.isArray(value.items)) {
    return emptyCart;
  }

  const items: CartItem[] = [];
  const listingIds = new Set<string>();

  for (const item of value.items) {
    if (items.length >= MAX_ITEMS) break;

    if (!isValidCartItem(item)) continue;

    if (listingIds.has(item.listingId)) {
      continue;
    }

    listingIds.add(item.listingId);

    items.push({
      listingId: item.listingId,
      productId: item.productId,
      pharmacyId: item.pharmacyId,

      name: item.name,
      pharmacyName: item.pharmacyName,

      image: item.image,
      presentation: item.presentation,

      unitPriceCents: item.unitPriceCents,
      quantity: item.quantity,

      available: item.available,
      stock: item.stock,
    });
  }

  return {
    ownerId: value.ownerId,
    items,
  };
}

export const cartTransform = createTransform<
  PersistedCartState,
  PersistedCartState
>(
  // Redux → localStorage
  (inboundState) => sanitizeCart(inboundState),

  // localStorage → Redux
  (outboundState) => sanitizeCart(outboundState),

  {
    whitelist: ["cart"],
  },
);
