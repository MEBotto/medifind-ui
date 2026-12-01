import { HomeSectionHeader } from "./HomeSectionHeader";

import { ProductListingsCarousel } from "@/features/catalog/components/ProductListingsCarousel";

import { useAddToCart } from "@/features/cart/useAddToCart";

import { ProductDetailError } from "@/features/catalog/components/ProductDetailError";

import type { CatalogListing } from "@/features/catalog/types/catalogFilters.types";

interface HomeFeaturedProductsProps {
  products: CatalogListing[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

const FEATURED_PRODUCTS_LIMIT = 12;
const FEATURED_AUTOPLAY_DELAY = 5000;

export function HomeFeaturedProducts({
  products,
  isLoading = false,
  isError = false,
  onRetry,
}: HomeFeaturedProductsProps) {
  const { addToCart } = useAddToCart();

  const featuredListings = products.slice(0, FEATURED_PRODUCTS_LIMIT);

  return (
    <section className="min-w-0 space-y-5" aria-busy={isLoading}>
      <HomeSectionHeader
        title="Productos destacados"
        description="Explorá los productos destacados de MediFind."
        actionLabel="Ver todos"
        actionHref="/dashboard/products"
      />

      {isError && onRetry ? (
        <ProductDetailError
          title="No pudimos cargar los productos"
          description="Intentá nuevamente para consultar los productos destacados."
          onRetry={onRetry}
        />
      ) : (
        <ProductListingsCarousel
          listings={featuredListings}
          onAddToCart={addToCart}
          isLoading={isLoading}
          skeletonCount={6}
          ariaLabel="Productos destacados"
          loop
          autoplay
          autoplayDelay={FEATURED_AUTOPLAY_DELAY}
          showControls
          showIndicators
          animateEntrance
        />
      )}
    </section>
  );
}
