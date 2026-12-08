import "@/components/common/filters/filter-controls.css";
import { useId } from "react";

import {
  PackageSearch,
  Store,
  ArrowDownWideNarrow,
  ChevronDown,
} from "lucide-react";

import {
  getCatalogSortOptions,
  type CatalogSort,
  type CatalogMode,
} from "../types/catalogFilters.types";

interface CatalogResultsToolbarProps {
  mode?: CatalogMode;
  remote?: boolean;
  hasLocation?: boolean;

  total: number;
  pharmaciesCount?: number;

  sort: CatalogSort;
  onSortChange: (sort: CatalogSort) => void;

  isDebouncing?: boolean;
}

export function CatalogResultsToolbar({
  mode = "global",
  remote = false,
  hasLocation = false,

  total,
  pharmaciesCount,

  sort,
  onSortChange,

  isDebouncing = false,
}: CatalogResultsToolbarProps) {
  const sortId = useId();

  const isPharmacyCatalog = mode === "pharmacy";

  const sortOptions = getCatalogSortOptions(mode, remote, hasLocation);

  const selectedSort = sortOptions.some((option) => option.value === sort)
    ? sort
    : remote
      ? "name-asc"
      : "relevance";

  const resultsLabel = isPharmacyCatalog
    ? total === 1
      ? "producto"
      : "productos"
    : total === 1
      ? "publicación"
      : "publicaciones";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {/* Results count */}
      <div
        role="status"
        aria-live="polite"
        className="
          flex flex-wrap items-center
          gap-x-4 gap-y-2
          text-sm text-muted-foreground
        "
      >
        <span className="inline-flex items-center gap-2">
          <PackageSearch className="size-4" />

          <span>
            <strong className="font-semibold text-foreground">{total}</strong>{" "}
            {resultsLabel}
          </span>
        </span>

        {/* Pharmacies count */}
        {!isPharmacyCatalog && pharmaciesCount !== undefined && (
          <span className="inline-flex items-center gap-2">
            <Store className="size-4" />

            <span>
              <strong className="font-semibold text-foreground">
                {pharmaciesCount}
              </strong>{" "}
              {pharmaciesCount === 1 ? "farmacia" : "farmacias"}
            </span>
          </span>
        )}

        {isDebouncing && <span className="text-xs">Actualizando...</span>}
      </div>

      {/* Sort */}
      <div className="mf-filter-bar flex items-center gap-2 text-sm">
        <ArrowDownWideNarrow className="size-4 text-muted-foreground" />

        <label
          htmlFor={sortId}
          className="hidden text-muted-foreground sm:inline"
        >
          Ordenar por:
        </label>

        <div className="relative">
          <select
            id={sortId}
            value={selectedSort}
            onChange={(event) =>
              onSortChange(event.target.value as CatalogSort)
            }
            aria-label="Ordenar productos"
            className="
              h-10 cursor-pointer
              appearance-none rounded-xl
              border border-slate-200
              bg-white pr-9 pl-3
              text-sm font-medium

              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-brand/30

              dark:border-slate-700
              dark:bg-slate-900
            "
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <ChevronDown
            className="
              pointer-events-none absolute
              top-1/2 right-3 size-4
              -translate-y-1/2
              text-muted-foreground
            "
          />
        </div>
      </div>
    </div>
  );
}
