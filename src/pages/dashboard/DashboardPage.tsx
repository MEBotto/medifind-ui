import { useMemo } from "react";
import { useNavigate } from "react-router-dom";

import { Skeleton } from "@/components/ui/skeleton";

import { HomeHero } from "@/features/home/components/HomeHero";
import { HomeCategories } from "@/features/home/components/HomeCategories";
import { HomeNearbyPharmacies } from "@/features/home/components/HomeNearbyPharmacies";
import { HomeFeaturedProducts } from "@/features/home/components/HomeFeaturedProducts";
import { HomeHowItWorks } from "@/features/home/components/HomeHowItWorks";
import { HomeSectionHeader } from "@/features/home/components/HomeSectionHeader";

import { ProductDetailError } from "@/features/catalog/components/ProductDetailError";

import {
  useGetCatalogFiltersQuery,
  useGetPublicListingsQuery,
} from "@/features/catalog/catalogApi";

import { useGetPublicPharmaciesQuery } from "@/features/pharmacies/publicPharmacyApi";

import { mapPublicPharmacy } from "@/features/pharmacies/utils/mapPublicPharmacy";

import { mapHomeCategory } from "@/features/home/utils/mapHomeCategory";

import {
  resetCatalogFilters,
  writeCatalogFilters,
} from "@/features/catalog/utils/catalogFilters";

import { catalogRoutes } from "@/features/catalog/utils/catalogRoutes";

import type { HomeCategory } from "@/features/home/types/home.types";

import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

const HOME_PRODUCTS_LIMIT = 12;

const HOME_PHARMACIES_LIMIT = 12;

const HOME_CATEGORIES_LIMIT = 5;

function HomeCategoriesSkeleton() {
  return (
    <section aria-busy="true" className="space-y-5">
      <HomeSectionHeader
        title="Explorá por categoría"
        description="Encontrá fácilmente los productos que necesitás."
      />

      <div
        className="
          grid grid-cols-2 gap-3
          sm:grid-cols-3 xl:grid-cols-6
          sm:gap-4
        "
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="
                flex flex-col items-center
                gap-3 rounded-2xl
                border border-border
                bg-card p-5
              "
          >
            <Skeleton className="size-14 rounded-2xl" />

            <Skeleton className="h-4 w-24 max-w-full" />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();

  // Catalog categories

  const {
    currentData: catalogFilters,

    isLoading: isLoadingCategories,
    isFetching: isFetchingCategories,
    isError: isCategoriesError,

    refetch: refetchCategories,
  } = useGetCatalogFiltersQuery(undefined, {
    refetchOnMountOrArgChange: 300,
  });

  // Public pharmacies

  const {
    currentData: pharmaciesResponse,

    isLoading: isLoadingPharmacies,
    isFetching: isFetchingPharmacies,
    isError: isPharmaciesError,

    refetch: refetchPharmacies,
  } = useGetPublicPharmaciesQuery(
    {
      page: 1,
      limit: HOME_PHARMACIES_LIMIT,
    },
    {
      refetchOnMountOrArgChange: true,

      pollingInterval: 60_000,

      skipPollingIfUnfocused: true,
    },
  );

  // Featured products

  const {
    currentData: productsResponse,

    isLoading: isLoadingProducts,
    isFetching: isFetchingProducts,
    isError: isProductsError,

    refetch: refetchProducts,
  } = useGetPublicListingsQuery(
    {
      available: true,

      orderBy: "updatedAt",
      order: "DESC",

      page: 1,
      limit: HOME_PRODUCTS_LIMIT,
    },
    {
      refetchOnMountOrArgChange: true,
    },
  );

  // Adapt categories

  const categories = useMemo(() => {
    return (catalogFilters?.categories ?? [])
      .filter((category) => category.count > 0)
      .slice(0, HOME_CATEGORIES_LIMIT)
      .map(mapHomeCategory);
  }, [catalogFilters]);

  // Adapt pharmacies

  const pharmacies = useMemo(() => {
    return (pharmaciesResponse?.data ?? []).map(mapPublicPharmacy);
  }, [pharmaciesResponse]);

  // Featured listings

  const products = productsResponse?.data ?? [];

  // Loading states

  const loadingCategories =
    !catalogFilters && (isLoadingCategories || isFetchingCategories);

  const loadingPharmacies =
    !pharmaciesResponse && (isLoadingPharmacies || isFetchingPharmacies);

  const loadingProducts =
    !productsResponse && (isLoadingProducts || isFetchingProducts);

  // Error states

  const categoriesError = isCategoriesError && !catalogFilters;

  const pharmaciesError = isPharmaciesError && !pharmaciesResponse;

  const productsError = isProductsError && !productsResponse;

  // Navigation

  const handleViewProducts = () => {
    navigate(catalogRoutes.products);
  };

  const handleViewPharmacies = () => {
    navigate(catalogRoutes.pharmacies);
  };

  const handleCategorySelect = (category: HomeCategory) => {
    const params = writeCatalogFilters({
      ...resetCatalogFilters(),

      categoryIds: [category.id],

      sort: "name-asc",

      page: 1,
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
    <div
      className="
        mx-auto w-full max-w-450
        space-y-8 pb-8
      "
    >
      {/* Hero */}
      <HomeHero
        onViewProducts={handleViewProducts}
        onViewPharmacies={handleViewPharmacies}
      />

      {/* Categories */}
      {loadingCategories ? (
        <HomeCategoriesSkeleton />
      ) : categoriesError ? (
        <section className="space-y-5">
          <HomeSectionHeader
            title="Explorá por categoría"
            description="Encontrá fácilmente los productos que necesitás."
          />

          <ProductDetailError
            title="No pudimos cargar las categorías"
            description="Intentá nuevamente para consultar las categorías disponibles."
            onRetry={() => void refetchCategories()}
            isRetrying={isFetchingCategories}
          />
        </section>
      ) : (
        <HomeCategories
          categories={categories}
          onCategorySelect={handleCategorySelect}
          onViewAll={handleViewProducts}
        />
      )}

      {/* Pharmacies */}
      <HomeNearbyPharmacies
        pharmacies={pharmacies}
        onPharmacySelect={handlePharmacySelect}
        isLoading={loadingPharmacies}
        isError={pharmaciesError}
        onRetry={() => void refetchPharmacies()}
      />

      {/* Featured products */}
      <HomeFeaturedProducts
        products={products}
        isLoading={loadingProducts}
        isError={productsError}
        onRetry={() => void refetchProducts()}
      />

      {/* How it works */}
      <HomeHowItWorks />
    </div>
  );
}
