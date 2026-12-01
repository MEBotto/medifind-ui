import { useEffect, useRef, useState } from "react";

import {
  Info,
  X,
  SlidersHorizontal,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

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
  CatalogFilterOptions,
} from "@/features/catalog/types/catalogFilters.types";

import { useAddToCart } from "@/features/cart/useAddToCart";
import { useAddDemoProductToCart } from "@/features/cart/useAddDemoProductToCart";

import { useCatalogFilters } from "@/features/catalog/hooks/useCatalogFilters";
import { usePublicCatalogFilters } from "@/features/catalog/hooks/usePublicCatalogFilters";
import { useCatalogGridColumns } from "@/features/catalog/hooks/useCatalogGridColumns";

import { LocationSearchBanner } from "@/features/location/components/LocationSearchBanner";

interface ProductCatalogProps {
  listings?: readonly CatalogListing[];

  pharmacyId?: string;
  pharmacyName?: string;

  mode?: CatalogMode;
  remote?: boolean;

  filterOptions?: CatalogFilterOptions;
}

const EMPTY_LISTINGS: readonly CatalogListing[] = [];

export function ProductCatalog({
  listings = EMPTY_LISTINGS,

  pharmacyId,
  pharmacyName,

  mode = pharmacyName ? "pharmacy" : "global",
  remote = false,

  filterOptions,
}: ProductCatalogProps) {
  const isPharmacyCatalog = mode === "pharmacy";

  const { addToCart } = useAddToCart();

  const { addDemoProductToCart } = useAddDemoProductToCart();

  const resultsRef = useRef<HTMLElement>(null);

  const gridRef = useRef<HTMLDivElement>(null);

  const filtersDialogRef = useRef<HTMLDialogElement>(null);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [rowsPerPage, setRowsPerPage] = useState<CatalogRowsPerPage>(3);

  // Detect available grid columns.
  const columns = useCatalogGridColumns(gridRef);

  // Calculate publications per page.
  const pageSize = columns * rowsPerPage;

  // Local catalog
  const localCatalog = useCatalogFilters(listings, pageSize, mode, !remote);

  // Remote catalog
  const remoteCatalog = usePublicCatalogFilters({
    pageSize,
    mode,
    pharmacyId,
    enabled: remote,
    filterOptions,
  });

  // Select catalog source
  const catalog = remote ? remoteCatalog : localCatalog;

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
  } = catalog;

  // Remote request state
  const isLoading = remote && remoteCatalog.isLoading;

  const isFetching = remote && remoteCatalog.isFetching;

  const isError = remote && remoteCatalog.isError;

  const isUpdating = isDebouncing || isFetching;

  // Add product to cart
  const handleAddToCart = (
    product: CatalogListing["product"],
    availability: CatalogListing["availability"],
    quantity = 1,
  ) => {
    if (remote) {
      return addToCart(product, availability, quantity);
    }

    return addDemoProductToCart(product, availability, quantity);
  };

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

  // Mobile filters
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

  // Scroll to catalog results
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

  // Pagination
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

  // Shared desktop and mobile filter props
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
        isDebouncing={isUpdating}
      />

      {remote && !isPharmacyCatalog && <LocationSearchBanner />}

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
      {!remote && (
        <p className="text-xs text-muted-foreground">
          Catálogo de demostración. Los productos, precios y disponibilidades
          son ilustrativos.
        </p>
      )}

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
              ? `Publicaciones de ${pharmacyName ?? "la farmacia"}`
              : "Publicaciones de todas las farmacias"
          }
          aria-busy={isUpdating || isLoading}
          className="
            min-w-0 scroll-mt-24
            space-y-5
          "
        >
          {/* Results toolbar */}
          <CatalogResultsToolbar
            mode={mode}
            remote={remote}
            hasLocation={remote && remoteCatalog.isLocationEnabled}
            total={total}
            pharmaciesCount={pharmaciesCount}
            sort={filters.sort}
            onSortChange={setSort}
            isDebouncing={isUpdating}
          />

          {/* Active filters */}
          <CatalogActiveFilters
            filters={activeFilters}
            onRemove={removeFilter}
            onClear={clearFilters}
          />

          {/* Observed grid container */}
          <div ref={gridRef} className="w-full min-w-0">
            {isError && !isFetching ? (
              <div
                role="alert"
                className="
                  flex min-h-64 flex-col
                  items-center justify-center
                  gap-4 rounded-xl border
                  border-dashed border-border
                  bg-card p-6 text-center
                "
              >
                <div
                  className="
                    flex size-12 items-center
                    justify-center rounded-full
                    bg-destructive/10
                    text-destructive
                  "
                >
                  <AlertCircle className="size-6" />
                </div>

                <div className="space-y-1">
                  <h3 className="font-semibold">
                    No pudimos cargar los productos
                  </h3>

                  <p
                    className="
                      max-w-sm text-sm
                      text-muted-foreground
                    "
                  >
                    Ocurrió un error al consultar el catálogo. Intentá
                    nuevamente en unos instantes.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    void remoteCatalog.refetch();
                  }}
                  className="
                    cursor-pointer
                    gap-2 rounded-xl
                  "
                >
                  <RefreshCw className="size-4" />
                  Reintentar
                </Button>
              </div>
            ) : (
              <ProductListingsGrid
                listings={paginatedListings}
                onAddToCart={handleAddToCart}
                showPharmacy={!isPharmacyCatalog}
                isLoading={isLoading || isFetching}
                skeletonCount={pageSize}
                emptyState={
                  <CatalogEmptyState
                    hasFilters={hasFilters}
                    hasLocation={remote && remoteCatalog.isLocationEnabled}
                    radiusKm={remoteCatalog.radiusKm}
                    onClearFilters={clearFilters}
                  />
                }
              />
            )}
          </div>

          {/* Pagination */}
          {!isError && !isLoading && !isFetching && (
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
          )}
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
              {isFetching ? (
                "Ver resultados"
              ) : (
                <>
                  Ver {total}{" "}
                  {isPharmacyCatalog
                    ? total === 1
                      ? "producto"
                      : "productos"
                    : total === 1
                      ? "publicación"
                      : "publicaciones"}
                </>
              )}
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
