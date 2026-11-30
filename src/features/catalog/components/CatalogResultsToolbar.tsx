import { useId } from "react";

import {
  PackageSearch,
  Store,
  ArrowDownWideNarrow,
  ChevronDown,
} from "lucide-react";

import {
  CATALOG_SORT_OPTIONS,
  type CatalogSort,
} from "../types/catalogFilters.types";

interface CatalogResultsToolbarProps {
  total: number;
  pharmaciesCount: number;

  sort: CatalogSort;
  onSortChange: (sort: CatalogSort) => void;

  isDebouncing?: boolean;
}

export function CatalogResultsToolbar({
  total,
  pharmaciesCount,

  sort,
  onSortChange,

  isDebouncing = false,
}: CatalogResultsToolbarProps) {
  const sortId = useId();

  return (
    <div
      className="
        flex flex-wrap items-center
        justify-between gap-3
      "
    >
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
            {total === 1 ? "publicación" : "publicaciones"}
          </span>
        </span>

        <span className="inline-flex items-center gap-2">
          <Store className="size-4" />

          <span>
            <strong className="font-semibold text-foreground">
              {pharmaciesCount}
            </strong>{" "}
            {pharmaciesCount === 1 ? "farmacia" : "farmacias"}
          </span>
        </span>

        {isDebouncing && <span className="text-xs">Actualizando...</span>}
      </div>

      <div
        className="
          flex items-center gap-2
          text-sm
        "
      >
        <ArrowDownWideNarrow className="size-4 text-muted-foreground" />

        <label
          htmlFor={sortId}
          className="
            hidden text-muted-foreground
            sm:inline
          "
        >
          Ordenar por:
        </label>

        <div className="relative">
          <select
            id={sortId}
            value={sort}
            onChange={(event) =>
              onSortChange(event.target.value as CatalogSort)
            }
            aria-label="Ordenar publicaciones"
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
            {CATALOG_SORT_OPTIONS.map((option) => (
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
