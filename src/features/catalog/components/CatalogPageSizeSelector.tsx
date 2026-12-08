import "@/components/common/filters/filter-controls.css";
import { useId } from "react";

import { LayoutGrid, ChevronDown } from "lucide-react";

import {
  CATALOG_ROW_OPTIONS,
  type CatalogRowsPerPage,
} from "../types/catalogFilters.types";

interface CatalogPageSizeSelectorProps {
  columns: number;
  rowsPerPage: CatalogRowsPerPage;

  onRowsPerPageChange: (rows: CatalogRowsPerPage) => void;
}

export function CatalogPageSizeSelector({
  columns,
  rowsPerPage,
  onRowsPerPageChange,
}: CatalogPageSizeSelectorProps) {
  const selectId = useId();

  return (
    <div
      className="mf-filter-bar 
        flex shrink-0 items-center
        gap-2 text-sm
      "
    >
      <LayoutGrid
        className="
          size-4 text-muted-foreground
        "
      />

      <label htmlFor={selectId} className="text-muted-foreground">
        Mostrar:
      </label>

      <div className="relative">
        <select
          id={selectId}
          value={rowsPerPage}
          onChange={(event) => {
            const value = Number(event.target.value) as CatalogRowsPerPage;

            if (CATALOG_ROW_OPTIONS.includes(value)) {
              onRowsPerPageChange(value);
            }
          }}
          aria-label="Publicaciones por página"
          className="
            h-10 min-w-20 cursor-pointer
            appearance-none rounded-xl
            border border-slate-200
            bg-white pr-8 pl-3
            text-sm font-medium

            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-brand/30

            dark:border-slate-700
            dark:bg-slate-900
          "
        >
          {CATALOG_ROW_OPTIONS.map((rows) => (
            <option key={rows} value={rows}>
              {rows * columns}
            </option>
          ))}
        </select>

        <ChevronDown
          className="
            pointer-events-none absolute
            top-1/2 right-2.5 size-4
            -translate-y-1/2
            text-muted-foreground
          "
        />
      </div>

      <span
        className="
          hidden text-muted-foreground
          xl:inline
        "
      >
        por página
      </span>
    </div>
  );
}
