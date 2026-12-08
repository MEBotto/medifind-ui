import "@/components/common/filters/filter-controls.css";
import { useState } from "react";
import { cn } from "@/lib/utils";

import {
  SlidersHorizontal,
  LayoutGrid,
  FlaskConical,
  Store,
  Wallet,
  PackageCheck,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { CatalogFilterGroup } from "./CatalogFilterGroup";

import { parseCatalogPrice } from "../utils/catalogFilters";

import type {
  CatalogFilters,
  CatalogFilterOptions,
  CatalogMultiFilterKey,
} from "../types/catalogFilters.types";

interface CatalogFiltersPanelProps {
  filters: CatalogFilters;
  options: CatalogFilterOptions;

  hasFilters: boolean;

  onToggleFilter: (key: CatalogMultiFilterKey, id: string) => void;

  onPriceRangeChange: (min: number | null, max: number | null) => void;

  onAvailableOnlyChange: (value: boolean) => void;

  onClearFilters: () => void;

  showPharmacyFilter?: boolean;
  showHeader?: boolean;

  className?: string;
}

interface CatalogPriceFilterProps {
  minPrice: number | null;
  maxPrice: number | null;

  onApply: (min: number | null, max: number | null) => void;
}

function CatalogPriceFilter({
  minPrice,
  maxPrice,
  onApply,
}: CatalogPriceFilterProps) {
  const [min, setMin] = useState(minPrice === null ? "" : String(minPrice));

  const [max, setMax] = useState(maxPrice === null ? "" : String(maxPrice));

  const parsedMin = parseCatalogPrice(min);
  const parsedMax = parseCatalogPrice(max);

  const invalidMin = min.trim() !== "" && parsedMin === null;

  const invalidMax = max.trim() !== "" && parsedMax === null;

  const invalidRange =
    parsedMin !== null && parsedMax !== null && parsedMin > parsedMax;

  const hasError = invalidMin || invalidMax || invalidRange;

  return (
    <section className="space-y-3">
      <h3
        className="
          flex items-center gap-2
          text-sm font-semibold
        "
      >
        <Wallet className="size-4 text-brand-text" />
        Precio
      </h3>

      <p className="text-xs text-muted-foreground">
        Precio de venta sin cobertura médica.
      </p>

      <form
        className="mf-filter-bar space-y-3"
        onSubmit={(event) => {
          event.preventDefault();

          if (hasError) return;

          onApply(parsedMin, parsedMax);
        }}
      >
        <div className="mf-filter-bar mf-filter-row grid grid-cols-2 gap-2">
          <label className="min-w-0 space-y-1.5">
            <span className="text-xs text-muted-foreground">Desde</span>

            <div className="relative">
              <span
                className="
                  pointer-events-none absolute
                  top-1/2 left-2.5
                  -translate-y-1/2
                  text-xs text-muted-foreground
                "
              >
                $
              </span>

              <Input
                type="number"
                min={0}
                step="0.01"
                value={min}
                onChange={(event) => setMin(event.target.value)}
                placeholder="Mín."
                aria-invalid={invalidMin || invalidRange}
                className="
                  h-10 rounded-lg pl-6
                  text-xs
                "
              />
            </div>
          </label>

          <label className="min-w-0 space-y-1.5">
            <span className="text-xs text-muted-foreground">Hasta</span>

            <div className="relative">
              <span
                className="
                  pointer-events-none absolute
                  top-1/2 left-2.5
                  -translate-y-1/2
                  text-xs text-muted-foreground
                "
              >
                $
              </span>

              <Input
                type="number"
                min={0}
                step="0.01"
                value={max}
                onChange={(event) => setMax(event.target.value)}
                placeholder="Máx."
                aria-invalid={invalidMax || invalidRange}
                className="
                  h-10 rounded-lg pl-6
                  text-xs
                "
              />
            </div>
          </label>
        </div>

        {hasError && (
          <p role="alert" className="text-xs text-destructive">
            {invalidRange
              ? "El mínimo no puede superar al máximo."
              : "Ingresá precios válidos."}
          </p>
        )}

        <Button
          type="submit"
          variant="outline"
          disabled={hasError}
          className="
            h-9 w-full cursor-pointer
            rounded-lg border-brand/30
            text-xs text-brand-text

            hover:bg-brand-soft
            hover:text-brand-text
          "
        >
          Aplicar precio
        </Button>
      </form>
    </section>
  );
}

export function CatalogFiltersPanel({
  filters,
  options,
  hasFilters,

  onToggleFilter,
  onPriceRangeChange,
  onAvailableOnlyChange,
  onClearFilters,

  showPharmacyFilter = true,
  showHeader = true,

  className,
}: CatalogFiltersPanelProps) {
  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      {/* Fixed header */}
      {showHeader && (
        <header
          className="
            flex shrink-0 items-center
            justify-between gap-3
            border-b border-border/70
            px-1 pb-4
          "
        >
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="size-5 text-brand-text" />

            <h2 className="text-base font-semibold">Filtros</h2>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="
                cursor-pointer text-xs
                font-medium text-brand-text
                hover:underline
              "
            >
              Limpiar
            </button>
          )}
        </header>
      )}

      {/* Scrollable content */}
      <div
        className="
          catalog-scrollbar
          min-h-0 flex-1
          space-y-5 overflow-y-auto
          overflow-x-hidden
          overscroll-contain
          py-5 pr-3 pl-1
        "
      >
        {/* Categories */}
        <CatalogFilterGroup
          title="Categorías"
          icon={LayoutGrid}
          options={options.categories}
          selectedIds={filters.categoryIds}
          onToggle={(id) => onToggleFilter("categoryIds", id)}
        />

        <div className="border-t border-border/60" />

        {/* Laboratories */}
        <CatalogFilterGroup
          title="Laboratorios"
          icon={FlaskConical}
          options={options.laboratories}
          selectedIds={filters.laboratoryIds}
          onToggle={(id) => onToggleFilter("laboratoryIds", id)}
          defaultOpen={filters.laboratoryIds.length > 0}
        />

        {/* Pharmacies */}
        {showPharmacyFilter && (
          <>
            <div className="border-t border-border/60" />

            <CatalogFilterGroup
              title="Farmacias"
              icon={Store}
              options={options.pharmacies}
              selectedIds={filters.pharmacyIds}
              onToggle={(id) => onToggleFilter("pharmacyIds", id)}
              defaultOpen={filters.pharmacyIds.length > 0}
            />
          </>
        )}

        <div className="border-t border-border/60" />

        {/* Price */}
        <CatalogPriceFilter
          key={`${filters.minPrice}-${filters.maxPrice}`}
          minPrice={filters.minPrice}
          maxPrice={filters.maxPrice}
          onApply={onPriceRangeChange}
        />

        <div className="border-t border-border/60" />

        {/* Availability */}
        <section className="space-y-4">
          <h3
            className="
              flex items-center gap-2
              text-sm font-semibold
            "
          >
            <PackageCheck className="size-4 text-brand-text" />
            Disponibilidad
          </h3>

          <label
            className="
              flex cursor-pointer
              items-center justify-between
              gap-3
            "
          >
            <span
              className="
                text-sm text-slate-600
                dark:text-slate-300
              "
            >
              Solo disponibles
            </span>

            <input
              type="checkbox"
              role="switch"
              checked={filters.availableOnly}
              onChange={(event) => onAvailableOnlyChange(event.target.checked)}
              className="peer sr-only"
            />

            <span
              aria-hidden="true"
              className="
                relative h-6 w-11 shrink-0
                rounded-full bg-slate-300

                after:absolute after:top-0.5
                after:left-0.5 after:size-5
                after:rounded-full
                after:bg-white
                after:shadow-sm
                after:transition-transform
                after:content-['']

                peer-checked:bg-brand
                peer-checked:after:translate-x-5

                peer-focus-visible:ring-2
                peer-focus-visible:ring-brand/50

                dark:bg-slate-700
                dark:peer-checked:bg-brand

                transition-colors
                motion-reduce:transition-none
                motion-reduce:after:transition-none
              "
            />
          </label>
        </section>
      </div>
    </div>
  );
}
