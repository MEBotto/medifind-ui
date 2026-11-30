import { HomeSectionHeader } from "./HomeSectionHeader";

import { ProductListingsCarousel } from "@/features/catalog/components/ProductListingsCarousel";

import {
  toProductListing,
  type DemoProduct,
} from "@/features/catalog/demoProducts";

interface HomeFeaturedProductsProps {
  products: DemoProduct[];
  isLoading?: boolean;
  onAddToCart: () => void;
}

const FEATURED_PRODUCTS_LIMIT = 12;

const FEATURED_AUTOPLAY_DELAY = 5000;

export function HomeFeaturedProducts({
  products,
  isLoading = false,
  onAddToCart,
}: HomeFeaturedProductsProps) {
  const featuredListings = products
    .slice(0, FEATURED_PRODUCTS_LIMIT)
    .map(toProductListing);

  return (
    <section className="min-w-0 space-y-5" aria-busy={isLoading}>
      <HomeSectionHeader
        title="Productos destacados"
        description="Explorá los productos destacados de MediFind."
        actionLabel="Ver todos"
        actionHref="/dashboard/products"
      />

      <ProductListingsCarousel
        listings={featuredListings}
        onAddToCart={onAddToCart}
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
    </section>
  );
}
