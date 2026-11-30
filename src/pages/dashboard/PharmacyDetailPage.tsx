import { Link, useParams } from "react-router-dom";

import { ArrowLeft, ChevronRight } from "lucide-react";

import { demoPharmacies } from "@/features/pharmacies/demoPharmacies";
import { demoProductListings } from "@/features/catalog/demoProducts";

import { PharmacyDetailHeader } from "@/features/pharmacies/components/PharmacyDetailHeader";
import { PharmacyNotFound } from "@/features/pharmacies/components/PharmacyNotFound";

import PharmacyProductsPage from "./PharmacyProductsPage";

export default function PharmacyDetailPage() {
  const { pharmacyId } = useParams<{
    pharmacyId: string;
  }>();

  const pharmacy = demoPharmacies.find((item) => item.id === pharmacyId);

  if (!pharmacy) {
    return <PharmacyNotFound />;
  }

  const productsCount = demoProductListings.filter(
    ({ availability }) => availability.pharmacy.id === pharmacy.id,
  ).length;

  return (
    <div
      className="
        mx-auto w-full max-w-450
        min-w-0 space-y-8 pb-8
      "
    >
      {/* Navigation */}
      <nav
        aria-label="Ruta de navegación"
        className="flex flex-wrap items-center gap-2 text-sm"
      >
        <Link
          to="/dashboard/pharmacies"
          className="
            group inline-flex items-center gap-2
            rounded-md font-medium
            text-brand-text transition-colors

            hover:underline

            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-brand/30
          "
        >
          <ArrowLeft
            className="
              size-4 transition-transform
              group-hover:-translate-x-0.5
              motion-reduce:transition-none
            "
          />
          Farmacias
        </Link>

        <ChevronRight
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />

        <span aria-current="page" className="text-muted-foreground">
          {pharmacy.name}
        </span>
      </nav>

      {/* Pharmacy information */}
      <PharmacyDetailHeader pharmacy={pharmacy} productsCount={productsCount} />

      {/* Pharmacy products */}
      <PharmacyProductsPage key={pharmacy.id} pharmacy={pharmacy} />
    </div>
  );
}
