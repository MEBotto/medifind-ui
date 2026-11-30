import { Store } from "lucide-react";

import { HorizontalCarousel } from "@/components/common/HorizontalCarousel";

import { PharmacyCard } from "./PharmacyCard";
import { PharmacyCardSkeleton } from "./PharmacyCardSkeleton";

import type { PharmacyCardData } from "../types/pharmacy.types";

interface PharmaciesCarouselProps {
  pharmacies: PharmacyCardData[];

  onPharmacySelect: (pharmacy: PharmacyCardData) => void;
  onToggleFavorite?: (id: string) => void;

  isLoading?: boolean;
  skeletonCount?: number;

  showRating?: boolean;

  loop?: boolean;
  autoplay?: boolean;
  autoplayDelay?: number;

  showControls?: boolean;
  showIndicators?: boolean;
  animateEntrance?: boolean;

  ariaLabel?: string;
  className?: string;
}

const pharmacySlideStyles = `
  basis-[85%]
  @min-[480px]:basis-1/2
  @min-[760px]:basis-1/3
  @min-[1040px]:basis-1/4
  @min-[1350px]:basis-1/5
  @min-[1650px]:basis-1/5
`;

export function PharmaciesCarousel({
  pharmacies,
  onPharmacySelect,
  onToggleFavorite,

  isLoading = false,
  skeletonCount = 5,

  showRating = false,

  loop = true,
  autoplay = false,
  autoplayDelay = 5000,

  showControls = true,
  showIndicators = true,
  animateEntrance = true,

  ariaLabel = "Farmacias cercanas",
  className,
}: PharmaciesCarouselProps) {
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
          ariaLabel="Cargando farmacias"
          loop={false}
          autoplay={false}
          showControls={false}
          showIndicators={false}
          animateEntrance={false}
          itemClassName={pharmacySlideStyles}
          className={className}
          renderItem={() => <PharmacyCardSkeleton />}
        />
      </div>
    );
  }

  if (pharmacies.length === 0) {
    return (
      <div
        className="
          flex min-h-48 flex-col
          items-center justify-center
          gap-3 rounded-2xl border
          border-dashed border-slate-200
          bg-white p-6 text-center

          dark:border-slate-800
          dark:bg-slate-900
        "
      >
        <div
          className="
            flex size-14 items-center
            justify-center rounded-2xl
            bg-brand-soft text-brand-text
          "
        >
          <Store className="size-7" />
        </div>

        <div className="space-y-1">
          <h3
            className="
              font-semibold text-slate-900
              dark:text-slate-100
            "
          >
            No encontramos farmacias cercanas
          </h3>

          <p className="text-sm text-muted-foreground">
            Probá seleccionando otra ubicación.
          </p>
        </div>
      </div>
    );
  }

  return (
    <HorizontalCarousel
      items={pharmacies}
      getKey={(pharmacy) => pharmacy.id}
      ariaLabel={ariaLabel}
      loop={loop}
      autoplay={autoplay}
      autoplayDelay={autoplayDelay}
      showControls={showControls}
      showIndicators={showIndicators}
      animateEntrance={animateEntrance}
      itemClassName={pharmacySlideStyles}
      className={className}
      renderItem={(pharmacy) => (
        <PharmacyCard
          pharmacy={pharmacy}
          onClick={onPharmacySelect}
          onToggleFavorite={onToggleFavorite}
          showRating={showRating}
        />
      )}
    />
  );
}
