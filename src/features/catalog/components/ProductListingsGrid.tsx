import type { ReactNode } from "react";

import { ProductListingCard } from "./ProductListingCard";
import { ProductListingCardSkeleton } from "./ProductListingCardSkeleton";

import { cn } from "@/lib/utils";

import type { CatalogProduct, ProductAvailability } from "../catalogApi";

interface ProductListing {
  product: CatalogProduct;
  availability: ProductAvailability;
}

interface ProductListingsGridProps {
  listings: ProductListing[];

  onAddToCart: (
    product: CatalogProduct,
    availability: ProductAvailability,
  ) => void;

  isLoading?: boolean;
  skeletonCount?: number;
  showPharmacy?: boolean;
  addingListingId?: string | null;
  emptyState?: ReactNode;
  className?: string;
}

export function ProductListingsGrid({
  listings,
  onAddToCart,
  isLoading = false,
  skeletonCount = 4,
  showPharmacy = true,
  addingListingId = null,
  emptyState,
  className,
}: ProductListingsGridProps) {
  const gridClassName = cn(
    "grid grid-cols-1 items-stretch gap-4",

    // Container queries
    "@min-[480px]:grid-cols-2",
    "@min-[760px]:grid-cols-3",
    "@min-[1040px]:grid-cols-4",
    "@min-[1350px]:grid-cols-5",
    "@min-[1650px]:grid-cols-6",

    className,
  );

  if (!isLoading && listings.length === 0) {
    return (
      <>
        {emptyState ?? (
          <p className="py-8 text-center text-muted-foreground">
            No encontramos productos.
          </p>
        )}
      </>
    );
  }

  return (
    <div
      className="@container w-full min-w-0"
      aria-busy={isLoading}
      aria-label={isLoading ? "Cargando productos" : undefined}
    >
      <div className={gridClassName}>
        {isLoading
          ? Array.from({ length: skeletonCount }, (_, index) => (
              <ProductListingCardSkeleton
                key={index}
                showPharmacy={showPharmacy}
              />
            ))
          : listings.map(({ product, availability }) => (
              <ProductListingCard
                key={availability.listingId}
                product={product}
                availability={availability}
                onAddToCart={onAddToCart}
                showPharmacy={showPharmacy}
                isAddingToCart={addingListingId === availability.listingId}
              />
            ))}
      </div>
    </div>
  );
}
