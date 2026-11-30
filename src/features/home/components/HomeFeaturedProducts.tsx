import { LoaderCircle } from "lucide-react";

import { ProductCard } from "@/features/catalog/components/ProductCard";

import { ProductCardSkeleton } from "@/features/catalog/components/ProductCardSkeleton";

import type { DemoProduct } from "@/features/catalog/demoProducts";

import { HomeSectionHeader } from "./HomeSectionHeader";
import { HomeActiveFilters } from "./HomeActiveFilters";
import { HomeProductsEmpty } from "./HomeProductsEmpty";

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

const gridClassName = `
  grid grid-cols-1 gap-5
  min-[760px]:grid-cols-2
  lg:grid-cols-3
  min-[1400px]:grid-cols-4
`;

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
  return (
    <div className="space-y-5" aria-busy={isLoading || isDebouncing}>
      {/* Section header */}
      <HomeSectionHeader title={title} description={description} />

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
            text-xs text-brand-text
          "
        >
          <LoaderCircle
            className="
              size-3.5 animate-spin
              motion-reduce:animate-none
            "
          />
          Actualizando búsqueda...
        </div>
      )}

      {/* Products */}
      {isLoading ? (
        <div className={gridClassName}>
          {Array.from({ length: 4 }, (_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className={gridClassName}>
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              handleAddToCart={onAddToCart}
            />
          ))}
        </div>
      ) : (
        <HomeProductsEmpty onClearFilters={onClearFilters} />
      )}
    </div>
  );
}
