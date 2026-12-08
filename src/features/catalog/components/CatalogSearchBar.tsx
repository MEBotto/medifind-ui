import "@/components/common/filters/filter-controls.css";
import { Search, X, LoaderCircle, SlidersHorizontal } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import type { CatalogMode } from "../types/catalogFilters.types";

interface CatalogSearchBarProps {
  mode?: CatalogMode;

  searchTerm: string;

  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  onOpenFilters: () => void;

  activeFiltersCount?: number;
  isDebouncing?: boolean;
}

export function CatalogSearchBar({
  mode = "global",

  searchTerm,
  onSearchChange,
  onClearSearch,
  onOpenFilters,

  activeFiltersCount = 0,
  isDebouncing = false,
}: CatalogSearchBarProps) {
  const isPharmacyCatalog = mode === "pharmacy";

  return (
    <div
      className="mf-filter-bar 
        flex items-center gap-3
        rounded-2xl border border-slate-200
        bg-white p-3 shadow-sm

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <div className="relative min-w-0 flex-1">
        <Search
          className="
            pointer-events-none absolute
            top-1/2 left-4 size-5
            -translate-y-1/2
            text-muted-foreground
          "
        />

        <Input
          type="search"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          aria-label={
            isPharmacyCatalog
              ? "Buscar productos en esta farmacia"
              : "Buscar productos"
          }
          placeholder={
            isPharmacyCatalog
              ? "Buscar productos en esta farmacia..."
              : "Buscar medicamentos, productos o laboratorios..."
          }
          className="
            h-12 rounded-xl
            border-slate-200 bg-slate-50
            pr-12 pl-12 text-sm

            focus-visible:border-brand
            focus-visible:ring-brand/20

            dark:border-slate-700
            dark:bg-slate-800

            [&::-webkit-search-cancel-button]:hidden
          "
        />

        <div
          className="
            absolute top-1/2 right-3
            flex -translate-y-1/2
            items-center
          "
        >
          {isDebouncing ? (
            <LoaderCircle
              className="
                size-4 animate-spin
                text-brand-text
                motion-reduce:animate-none
              "
            />
          ) : searchTerm ? (
            <button
              type="button"
              onClick={onClearSearch}
              aria-label="Limpiar búsqueda"
              className="
                flex size-7 cursor-pointer
                items-center justify-center
                rounded-full
                text-muted-foreground

                hover:bg-brand-soft
                hover:text-brand-text

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-brand/50

                transition-colors
              "
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onOpenFilters}
        className="
          relative h-12 shrink-0
          cursor-pointer gap-2 rounded-xl
          px-3 sm:px-4 lg:hidden
        "
      >
        <SlidersHorizontal className="size-4" />

        <span className="hidden sm:inline">Filtros</span>

        {activeFiltersCount > 0 && (
          <span
            className="
              flex min-w-5 items-center
              justify-center rounded-full
              bg-brand px-1.5 py-0.5
              text-xs text-brand-foreground
            "
          >
            {activeFiltersCount}
          </span>
        )}

        <span className="sr-only sm:hidden">Abrir filtros</span>
      </Button>
    </div>
  );
}
