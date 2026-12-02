import type { RemoteCartItem } from "./cartApi";

import type { CartItem } from "./cartSlice";

import { priceToCents } from "./priceToCents";

export function mapRemoteCartItem(item: RemoteCartItem): CartItem {
  const unitPriceCents = priceToCents(item.price);

  return {
    listingId: item.listingId,
    productId: item.productId,
    pharmacyId: item.pharmacyId,

    name: item.name,
    pharmacyName: item.pharmacyName,

    image: null,
    presentation: item.presentation,

    unitPriceCents: unitPriceCents ?? 0,
    hasUnknownPrice: unitPriceCents === null,

    quantity: item.quantity,

    available: item.available,
    sufficientStock: item.sufficientStock,

    stock: null,
  };
}
