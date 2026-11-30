import { useMemo } from "react";

import { HomeSectionHeader } from "./HomeSectionHeader";

import { PharmaciesCarousel } from "@/features/pharmacies/components/PharmaciesCarousel";

import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

interface HomeNearbyPharmaciesProps {
  pharmacies: PharmacyCardData[];

  onPharmacySelect: (pharmacy: PharmacyCardData) => void;

  isLoading?: boolean;
}

const NEARBY_PHARMACIES_LIMIT = 12;

export function HomeNearbyPharmacies({
  pharmacies,
  onPharmacySelect,
  isLoading = false,
}: HomeNearbyPharmaciesProps) {
  const nearbyPharmacies = useMemo(() => {
    return [...pharmacies]
      .sort((a, b) => {
        const distanceA = a.distanceKm ?? Infinity;

        const distanceB = b.distanceKm ?? Infinity;

        if (distanceA === distanceB) {
          return a.name.localeCompare(b.name, "es");
        }

        return distanceA - distanceB;
      })
      .slice(0, NEARBY_PHARMACIES_LIMIT);
  }, [pharmacies]);

  return (
    <section className="min-w-0 space-y-5" aria-busy={isLoading}>
      <HomeSectionHeader
        title="Farmacias cerca de vos"
        description="Descubrí las farmacias de tu zona."
        actionLabel="Ver todas"
        actionHref="/dashboard/pharmacies"
      />

      <PharmaciesCarousel
        pharmacies={nearbyPharmacies}
        onPharmacySelect={onPharmacySelect}
        isLoading={isLoading}
        skeletonCount={5}
        ariaLabel="Farmacias cerca de vos"
        showRating={false}
        loop
        autoplay={false}
        showControls
        showIndicators
        animateEntrance
      />
    </section>
  );
}
