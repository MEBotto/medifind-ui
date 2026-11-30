import { HorizontalCarousel } from "@/components/common/HorizontalCarousel";

import { ProductListingCard } from "./ProductListingCard";
import { ProductListingCardSkeleton } from "./ProductListingCardSkeleton";

import type { CatalogProduct, ProductAvailability } from "../catalogApi";

interface ProductListing {
  product: CatalogProduct;
  availability: ProductAvailability;
}

interface ProductListingsCarouselProps {
  listings: ProductListing[];

  onAddToCart: (
    product: CatalogProduct,
    availability: ProductAvailability,
  ) => void;

  isLoading?: boolean;
  skeletonCount?: number;

  showPharmacy?: boolean;
  addingListingId?: string | null;

  loop?: boolean;

  autoplay?: boolean;
  autoplayDelay?: number;

  showControls?: boolean;
  showIndicators?: boolean;
  animateEntrance?: boolean;

  ariaLabel?: string;
  className?: string;
}

export function ProductListingsCarousel({
  listings,
  onAddToCart,

  isLoading = false,
  skeletonCount = 6,

  showPharmacy = true,
  addingListingId = null,

  loop = true,

  autoplay = false,
  autoplayDelay = 5000,

  showControls = true,
  showIndicators = true,
  animateEntrance = true,

  ariaLabel = "Productos destacados",
  className,
}: ProductListingsCarouselProps) {
  if (isLoading) {
    const skeletons = Array.from(
      { length: skeletonCount },
      (_, index) => index,
    );

    return (
      <div aria-busy="true">
        <HorizontalCarousel
          items={skeletons}
          getKey={(index) => index}
          ariaLabel="Cargando productos"
          loop={false}
          autoplay={false}
          showControls={false}
          showIndicators={false}
          animateEntrance={false}
          className={className}
          renderItem={() => (
            <ProductListingCardSkeleton showPharmacy={showPharmacy} />
          )}
        />
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div
        className="
          rounded-2xl border border-dashed
          border-slate-200 py-8

          dark:border-slate-800
        "
      >
        <p
          className="
            text-center text-sm
            text-muted-foreground
          "
        >
          No encontramos productos.
        </p>
      </div>
    );
  }

  return (
    <HorizontalCarousel
      items={listings}
      getKey={({ availability }) => availability.listingId}
      ariaLabel={ariaLabel}
      loop={loop}
      autoplay={autoplay}
      autoplayDelay={autoplayDelay}
      showControls={showControls}
      showIndicators={showIndicators}
      animateEntrance={animateEntrance}
      className={className}
      renderItem={({ product, availability }) => (
        <ProductListingCard
          product={product}
          availability={availability}
          onAddToCart={onAddToCart}
          showPharmacy={showPharmacy}
          isAddingToCart={addingListingId === availability.listingId}
        />
      )}
    />
  );
}
