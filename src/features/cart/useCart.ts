import { useAppDispatch, useAppSelector } from "@/app/hooks";

import {
  addItem,
  clearCart,
  removeItem,
  setQuantity,
  selectCartItems,
  selectCartQuantity,
  selectCartTotalCents,
  selectCartByPharmacy,
} from "./cartSlice";

import type {
  CatalogProduct,
  ProductAvailability,
} from "@/features/catalog/catalogApi";

import { getProductName } from "@/features/catalog/utils/getProductName";

import { priceToCents } from "./priceToCents";

export { priceToCents } from "./priceToCents";

type CartListing = Pick<
  ProductAvailability,
  "listingId" | "pharmacy" | "price" | "available"
> & {
  product: CatalogProduct;
};

export function useCart() {
  const dispatch = useAppDispatch();

  const items = useAppSelector(selectCartItems);
  const quantity = useAppSelector(selectCartQuantity);
  const totalCents = useAppSelector(selectCartTotalCents);
  const groups = useAppSelector(selectCartByPharmacy);

  function addListing(listing: CartListing, amount = 1): boolean {
    const unitPriceCents = priceToCents(listing.price);

    const existing = items.find((item) => item.listingId === listing.listingId);

    if (
      !listing.available ||
      unitPriceCents === null ||
      !listing.listingId ||
      !listing.product.id ||
      !listing.pharmacy.id ||
      !Number.isSafeInteger(amount) ||
      amount < 1 ||
      amount + (existing?.quantity ?? 0) > 999 ||
      (!existing && items.length >= 100)
    ) {
      return false;
    }

    dispatch(
      addItem({
        listingId: listing.listingId,
        productId: listing.product.id,
        pharmacyId: listing.pharmacy.id,
        pharmacyName: listing.pharmacy.name,
        name: getProductName(listing.product),
        image: listing.product.image,
        unitPriceCents,
        quantity: amount,
      }),
    );

    return true;
  }

  function addProduct(
    product: CatalogProduct,
    availability: ProductAvailability,
    amount = 1,
  ): boolean {
    return addListing(
      {
        ...availability,
        product,
      },
      amount,
    );
  }

  function getItemQuantity(listingId: string): number {
    return items.find((item) => item.listingId === listingId)?.quantity ?? 0;
  }

  return {
    items,
    quantity,
    totalCents,
    groups,

    addListing,
    addProduct,
    getItemQuantity,

    changeQuantity: (listingId: string, quantity: number) =>
      dispatch(setQuantity({ listingId, quantity })),

    remove: (listingId: string) => dispatch(removeItem(listingId)),

    clear: () => dispatch(clearCart()),
  };
}
