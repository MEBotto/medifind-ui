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
  selectCartProductsCount,
  selectCartPharmaciesCount,
  selectCartHasStockIssues,
  selectCartCanCheckout,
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

  const productsCount = useAppSelector(selectCartProductsCount);

  const pharmaciesCount = useAppSelector(selectCartPharmaciesCount);

  const hasStockIssues = useAppSelector(selectCartHasStockIssues);

  const canCheckout = useAppSelector(selectCartCanCheckout);

  function getItemQuantity(listingId: string): number {
    return items.find((item) => item.listingId === listingId)?.quantity ?? 0;
  }

  function addListing(
    listing: CartListing,
    amount = 1,
    stock?: number | null,
  ): boolean {
    const unitPriceCents = priceToCents(listing.price);

    const existing = items.find((item) => item.listingId === listing.listingId);

    const nextQuantity = amount + (existing?.quantity ?? 0);

    const knownStock = stock ?? existing?.stock;

    if (
      !listing.available ||
      unitPriceCents === null ||
      !listing.listingId ||
      !listing.product.id ||
      !listing.pharmacy.id ||
      !Number.isSafeInteger(amount) ||
      amount < 1 ||
      nextQuantity > 999 ||
      (!existing && items.length >= 100)
    ) {
      return false;
    }

    if (
      knownStock != null &&
      (!Number.isSafeInteger(knownStock) ||
        knownStock < 0 ||
        nextQuantity > knownStock)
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
        presentation: listing.product.presentation,

        unitPriceCents,
        quantity: amount,

        available: listing.available,
        stock: knownStock,
      }),
    );

    return true;
  }

  function addProduct(
    product: CatalogProduct,
    availability: ProductAvailability,
    amount = 1,
    stock?: number | null,
  ): boolean {
    return addListing(
      {
        ...availability,
        product,
      },
      amount,
      stock,
    );
  }

  function changeQuantity(listingId: string, newQuantity: number): boolean {
    const item = items.find((item) => item.listingId === listingId);

    if (
      !item ||
      !Number.isSafeInteger(newQuantity) ||
      newQuantity < 1 ||
      newQuantity > 999
    ) {
      return false;
    }

    const isIncreasing = newQuantity > item.quantity;

    if (
      isIncreasing &&
      (item.available === false ||
        (item.stock != null && newQuantity > item.stock))
    ) {
      return false;
    }

    dispatch(
      setQuantity({
        listingId,
        quantity: newQuantity,
      }),
    );

    return true;
  }

  return {
    items,
    quantity,
    totalCents,
    groups,

    productsCount,
    pharmaciesCount,
    hasStockIssues,
    canCheckout,

    addListing,
    addProduct,
    getItemQuantity,
    changeQuantity,

    remove: (listingId: string) => dispatch(removeItem(listingId)),

    clear: () => dispatch(clearCart()),
  };
}
