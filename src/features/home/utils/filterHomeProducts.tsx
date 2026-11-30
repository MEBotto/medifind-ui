import type { DemoProduct } from "@/features/catalog/demoProducts";
import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

import { normalizeText } from "@/lib/normalizeText";

import type { HomeCategory } from "../types/home.types";

interface FilterHomeProductsOptions {
  searchTerm: string;
  category: HomeCategory | null;
  pharmacy: PharmacyCardData | null;
}

const demoCategoryMapping: Record<string, string[]> = {
  medicamentos: ["Medicamento"],
  "cuidado-personal": ["Cuidado personal"],
  vitaminas: ["Vitaminas"],
  dermocosmetica: ["Cosmético"],
  "primeros-auxilios": ["Primeros auxilios"],
};

export function filterHomeProducts(
  products: DemoProduct[],
  { searchTerm, category, pharmacy }: FilterHomeProductsOptions,
): DemoProduct[] {
  const normalizedSearch = normalizeText(searchTerm);

  const isSearching = normalizedSearch.length >= 2;

  const pharmacyName = pharmacy
    ? normalizeText(pharmacy.name.replace(/^Farmacia\s+/i, ""))
    : null;

  return products.filter((product) => {
    const matchesSearch =
      !isSearching ||
      [
        product.id,
        product.name,
        product.description,
        product.laboratory,
        product.category,
        product.format,
        product.pharmacy,
        `${product.dosage} ${product.magnitude}`,
      ].some((value) => normalizeText(value).includes(normalizedSearch));

    const matchesCategory =
      !category ||
      (demoCategoryMapping[category.id] ?? []).includes(product.category);

    const matchesPharmacy =
      !pharmacyName ||
      normalizeText(product.pharmacy.replace(/^Farmacia\s+/i, "")) ===
        pharmacyName;

    return matchesSearch && matchesCategory && matchesPharmacy;
  });
}
