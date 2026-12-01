import { useNavigate } from "react-router-dom";

import { HomeHero } from "@/features/home/components/HomeHero";
import { HomeCategories } from "@/features/home/components/HomeCategories";
import { HomeNearbyPharmacies } from "@/features/home/components/HomeNearbyPharmacies";
import { HomeFeaturedProducts } from "@/features/home/components/HomeFeaturedProducts";
import { HomeHowItWorks } from "@/features/home/components/HomeHowItWorks";

import {
  demoProducts,
  demoProductListings,
} from "@/features/catalog/demoProducts";

import {
  resetCatalogFilters,
  writeCatalogFilters,
} from "@/features/catalog/utils/catalogFilters";

import { catalogRoutes } from "@/features/catalog/utils/catalogRoutes";

import {
  demoCategories,
  demoPharmacies,
} from "@/features/home/data/homeDemoData";

import { normalizeText } from "@/lib/normalizeText";

import type { HomeCategory } from "@/features/home/types/home.types";
import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

const categoryMapping: Record<string, string[]> = {
  medicamentos: ["Medicamento", "Medicamentos"],
  "cuidado-personal": ["Cuidado personal"],
  vitaminas: ["Vitaminas"],
  dermocosmetica: ["Cosmético", "Dermocosmética"],
  "primeros-auxilios": ["Primeros auxilios"],
};

export default function DashboardPage() {
  const navigate = useNavigate();

  const handleViewProducts = () => {
    navigate(catalogRoutes.products);
  };

  const handleViewPharmacies = () => {
    navigate(catalogRoutes.pharmacies);
  };

  const handleCategorySelect = (category: HomeCategory) => {
    const categoryNames = (categoryMapping[category.id] ?? [category.name]).map(
      normalizeText,
    );

    const categoryIds = [
      ...new Set(
        demoProductListings.flatMap(({ product }) => {
          const reference = product.category;

          if (
            !reference ||
            !categoryNames.includes(normalizeText(reference.name))
          ) {
            return [];
          }

          return [reference.id];
        }),
      ),
    ];

    const params = writeCatalogFilters({
      ...resetCatalogFilters(),
      categoryIds,
    });

    navigate({
      pathname: catalogRoutes.products,
      search: params.toString(),
    });
  };

  const handlePharmacySelect = (pharmacy: PharmacyCardData) => {
    navigate(catalogRoutes.pharmacy(pharmacy.id));
  };

  return (
    <div className="mx-auto w-full max-w-450 space-y-8 pb-8">
      {/* Hero */}
      <HomeHero
        onViewProducts={handleViewProducts}
        onViewPharmacies={handleViewPharmacies}
      />

      {/* Categories */}
      <HomeCategories
        categories={demoCategories}
        onCategorySelect={handleCategorySelect}
        onViewAll={handleViewProducts}
      />

      {/* Nearby pharmacies */}
      <HomeNearbyPharmacies
        pharmacies={demoPharmacies}
        onPharmacySelect={handlePharmacySelect}
      />

      {/* Featured products */}
      <HomeFeaturedProducts products={demoProducts} />

      {/* How it works */}
      <HomeHowItWorks />
    </div>
  );
}
