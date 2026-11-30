import { useMemo, useState } from "react";

import { useDebounce } from "@/hooks/useDebounce";
import { normalizeText } from "@/lib/normalizeText";

import type { DemoProduct } from "@/features/catalog/demoProducts";
import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

import type {
  HomeCategory,
  HomeActiveFilter,
  HomeFilterType,
} from "../types/home.types";

import { filterHomeProducts } from "../utils/filterHomeProducts";

const SEARCH_DELAY = 400;
const MIN_SEARCH_LENGTH = 2;

export function useHomeFilters(products: DemoProduct[]) {
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedCategory, setSelectedCategory] = useState<HomeCategory | null>(
    null,
  );

  const [selectedPharmacy, setSelectedPharmacy] =
    useState<PharmacyCardData | null>(null);

  // Search debounce
  const debouncedSearchTerm = useDebounce(searchTerm, SEARCH_DELAY);

  const normalizedInput = normalizeText(searchTerm);

  const normalizedSearch =
    normalizedInput.length >= MIN_SEARCH_LENGTH
      ? normalizeText(debouncedSearchTerm)
      : "";

  const isSearching = normalizedSearch.length >= MIN_SEARCH_LENGTH;

  const isDebouncing =
    normalizedInput.length >= MIN_SEARCH_LENGTH &&
    normalizedInput !== normalizedSearch;

  // Active filters
  const activeFilters = useMemo<HomeActiveFilter[]>(() => {
    const filters: HomeActiveFilter[] = [];

    if (isSearching) {
      filters.push({
        id: "search",
        label: debouncedSearchTerm.trim(),
      });
    }

    if (selectedCategory) {
      filters.push({
        id: "category",
        label: selectedCategory.name,
      });
    }

    if (selectedPharmacy) {
      filters.push({
        id: "pharmacy",
        label: selectedPharmacy.name,
      });
    }

    return filters;
  }, [isSearching, debouncedSearchTerm, selectedCategory, selectedPharmacy]);

  const hasFilters = activeFilters.length > 0;

  // Filtered products
  const filteredProducts = useMemo(
    () =>
      filterHomeProducts(products, {
        searchTerm: normalizedSearch,
        category: selectedCategory,
        pharmacy: selectedPharmacy,
      }),
    [products, normalizedSearch, selectedCategory, selectedPharmacy],
  );

  // Category selection
  const selectCategory = (category: HomeCategory) => {
    setSelectedCategory((current) =>
      current?.id === category.id ? null : category,
    );
  };

  // Pharmacy selection
  const selectPharmacy = (pharmacy: PharmacyCardData) => {
    setSelectedPharmacy(pharmacy);
    setSelectedCategory(null);
    setSearchTerm("");
  };

  // Remove individual filter
  const removeFilter = (filter: HomeFilterType) => {
    switch (filter) {
      case "search":
        setSearchTerm("");
        break;

      case "category":
        setSelectedCategory(null);
        break;

      case "pharmacy":
        setSelectedPharmacy(null);
        break;
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory(null);
    setSelectedPharmacy(null);
  };

  // Section information
  const productsTitle = isSearching
    ? "Resultados de búsqueda"
    : selectedPharmacy
      ? `Productos de ${selectedPharmacy.name}`
      : selectedCategory
        ? selectedCategory.name
        : "Productos destacados";

  const productsDescription = hasFilters
    ? `${filteredProducts.length} ${
        filteredProducts.length === 1
          ? "producto encontrado"
          : "productos encontrados"
      }`
    : "Explorá los productos disponibles en MediFind.";

  return {
    // State
    searchTerm,
    debouncedSearchTerm,
    normalizedSearch,
    selectedCategory,
    selectedPharmacy,

    // Derived state
    isSearching,
    isDebouncing,
    hasFilters,
    activeFilters,
    filteredProducts,
    productsTitle,
    productsDescription,

    // Actions
    setSearchTerm,
    selectCategory,
    selectPharmacy,
    removeFilter,
    clearFilters,
  };
}
  