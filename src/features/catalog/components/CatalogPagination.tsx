import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { CatalogPageSizeSelector } from "./CatalogPageSizeSelector";

import {
  CATALOG_ROW_OPTIONS,
  type CatalogRowsPerPage,
  type CatalogMode,
} from "../types/catalogFilters.types";

interface CatalogPaginationProps {
  mode?: CatalogMode;

  currentPage: number;
  totalPages: number;

  total: number;
  pageSize: number;

  columns: number;
  rowsPerPage: CatalogRowsPerPage;

  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rows: CatalogRowsPerPage) => void;
}

type PaginationItem = number | "start" | "end";

function getPaginationItems(
  currentPage: number,
  totalPages: number,
): PaginationItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "end", totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "start",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "start",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "end",
    totalPages,
  ];
}

export function CatalogPagination({
  mode = "global",

  currentPage,
  totalPages,
  total,
  pageSize,
  columns,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
}: CatalogPaginationProps) {
  const minimumPageSize = columns * Math.min(...CATALOG_ROW_OPTIONS);

  if (total === 0 || total <= minimumPageSize) {
    return null;
  }

  const firstResult = (currentPage - 1) * pageSize + 1;

  const lastResult = Math.min(currentPage * pageSize, total);

  const items = getPaginationItems(currentPage, totalPages);

  const resultsLabel =
    mode === "pharmacy"
      ? total === 1
        ? "producto"
        : "productos"
      : total === 1
        ? "publicación"
        : "publicaciones";

  const navigationButtonClassName = cn(
    "size-9 shrink-0 cursor-pointer",
    "rounded-xl shadow-sm",
    "transition-all duration-200",
    "hover:border-brand/30",
    "hover:bg-brand-soft",
    "hover:text-brand-text",
    "active:scale-95",
    "disabled:cursor-not-allowed",
    "motion-reduce:transition-none",
  );

  return (
    <div
      className="
        flex min-w-0 flex-col gap-4
        border-t border-border pt-5

        xl:flex-row xl:flex-wrap
        xl:items-center xl:justify-between
      "
    >
      {/* Results and page size */}
      <div
        className="
          flex min-w-0 flex-wrap items-center
          justify-between gap-x-4 gap-y-3
        "
      >
        <p className="text-sm text-muted-foreground">
          Mostrando{" "}
          <strong className="font-semibold text-foreground">
            {firstResult}-{lastResult}
          </strong>{" "}
          de {total}
          <span className="hidden sm:inline"> {resultsLabel}</span>
        </p>

        <CatalogPageSizeSelector
          columns={columns}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={onRowsPerPageChange}
        />
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Paginación del catálogo"
          className="
            @container w-full min-w-0
            xl:w-100 xl:shrink-0
          "
        >
          <div
            className="
              flex items-center justify-between gap-2

              @min-[400px]:justify-center
              @min-[400px]:gap-1.5
              xl:justify-end
            "
          >
            {/* Previous page */}
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              aria-label="Página anterior"
              className={navigationButtonClassName}
            >
              <ChevronLeft className="size-4" />
            </Button>

            {/* Compact pagination */}
            <div
              className="
                flex flex-1 items-center
                justify-center gap-1
                whitespace-nowrap text-sm

                @min-[400px]:hidden
              "
              aria-live="polite"
            >
              <span className="text-muted-foreground">Página</span>

              <span className="font-semibold text-foreground">
                {currentPage}
              </span>

              <span className="text-muted-foreground">de {totalPages}</span>
            </div>

            {/* Full numeric pagination */}
            <div
              className="
                hidden items-center gap-1.5
                @min-[400px]:flex
              "
            >
              {items.map((item) => {
                if (typeof item !== "number") {
                  return (
                    <span
                      key={item}
                      aria-hidden="true"
                      className="
                        flex size-8 shrink-0
                        items-center justify-center
                        text-sm text-muted-foreground
                      "
                    >
                      ...
                    </span>
                  );
                }

                const active = item === currentPage;

                return (
                  <Button
                    key={item}
                    type="button"
                    variant={active ? "default" : "outline"}
                    size="icon"
                    onClick={() => onPageChange(item)}
                    aria-label={`Página ${item}`}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      navigationButtonClassName,

                      active &&
                        "border-brand bg-brand text-brand-foreground hover:bg-brand-hover hover:text-brand-foreground",
                    )}
                  >
                    {item}
                  </Button>
                );
              })}
            </div>

            {/* Next page */}
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              aria-label="Página siguiente"
              className={navigationButtonClassName}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}
