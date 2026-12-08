import { ResetFiltersButton } from "@/components/common/filters/FilterControls";
import "@/components/common/filters/filter-controls.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  SearchX,
  Clock,
  LayoutGrid,
  Heart,
  X,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { PharmacyCard } from "@/features/pharmacies/components/PharmacyCard";

import { PharmacyCardSkeleton } from "@/features/pharmacies/components/PharmacyCardSkeleton";

import { FavoritePharmacies } from "@/features/favorites/components/FavoritePharmacies";

import { useFavoritePharmacies } from "@/features/favorites/hooks/useFavoritePharmacies";

import { usePublicPharmacies } from "@/features/pharmacies/hooks/usePublicPharmacies";

import { useLocation } from "@/features/location/hooks/useLocation";

import { LocationSearchBanner } from "@/features/location/components/LocationSearchBanner";

import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

import { useDebounce } from "@/hooks/useDebounce";
import { cn } from "@/lib/utils";

type PharmacyFilter = "all" | "open" | "favorites";

const PAGE_SIZE = 12;

const GRID_CLASS_NAME = `
  grid grid-cols-1 gap-4
  sm:grid-cols-2
  xl:grid-cols-3
  2xl:grid-cols-4
`;

const filterOptions = [
  {
    id: "all",
    label: "Todas",
    icon: LayoutGrid,
  },
  {
    id: "open",
    label: "Abiertas",
    icon: Clock,
  },
  {
    id: "favorites",
    label: "Favoritas",
    icon: Heart,
  },
] as const;

