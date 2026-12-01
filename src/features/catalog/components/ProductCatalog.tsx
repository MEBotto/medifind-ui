import { useEffect, useRef, useState } from "react";

import { Info, X, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";

import { ProductListingsGrid } from "@/features/catalog/components/ProductListingsGrid";

import { CatalogSearchBar } from "@/features/catalog/components/CatalogSearchBar";
import { CatalogFiltersPanel } from "@/features/catalog/components/CatalogFiltersPanel";
import { CatalogActiveFilters } from "@/features/catalog/components/CatalogActiveFilters";
import { CatalogResultsToolbar } from "@/features/catalog/components/CatalogResultsToolbar";
import { CatalogPagination } from "@/features/catalog/components/CatalogPagination";
import { CatalogEmptyState } from "@/features/catalog/components/CatalogEmptyState";

import type {
  CatalogListing,
  CatalogRowsPerPage,
  CatalogMode,
} from "@/features/catalog/types/catalogFilters.types";

import { useAddDemoProductToCart } from "@/features/cart/useAddDemoProductToCart";

import { useCatalogFilters } from "@/features/catalog/hooks/useCatalogFilters";
import { useCatalogGridColumns } from "@/features/catalog/hooks/useCatalogGridColumns";

interface ProductCatalogProps {
  listings: readonly CatalogListing[];
  pharmacyName?: string;
  mode?: CatalogMode;
}

export function ProductCatalog({
  listings,
  pharmacyName,
  mode = pharmacyName ? "pharmacy" : "global",
}: ProductCatalogProps) {
  const isPharmacyCatalog = mode === "pharmacy";

  const { addDemoProductToCart } = useAddDemoProductToCart();

  const resultsRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const filtersDialogRef = useRef<HTMLDialogElement>(null);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [rowsPerPage, setRowsPerPage] = useState<CatalogRowsPerPage>(3);

  // Detect available grid columns.
  const columns = useCatalogGridColumns(gridRef);

  // Calculate the amount of publications.
  const pageSize = columns * rowsPerPage;

  const {
    filters,
    options,

    searchTerm,
    setSearchTerm,
    clearSearch,

    isDebouncing,

    activeFilters,
    activeFiltersCount,
    hasFilters,

    paginatedListings,

    total,
    pharmaciesCount,

    currentPage,
    totalPages,

    toggleFilter,
    setPriceRange,
    setAvailableOnly,
    setSort,
    setPage,

    removeFilter,
    clearFilters,
  } = useCatalogFilters(listings, pageSize, mode);

  // Lock background scrolling while mobile filters are open.
  useEffect(() => {
    if (!mobileFiltersOpen) return;

    const body = document.body;
    const html = document.documentElement;

    const previousBodyOverflow = body.style.overflow;
    const previousHtmlOverflow = html.style.overflow;

    const previousBodyOverscroll = body.style.overscrollBehavior;

    const previousHtmlOverscroll = html.style.overscrollBehavior;

    body.style.overflow = "hidden";
    html.style.overflow = "hidden";

    body.style.overscrollBehavior = "none";
    html.style.overscrollBehavior = "none";

    return () => {
      body.style.overflow = previousBodyOverflow;
      html.style.overflow = previousHtmlOverflow;

      body.style.overscrollBehavior = previousBodyOverscroll;

      html.style.overscrollBehavior = previousHtmlOverscroll;
    };
  }, [mobileFiltersOpen]);

  // Close mobile filters when switching to desktop.
  useEffect(() => {
    if (!mobileFiltersOpen) return;

    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    const handleBreakpointChange = () => {
      if (!mediaQuery.matches) return;

      filtersDialogRef.current?.close();
      setMobileFiltersOpen(false);
    };

    mediaQuery.addEventListener("change", handleBreakpointChange);

    handleBreakpointChange();

    return () => {
      mediaQuery.removeEventListener("change", handleBreakpointChange);
    };
  }, [mobileFiltersOpen]);

  const openMobileFilters = () => {
    const dialog = filtersDialogRef.current;

    if (!dialog || dialog.open) return;

    dialog.showModal();
    setMobileFiltersOpen(true);
  };

  const closeMobileFilters = () => {
    filtersDialogRef.current?.close();
    setMobileFiltersOpen(false);
  };

  const scrollToResults = () => {
    requestAnimationFrame(() => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      resultsRef.current?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  };

  const handlePageChange = (page: number) => {
    if (page === currentPage) return;

    setPage(page);
    scrollToResults();
  };

  const handleRowsPerPageChange = (rows: CatalogRowsPerPage) => {
    if (rows === rowsPerPage) return;

    setRowsPerPage(rows);
    setPage(1);

    scrollToResults();
  };

  const filtersPanelProps = {
    filters,
    options,
    hasFilters,

    onToggleFilter: toggleFilter,
    onPriceRangeChange: setPriceRange,
    onAvailableOnlyChange: setAvailableOnly,
    onClearFilters: clearFilters,
    showPharmacyFilter: !isPharmacyCatalog,
  };

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* Search */}
      <CatalogSearchBar
        mode={mode}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onClearSearch={clearSearch}
        onOpenFilters={openMobileFilters}
        activeFiltersCount={activeFiltersCount}
        isDebouncing={isDebouncing}
      />

      {/* Price information */}
      <div
        className="
          flex items-start gap-3
          rounded-xl border
          border-sky-200/70
          bg-sky-50 p-4

          dark:border-sky-900/60
          dark:bg-sky-950/30
        "
      >
        <Info
          className="
            mt-0.5 size-5 shrink-0
            text-brand-text
          "
        />

        <div className="space-y-1">
          <p
            className="
              text-sm font-semibold
              text-brand-text
            "
          >
            Precios sin cobertura médica
          </p>

          <p
            className="
              text-sm leading-relaxed
              text-slate-600
              dark:text-slate-300
            "
          >
            Los precios publicados corresponden al precio de venta al público
            sin descuentos de obra social o prepaga. El importe final puede
            variar según tu cobertura médica.
          </p>
        </div>
      </div>

      {/* Demo notice */}
      <p className="text-xs text-muted-foreground">
        Catálogo de demostración. Los productos, precios y disponibilidades son
        ilustrativos.
      </p>

      {/* Main catalog layout */}
      <div
        className="
          grid min-w-0 items-start gap-5

          lg:grid-cols-[230px_minmax(0,1fr)]
          xl:grid-cols-[250px_minmax(0,1fr)]
          2xl:grid-cols-[270px_minmax(0,1fr)]
        "
      >
        {/* Desktop filters */}
        <aside
          aria-label="Filtros del catálogo"
          className="
            hidden min-w-0

            lg:sticky lg:top-24
            lg:block
            lg:border-r
            lg:border-border/60
            lg:pr-3
          "
        >
          <CatalogFiltersPanel
            {...filtersPanelProps}
            className="
              max-h-[calc(100dvh-7rem)]
            "
          />
        </aside>

        {/* Results */}
        <section
          ref={resultsRef}
          aria-label={
            isPharmacyCatalog
              ? `Publicaciones de ${pharmacyName}`
              : "Publicaciones de todas las farmacias"
          }
          aria-busy={isDebouncing}
          className="
            min-w-0 scroll-mt-24
            space-y-5
          "
        >
          <CatalogResultsToolbar
            mode={mode}
            total={total}
            pharmaciesCount={pharmaciesCount}
            sort={filters.sort}
            onSortChange={setSort}
            isDebouncing={isDebouncing}
          />

          <CatalogActiveFilters
            filters={activeFilters}
            onRemove={removeFilter}
            onClear={clearFilters}
          />

          {/* Observed grid container */}
          <div ref={gridRef} className="w-full min-w-0">
            <ProductListingsGrid
              listings={paginatedListings}
              onAddToCart={addDemoProductToCart}
              showPharmacy={!isPharmacyCatalog}
              skeletonCount={pageSize}
              emptyState={
                <CatalogEmptyState
                  hasFilters={hasFilters}
                  onClearFilters={clearFilters}
                />
              }
            />
          </div>

          <CatalogPagination
            mode={mode}
            currentPage={currentPage}
            totalPages={totalPages}
            total={total}
            pageSize={pageSize}
            columns={columns}
            rowsPerPage={rowsPerPage}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleRowsPerPageChange}
          />
        </section>
      </div>

      {/* Mobile filters */}
      <dialog
        ref={filtersDialogRef}
        aria-labelledby="mobile-filters-title"
        onClose={() => setMobileFiltersOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeMobileFilters();
          }
        }}
        className="
          fixed inset-y-0 right-0 left-auto
          m-0 h-dvh max-h-none
          w-full max-w-sm

          overflow-hidden
          overscroll-none

          border-0 bg-background p-0
          text-foreground shadow-2xl

          backdrop:bg-slate-950/50
          backdrop:backdrop-blur-sm
        "
      >
        <div
          className="
            flex h-full min-h-0
            flex-col overflow-hidden
          "
        >
          {/* Mobile filters header */}
          <header
            className="
              flex shrink-0 items-center
              justify-between gap-3
              border-b border-border
              bg-background p-4
            "
          >
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="size-5 text-brand-text" />

              <h2 id="mobile-filters-title" className="text-lg font-semibold">
                Filtrar productos
              </h2>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={closeMobileFilters}
              aria-label="Cerrar filtros"
              className="
                size-10 cursor-pointer
                rounded-xl
              "
            >
              <X className="size-5" />
            </Button>
          </header>

          {/* Scrollable filters */}
          <div
            className="
              flex min-h-0 flex-1
              flex-col overflow-hidden
              overscroll-contain
              px-4
            "
          >
            {mobileFiltersOpen && (
              <CatalogFiltersPanel
                {...filtersPanelProps}
                showHeader={false}
                className="min-h-0 flex-1"
              />
            )}
          </div>

          {/* Fixed footer */}
          <footer
            className="
              shrink-0 space-y-2
              border-t border-border
              bg-background p-4
              pb-[max(1rem,env(safe-area-inset-bottom))]
            "
          >
            <Button
              type="button"
              onClick={closeMobileFilters}
              className="
                h-12 w-full cursor-pointer
                rounded-xl bg-brand
                text-brand-foreground
                hover:bg-brand-hover
              "
            >
              Ver {total}{" "}
              {isPharmacyCatalog
                ? total === 1
                  ? "producto"
                  : "productos"
                : total === 1
                  ? "publicación"
                  : "publicaciones"}
            </Button>

            {hasFilters && (
              <Button
                type="button"
                variant="ghost"
                onClick={clearFilters}
                className="
                  h-10 w-full cursor-pointer
                  rounded-xl
                  text-muted-foreground
                "
              >
                Limpiar todos los filtros
              </Button>
            )}
          </footer>
        </div>
      </dialog>
    </div>
  );
}
