import { ProductCatalog } from "@/features/catalog/components/ProductCatalog";

import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

interface PharmacyProductsPageProps {
  pharmacy: PharmacyCardData;
}

export default function PharmacyProductsPage({
  pharmacy,
}: PharmacyProductsPageProps) {
  return (
    <section className="min-w-0 space-y-6">
      {/* Section header */}
      <header className="space-y-2">
        <h2
          className="
            text-2xl font-bold tracking-tight
            text-slate-900 sm:text-3xl
            dark:text-slate-100
          "
        >
          Productos de la farmacia
        </h2>

        <p className="text-sm text-muted-foreground sm:text-base">
          Explorá los productos publicados por {pharmacy.name}.
        </p>
      </header>

      {/* Pharmacy catalog */}
      <ProductCatalog
        key={pharmacy.id}
        mode="pharmacy"
        pharmacyId={pharmacy.id}
        pharmacyName={pharmacy.name}
        remote
      />
    </section>
  );
}
