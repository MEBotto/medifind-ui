import { useRef } from "react";
import { useOutletContext } from "react-router-dom";

import { HomeHero } from "@/features/home/components/HomeHero";
import { HomeCategories } from "@/features/home/components/HomeCategories";
import { HomeNearbyPharmacies } from "@/features/home/components/HomeNearbyPharmacies";
import { HomeFeaturedProducts } from "@/features/home/components/HomeFeaturedProducts";
import { HomeHowItWorks } from "@/features/home/components/HomeHowItWorks";

import { useHomeFilters } from "@/features/home/hooks/useHomeFilters";

import { demoProducts } from "@/features/catalog/demoProducts";

import {
  demoCategories,
  demoPharmacies,
} from "@/features/home/data/homeDemoData";

import type { HomeCategory } from "@/features/home/types/home.types";
import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

interface OutletContextType {
  handleAddToCart: () => void;
}

export default function DashboardPage() {
  const { handleAddToCart } = useOutletContext<OutletContextType>();

  const productsRef = useRef<HTMLElement>(null);

  const {
    searchTerm,
    selectedCategory,
    isDebouncing,
    hasFilters,
    activeFilters,
    filteredProducts,
    productsTitle,
    productsDescription,
    setSearchTerm,
    selectCategory,
    selectPharmacy,
    removeFilter,
    clearFilters,
  } = useHomeFilters(demoProducts);

  const isBrowsingHome = !hasFilters && !isDebouncing;

  // Scroll to products
  const scrollToProducts = () => {
    requestAnimationFrame(() => {
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      productsRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  };

  // Category selection
  const handleCategorySelect = (category: HomeCategory) => {
    selectCategory(category);
    scrollToProducts();
  };

  // Pharmacy selection
  const handlePharmacySelect = (pharmacy: PharmacyCardData) => {
    selectPharmacy(pharmacy);
    scrollToProducts();
  };

  // View all categories
  const handleViewAllCategories = () => {
    removeFilter("category");
    scrollToProducts();
  };

  return (
    <div
      className="
        mx-auto w-full max-w-450
        space-y-8 pb-8
      "
    >
      {/* Hero */}
      <HomeHero
        searchTerm={searchTerm}
        onSearchTermChange={setSearchTerm}
        onSearch={scrollToProducts}
      />

      {/* Categories */}
      <HomeCategories
        categories={demoCategories}
        selectedCategoryId={selectedCategory?.id}
        onCategorySelect={handleCategorySelect}
        onViewAll={handleViewAllCategories}
      />

      {/* Nearby pharmacies */}
      {isBrowsingHome && (
        <HomeNearbyPharmacies
          pharmacies={demoPharmacies}
          onPharmacySelect={handlePharmacySelect}
        />
      )}

      {/* Featured products */}
      <section ref={productsRef} className="scroll-mt-24">
        <HomeFeaturedProducts
          products={filteredProducts}
          title={productsTitle}
          description={productsDescription}
          filters={activeFilters}
          isDebouncing={isDebouncing}
          onRemoveFilter={removeFilter}
          onClearFilters={clearFilters}
          onAddToCart={handleAddToCart}
        />
      </section>

      {/* How it works */}
      {isBrowsingHome && <HomeHowItWorks />}
    </div>
  );
}
