import { LoaderCircle } from "lucide-react";

import { HomeSectionHeader } from "./HomeSectionHeader";
import { HomeActiveFilters } from "./HomeActiveFilters";
import { HomeProductsEmpty } from "./HomeProductsEmpty";

import { ProductListingsGrid } from "@/features/catalog/components/ProductListingsGrid";
import { ProductListingsCarousel } from "@/features/catalog/components/ProductListingsCarousel";

import {
  toProductListing,
  type DemoProduct,
} from "@/features/catalog/demoProducts";

import type { HomeActiveFilter, HomeFilterType } from "../types/home.types";

interface HomeFeaturedProductsProps {
  products: DemoProduct[];

  title: string;
  description: string;

  filters: HomeActiveFilter[];

  isLoading?: boolean;
  isDebouncing?: boolean;

  onRemoveFilter: (filter: HomeFilterType) => void;
  onClearFilters: () => void;
  onAddToCart: () => void;
}

const FEATURED_PRODUCTS_LIMIT = 12;

const FEATURED_AUTOPLAY_DELAY = 5000;

export function HomeFeaturedProducts({
  products,
  title,
  description,
  filters,

  isLoading = false,
  isDebouncing = false,

  onRemoveFilter,
  onClearFilters,
  onAddToCart,
}: HomeFeaturedProductsProps) {
  const listings = products.map(toProductListing);

  const hasFilters = filters.length > 0;

  const showCarousel = !hasFilters && !isDebouncing;

  const featuredListings = listings.slice(0, FEATURED_PRODUCTS_LIMIT);

  return (
    <section
      className="min-w-0 space-y-5"
      aria-busy={isLoading || isDebouncing}
    >
      {/* Section header */}
      <HomeSectionHeader
        title={title}
        description={description}
        actionLabel="Ver todos"
        actionHref={showCarousel ? "/dashboard/products" : undefined}
      />

      {/* Active filters */}
      <HomeActiveFilters
        filters={filters}
        onRemove={onRemoveFilter}
        onClear={onClearFilters}
      />

      {/* Search status */}
      {isDebouncing && (
        <div
          role="status"
          className="
            flex items-center gap-2
            text-sm text-muted-foreground
          "
        >
          <LoaderCircle
            className="
              size-4 animate-spin text-brand-text
              motion-reduce:animate-none
            "
          />
          Actualizando búsqueda...
        </div>
      )}

      {/* Featured products */}
      {showCarousel ? (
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
      ) : (
        /* Search and filter results */
        <ProductListingsGrid
          listings={listings}
          isLoading={isLoading}
          skeletonCount={6}
          onAddToCart={onAddToCart}
          emptyState={<HomeProductsEmpty onClearFilters={onClearFilters} />}
        />
      )}
    </section>
  );
}
