import { useAddToCart } from "./useAddToCart";

import { demoProducts } from "@/features/catalog/demoProducts";

import type {
  CatalogProduct,
  ProductAvailability,
} from "@/features/catalog/catalogApi";

const stockByListingId = new Map(
  demoProducts.map((product) => [product.listingId, product.quantity]),
);

export function useAddDemoProductToCart() {
  const { addToCart } = useAddToCart();

  async function addDemoProductToCart(
    product: CatalogProduct,
    availability: ProductAvailability,
    quantity = 1,
  ): Promise<boolean> {
    return addToCart(
      product,
      availability,
      quantity,
      stockByListingId.get(availability.listingId),
    );
  }

  return {
    addDemoProductToCart,
  };
}