const PharmaciesPage = () => {
  const navigate = useNavigate();

  const { favoritesCount, isAuthenticated } = useFavoritePharmacies();

  // Search and filters

  const [searchTerm, setSearchTerm] = useState("");

  const [activeFilter, setActiveFilter] = useState<PharmacyFilter>("all");

  const { locationParams, hasLocation, radiusKm } = useLocation();

  const locationKey = locationParams
    ? `${locationParams.lat}:${locationParams.lng}:${locationParams.radiusKm}`
    : "global";

  const [pagination, setPagination] = useState({
    page: 1,
    locationKey,
  });

  const page = pagination.locationKey === locationKey ? pagination.page : 1;

  const setPage = (nextPage: number) => {
    setPagination({
      page: nextPage,
      locationKey,
    });
  };

  const isFavoritesView = activeFilter === "favorites";

  const debouncedSearchTerm = useDebounce(searchTerm.trim(), 400);

  const normalizedSearch =
    debouncedSearchTerm.length >= 2 ? debouncedSearchTerm : "";

  const isDebouncing = searchTerm.trim() !== debouncedSearchTerm;

  // Remote pharmacies

  const { response, pharmacies, isLoading, isFetching, isError, refetch } =
    usePublicPharmacies({
      filters: {
        search: normalizedSearch || undefined,

        openNow: activeFilter === "open" ? true : undefined,

        page,
        limit: PAGE_SIZE,
      },

      skip: isFavoritesView,
    });

  const total = response?.total ?? 0;

  const totalPages = Math.max(1, response?.totalPages ?? 1);

  const isUpdating = !isFavoritesView && (isDebouncing || isFetching);

  const showSkeleton = !response && (isLoading || isFetching);

  const hasFilters = searchTerm.trim().length > 0 || activeFilter !== "all";

  // Search handler

  const handleSearchChange = (value: string) => {
    setSearchTerm(value.slice(0, 100));
    setPage(1);
  };

  // Filter handler

  const handleFilterChange = (filter: PharmacyFilter) => {
    setActiveFilter(filter);
    setPage(1);
  };

  // Navigation

  const handlePharmacySelect = (pharmacy: PharmacyCardData) => {
    navigate(`/dashboard/pharmacies/${encodeURIComponent(pharmacy.id)}`);
  };

  // Clear filters

  const handleClearFilters = () => {
    setSearchTerm("");
    setActiveFilter("all");
    setPage(1);
  };

  // Pagination

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages) {
      return;
    }

    setPage(nextPage);
  };

  return (
    <div className="mx-auto w-full max-w-450 space-y-6 pb-8">
      {/* Header */}
      <header className="space-y-2">
        <h1
          className="
            text-2xl font-bold tracking-tight
            text-slate-900 sm:text-3xl
            dark:text-slate-100
          "
        >
          Farmacias
        </h1>

        <p className="text-sm text-muted-foreground sm:text-base">
          Encontrá farmacias y consultá sus productos y horarios de atención.
        </p>
      </header>

      {!isFavoritesView && <LocationSearchBanner />}

      {/* Search and filters */}
      <div
        className="mf-filter-bar 
          space-y-4 rounded-2xl
          border border-slate-200 bg-white
          p-4 shadow-sm sm:p-5

          dark:border-slate-800
          dark:bg-slate-900
        "
      >
        {/* Search input */}
        <div className="relative">
          <Search
            className="
              pointer-events-none absolute left-4
              top-1/2 size-5 -translate-y-1/2
              text-slate-400
            "
            aria-hidden="true"
          />

          <Input
            type="search"
            aria-label="Buscar farmacias"
            placeholder="Buscar por nombre o dirección..."
            value={searchTerm}
            maxLength={100}
            onChange={(event) => handleSearchChange(event.target.value)}
            className="
              h-12 rounded-xl border-slate-200
              bg-slate-50 pl-12 pr-12
              text-sm shadow-none

              focus-visible:border-brand
              focus-visible:ring-brand/20

              dark:border-slate-700
              dark:bg-slate-800/60

              [&::-webkit-search-cancel-button]:appearance-none
            "
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => handleSearchChange("")}
              aria-label="Limpiar búsqueda"
              className="
                absolute right-3 top-1/2
                flex size-7 -translate-y-1/2
                cursor-pointer items-center
                justify-center rounded-lg

                text-slate-400 transition-colors
                hover:bg-brand-soft
                hover:text-brand-text

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-brand/50
              "
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* Filter buttons */}
        <div className="mf-filter-bar mf-filter-row flex flex-wrap items-center gap-2">
          {filterOptions.map((filter) => {
            const Icon = filter.icon;

            const isActive = activeFilter === filter.id;

            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleFilterChange(filter.id)}
                className={cn(
                  `
                    flex h-10 cursor-pointer
                    items-center justify-center
                    gap-2 rounded-xl border px-4

                    text-sm font-medium
                    transition-all duration-200

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-brand/50
                  `,
                  isActive
                    ? `
                      border-brand/30 bg-brand-soft
                      text-brand-text
                    `
                    : `
                      border-slate-200 bg-white
                      text-slate-600

                      hover:border-brand/30
                      hover:bg-brand-soft
                      hover:text-brand-text

                      dark:border-slate-700
                      dark:bg-slate-900
                      dark:text-slate-300
                    `,
                )}
              >
                <Icon className="size-4" strokeWidth={1.8} aria-hidden="true" />

                {filter.label}

                {filter.id === "favorites" && isAuthenticated && (
                  <span
                    className="
                        rounded-full bg-brand-soft
                        px-1.5 py-0.5 text-xs
                        tabular-nums text-brand-text
                      "
                  >
                    {favoritesCount}
                  </span>
                )}
              </button>
            );
          })}

          {hasFilters && (
            <ResetFiltersButton
              type="button"
              onClick={handleClearFilters}
              className="
                cursor-pointer px-2 py-1
                text-xs font-medium
                text-muted-foreground

                hover:text-brand-text
                hover:underline
              "
            >
              Limpiar filtros
            </ResetFiltersButton>
          )}
        </div>
      </div>

      {isFavoritesView ? (
        <FavoritePharmacies
          searchTerm={searchTerm}
          showHeader
          onViewAll={handleClearFilters}
        />
      ) : (
        <>
          {/* Results */}
          <div
            className="
              flex flex-wrap items-center
              justify-between gap-3
            "
          >
            <div
              role="status"
              className="
                flex items-center gap-2
                text-sm text-muted-foreground
              "
            >
              {isUpdating ? (
                <>
                  <LoaderCircle
                    className="
                      size-4 animate-spin text-brand-text
                      motion-reduce:animate-none
                    "
                    aria-hidden="true"
                  />
                  Actualizando búsqueda...
                </>
              ) : isError && !response ? (
                "No pudimos consultar las farmacias"
              ) : (
                `${total} ${
                  total === 1 ? "farmacia encontrada" : "farmacias encontradas"
                }`
              )}
            </div>

            {response && (
              <span className="text-xs text-muted-foreground">
                {hasLocation
                  ? "Ordenadas por cercanía"
                  : "Ordenadas por nombre"}
              </span>
            )}
          </div>

          {/* Pharmacy grid */}
          <section aria-busy={isUpdating}>
            {showSkeleton ? (
              <div className={GRID_CLASS_NAME}>
                {Array.from({
                  length: PAGE_SIZE,
                }).map((_, index) => (
                  <PharmacyCardSkeleton key={index} />
                ))}
              </div>
            ) : isError && !response ? (
              <div
                role="alert"
                className="
                  flex min-h-64 flex-col
                  items-center justify-center gap-4
                  rounded-2xl border border-border
                  bg-card p-8 text-center
                "
              >
                <div
                  className="
                    flex size-16 items-center
                    justify-center rounded-2xl
                    bg-destructive/10
                    text-destructive
                  "
                >
                  <AlertCircle className="size-8" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-semibold">
                    No pudimos cargar las farmacias
                  </h3>

                  <p className="text-sm text-muted-foreground">
                    Ocurrió un error al consultar la información.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void refetch()}
                  disabled={isFetching}
                  className="cursor-pointer gap-2"
                >
                  <RefreshCw className="size-4" />
                  Reintentar
                </Button>
              </div>
            ) : pharmacies.length > 0 ? (
              <div className={GRID_CLASS_NAME}>
                {pharmacies.map((pharmacy) => (
                  <PharmacyCard
                    key={pharmacy.id}
                    pharmacy={pharmacy}
                    onClick={handlePharmacySelect}
                    showRating={false}
                  />
                ))}
              </div>
            ) : (
              <div
                className="
                  flex min-h-64 flex-col
                  items-center justify-center gap-4
                  rounded-2xl border border-dashed
                  border-slate-200 bg-white p-8
                  text-center

                  dark:border-slate-800
                  dark:bg-slate-900
                "
              >
                <div
                  className="
                    flex size-16 items-center
                    justify-center rounded-2xl
                    bg-brand-soft text-brand-text
                  "
                >
                  <SearchX
                    className="size-8"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-semibold">
                    No encontramos farmacias
                  </h3>

                  <p className="text-sm text-muted-foreground">
                    {hasLocation
                      ? `No encontramos farmacias que coincidan con tu búsqueda dentro de un radio de ${radiusKm} km. Probá ampliando el radio o modificando los filtros.`
                      : "Probá buscando otro nombre o modificando los filtros."}
                  </p>
                </div>

                {hasFilters && (
                  <ResetFiltersButton
                    type="button"
                    variant="outline"
                    onClick={handleClearFilters}
                    className="
                      cursor-pointer rounded-xl
                      border-sky-200 text-brand-text

                      hover:bg-brand-soft
                      hover:text-brand-text

                      dark:border-sky-900
                    "
                  >
                    Limpiar filtros
                  </ResetFiltersButton>
                )}
              </div>
            )}
          </section>

          {/* Pagination */}
          {response && totalPages > 1 && (
            <nav
              aria-label="Paginación de farmacias"
              className="
                flex flex-wrap items-center
                justify-between gap-4
                rounded-2xl border border-border
                bg-card p-4
              "
            >
              <p className="text-sm text-muted-foreground">
                Mostrando {(page - 1) * PAGE_SIZE + 1}
                {" - "}
                {Math.min(page * PAGE_SIZE, total)}
                {" de "}
                {total} farmacias
              </p>

              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Página anterior"
                  disabled={page <= 1 || isUpdating}
                  onClick={() => handlePageChange(page - 1)}
                  className="cursor-pointer rounded-xl"
                >
                  <ChevronLeft className="size-4" />
                </Button>

                <span className="text-sm tabular-nums">
                  {page} de {totalPages}
                </span>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Página siguiente"
                  disabled={page >= totalPages || isUpdating}
                  onClick={() => handlePageChange(page + 1)}
                  className="cursor-pointer rounded-xl"
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
};

export default PharmaciesPage;
