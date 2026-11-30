import { Store } from "lucide-react";

import { HomeSectionHeader } from "./HomeSectionHeader";

import { PharmacyCard } from "@/features/pharmacies/components/PharmacyCard";
import { PharmacyCardSkeleton } from "@/features/pharmacies/components/PharmacyCardSkeleton";

import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

interface HomeNearbyPharmaciesProps {
  pharmacies: PharmacyCardData[];
  onPharmacySelect: (pharmacy: PharmacyCardData) => void;
  isLoading?: boolean;
}

const gridClassName = `
  grid grid-cols-1 gap-4
  sm:grid-cols-2
  xl:grid-cols-4
`;

export function HomeNearbyPharmacies({
  pharmacies,
  onPharmacySelect,
  isLoading = false,
}: HomeNearbyPharmaciesProps) {
  const nearbyPharmacies = [...pharmacies]
    .sort((a, b) => {
      const distanceA = a.distanceKm ?? Infinity;
      const distanceB = b.distanceKm ?? Infinity;

      if (distanceA === distanceB) {
        return a.name.localeCompare(b.name, "es");
      }

      return distanceA < distanceB ? -1 : 1;
    })
    .slice(0, 4);

  return (
    <section className="space-y-5" aria-busy={isLoading}>
      <HomeSectionHeader
        title="Farmacias cerca de vos"
        description="Descubrí las farmacias de tu zona."
        actionLabel="Ver todas"
        actionHref="/dashboard/pharmacies"
      />

      {isLoading ? (
        <div className={gridClassName}>
          {Array.from({ length: 4 }, (_, index) => (
            <PharmacyCardSkeleton key={index} />
          ))}
        </div>
      ) : nearbyPharmacies.length > 0 ? (
        <div className={gridClassName}>
          {nearbyPharmacies.map((pharmacy) => (
            <PharmacyCard
              key={pharmacy.id}
              pharmacy={pharmacy}
              onClick={onPharmacySelect}
            />
          ))}
        </div>
      ) : (
        <div
          className="
            flex min-h-44 flex-col items-center
            justify-center gap-3 rounded-2xl
            border border-dashed border-slate-200
            bg-white p-6 text-center

            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <div
            className="
              flex size-14 items-center justify-center
              rounded-2xl bg-brand-soft text-brand-text
            "
          >
            <Store className="size-7" strokeWidth={1.5} aria-hidden="true" />
          </div>

          <h3 className="font-semibold">No encontramos farmacias cercanas</h3>

          <p className="text-sm text-muted-foreground">
            Probá seleccionando otra ubicación.
          </p>
        </div>
      )}
    </section>
  );
}
