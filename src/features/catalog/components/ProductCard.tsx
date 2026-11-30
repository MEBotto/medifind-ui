import { ProductListingCard } from "./ProductListingCard";

import { toProductListing, type DemoProduct } from "../demoProducts";

interface ProductCardProps {
  product: DemoProduct;
  handleAddToCart: () => void;
}

/**
 * Legacy compatibility component.
 *
 * New components should use ProductListingCard directly.
 */
export function ProductCard({ product, handleAddToCart }: ProductCardProps) {
  const listing = toProductListing(product);

  return (
    <ProductListingCard
      product={listing.product}
      availability={listing.availability}
      onAddToCart={handleAddToCart}
    />
  );
}
