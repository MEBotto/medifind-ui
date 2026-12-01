import { useMemo } from "react";

import { HomeSectionHeader } from "./HomeSectionHeader";

import { PharmaciesCarousel } from "@/features/pharmacies/components/PharmaciesCarousel";

import { ProductDetailError } from "@/features/catalog/components/ProductDetailError";

import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

interface HomeNearbyPharmaciesProps {
  pharmacies: PharmacyCardData[];
  onPharmacySelect: (pharmacy: PharmacyCardData) => void;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

const NEARBY_PHARMACIES_LIMIT = 12;

export function HomeNearbyPharmacies({
  pharmacies,
  onPharmacySelect,
  isLoading = false,
  isError = false,
  onRetry,
}: HomeNearbyPharmaciesProps) {
  const hasDistances = pharmacies.some(
    (pharmacy) =>
      typeof pharmacy.distanceKm === "number" &&
      Number.isFinite(pharmacy.distanceKm),
  );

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

  const title = hasDistances
    ? "Farmacias cerca de vos"
    : "Encontrá tu farmacia";

  const description = hasDistances
    ? "Descubrí las farmacias de tu zona."
    : "Consultá las farmacias disponibles en MediFind.";

  return (
    <section className="min-w-0 space-y-5" aria-busy={isLoading}>
      <HomeSectionHeader
        title={title}
        description={description}
        actionLabel="Ver todas"
        actionHref="/dashboard/pharmacies"
      />

      {isError && onRetry ? (
        <ProductDetailError
          title="No pudimos cargar las farmacias"
          description="Intentá nuevamente para consultar las farmacias disponibles."
          onRetry={onRetry}
        />
      ) : (
        <PharmaciesCarousel
          pharmacies={nearbyPharmacies}
          onPharmacySelect={onPharmacySelect}
          isLoading={isLoading}
          skeletonCount={5}
          ariaLabel={title}
          showRating={false}
          loop
          autoplay={false}
          showControls
          showIndicators
          animateEntrance
        />
      )}
    </section>
  );
}
