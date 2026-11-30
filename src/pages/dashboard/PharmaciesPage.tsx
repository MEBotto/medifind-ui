import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  SearchX,
  Heart,
  Clock,
  LayoutGrid,
  X,
  ArrowDownWideNarrow,
  LoaderCircle,
  type LucideIcon,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { PharmacyCard } from "@/features/pharmacies/components/PharmacyCard";
import { demoPharmacies } from "@/features/pharmacies/demoPharmacies";

import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

import { useDebounce } from "@/hooks/useDebounce";
import { normalizeText } from "@/lib/normalizeText";
import { cn } from "@/lib/utils";

type PharmacyFilter = "all" | "open" | "favorites";

type PharmacySort = "distance" | "name" | "rating";

interface PharmacyFilterOption {
  id: PharmacyFilter;
  label: string;
  icon: LucideIcon;
}

const filterOptions: PharmacyFilterOption[] = [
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
];

const PharmaciesPage = () => {
  const navigate = useNavigate();

  // State
  const [searchTerm, setSearchTerm] = useState("");

  const [pharmacies, setPharmacies] = useState(demoPharmacies);

  const [activeFilter, setActiveFilter] = useState<PharmacyFilter>("all");

  const [sortBy, setSortBy] = useState<PharmacySort>("distance");

  // Search debounce
  const debouncedSearchTerm = useDebounce(searchTerm, 400);

  const normalizedInput = normalizeText(searchTerm);

  const normalizedSearch =
    normalizedInput.length >= 2 ? normalizeText(debouncedSearchTerm) : "";

  const isDebouncing =
    normalizedInput.length >= 2 && normalizedInput !== normalizedSearch;

  // Toggle favorite
  const toggleFavorite = (id: string) => {
    setPharmacies((previous) =>
      previous.map((pharmacy) =>
        pharmacy.id === id
          ? {
              ...pharmacy,
              isFavorite: !pharmacy.isFavorite,
            }
          : pharmacy,
      ),
    );
  };

  // Filter and sort pharmacies
  const filteredPharmacies = useMemo(() => {
    const filtered = pharmacies.filter((pharmacy) => {
      const matchesSearch =
        normalizedSearch.length < 2 ||
        [pharmacy.name, pharmacy.address ?? ""].some((value) =>
          normalizeText(value).includes(normalizedSearch),
        );

      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "open" && pharmacy.isOpen === true) ||
        (activeFilter === "favorites" && pharmacy.isFavorite === true);

      return matchesSearch && matchesFilter;
    });

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name, "es");

        case "rating":
          return (b.rating ?? -1) - (a.rating ?? -1);

        case "distance":
        default: {
          const distanceA = a.distanceKm ?? Infinity;
          const distanceB = b.distanceKm ?? Infinity;

          if (distanceA === distanceB) {
            return a.name.localeCompare(b.name, "es");
          }

          return distanceA < distanceB ? -1 : 1;
        }
      }
    });
  }, [pharmacies, normalizedSearch, activeFilter, sortBy]);

  // Navigation
  const handlePharmacySelect = (pharmacy: PharmacyCardData) => {
    navigate(`/dashboard/pharmacies/${encodeURIComponent(pharmacy.id)}`);
  };

  // Clear filters
  const handleClearFilters = () => {
    setSearchTerm("");
    setActiveFilter("all");
    setSortBy("distance");
  };

  const hasFilters =
    searchTerm.trim().length > 0 ||
    activeFilter !== "all" ||
    sortBy !== "distance";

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
          Encontrá farmacias cerca de tu ubicación.
        </p>
      </header>

      {/* Search and filters */}
      <div
        className="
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
            onChange={(event) => setSearchTerm(event.target.value)}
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
              onClick={() => setSearchTerm("")}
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
        <div className="flex flex-wrap items-center gap-2">
          {filterOptions.map((filter) => {
            const Icon = filter.icon;

            const isActive = activeFilter === filter.id;

            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(filter.id)}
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
              </button>
            );
          })}

          {hasFilters && (
            <button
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
            </button>
          )}
        </div>
      </div>

      {/* Results and sorting */}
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
          {isDebouncing ? (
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
          ) : (
            `${filteredPharmacies.length} ${
              filteredPharmacies.length === 1
                ? "farmacia encontrada"
                : "farmacias encontradas"
            }`
          )}
        </div>

        {/* Sorting */}
        <div
          className="
            flex items-center gap-2
            rounded-xl border border-slate-200
            bg-white px-3

            focus-within:ring-2
            focus-within:ring-brand/30

            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <ArrowDownWideNarrow
            className="size-4 text-muted-foreground"
            aria-hidden="true"
          />

          <select
            aria-label="Ordenar farmacias"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as PharmacySort)}
            className="
              h-10 cursor-pointer bg-transparent
              text-sm text-slate-600 outline-none

              dark:text-slate-300
              dark:[&>option]:bg-slate-900
            "
          >
            <option value="distance">Más cercanas</option>

            <option value="name">Nombre (A-Z)</option>

            <option value="rating">Mejor valoradas</option>
          </select>
        </div>
      </div>

      {/* Pharmacy grid */}
      <section aria-busy={isDebouncing}>
        {filteredPharmacies.length > 0 ? (
          <div
            className="
              grid grid-cols-1 gap-4
              sm:grid-cols-2
              xl:grid-cols-3
              2xl:grid-cols-4
            "
          >
            {filteredPharmacies.map((pharmacy) => (
              <PharmacyCard
                key={pharmacy.id}
                pharmacy={pharmacy}
                onClick={handlePharmacySelect}
                onToggleFavorite={toggleFavorite}
                showRating
              />
            ))}
          </div>
        ) : (
          /* Empty state */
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
              {activeFilter === "favorites" ? (
                <Heart
                  className="size-8"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              ) : (
                <SearchX
                  className="size-8"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-semibold">
                No encontramos farmacias
              </h3>

              <p className="text-sm text-muted-foreground">
                {activeFilter === "favorites"
                  ? "Agregá farmacias a tus favoritos o modificá la búsqueda."
                  : "Probá buscando otro nombre o modificando los filtros."}
              </p>
            </div>

            <Button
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
            </Button>
          </div>
        )}
      </section>
    </div>
  );
};

export default PharmaciesPage;
