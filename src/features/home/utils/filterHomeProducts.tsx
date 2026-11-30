import type { DemoProduct } from "@/features/catalog/demoProducts";
import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

import type { HomeCategory } from "../types/home.types";

import { normalizeText } from "@/lib/normalizeText";

interface FilterHomeProductsOptions {
  searchTerm: string;
  category: HomeCategory | null;
  pharmacy: PharmacyCardData | null;
}

const categoryMapping: Record<string, string> = {
  medicamentos: "CAT-001",
  "cuidado-personal": "CAT-002",
  vitaminas: "CAT-003",
  dermocosmetica: "CAT-004",
  "primeros-auxilios": "CAT-005",
};

export function filterHomeProducts(
  products: DemoProduct[],
  { searchTerm, category, pharmacy }: FilterHomeProductsOptions,
): DemoProduct[] {
  const normalizedSearch = normalizeText(searchTerm);

  const hasSearch = normalizedSearch.length >= 2;

  return products.filter((product) => {
    // Search
    const searchableText = normalizeText(
      [
        product.id,
        product.name,
        product.description,
        product.laboratory,
        product.category,
        product.format,
        product.presentation,
        product.pharmacy,
        `${product.dosage} ${product.magnitude}`,
      ].join(" "),
    );

    const matchesSearch =
      !hasSearch ||
      normalizedSearch
        .split(/\s+/)
        .every((term) => searchableText.includes(term));

    // Category
    const matchesCategory =
      !category || product.categoryId === categoryMapping[category.id];

    // Pharmacy
    const matchesPharmacy = !pharmacy || product.pharmacyId === pharmacy.id;

    return matchesSearch && matchesCategory && matchesPharmacy;
  });
}
