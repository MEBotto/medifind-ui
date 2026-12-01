import { useMemo, useState } from "react";

import { ArrowDownWideNarrow, Store, SearchX } from "lucide-react";

import { ProductPharmacyOfferCard } from "./ProductPharmacyOfferCard";

import { priceToCents } from "@/features/cart/priceToCents";

import type { CatalogProduct, ProductAvailability } from "../catalogApi";

import type { ProductPharmacySort } from "../hooks/useProductPharmacies";

interface ProductPharmacyComparisonProps {
  product: CatalogProduct;

  pharmacies: readonly ProductAvailability[];

  title?: string;
  description?: string;

  showFilters?: boolean;

  hasLocation?: boolean;
  radiusKm?: number;

  sort?: ProductPharmacySort;
  onSortChange?: (sort: ProductPharmacySort) => void;

  isFetching?: boolean;
  hasMorePharmacies?: boolean;
}

function compareNumbers(
  a: number | null,
  b: number | null,
  descending = false,
): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;

  return descending ? b - a : a - b;
}

export function ProductPharmacyComparison({
  product,
  pharmacies,

  title = "Compará precios entre farmacias",

  description = "Elegí la farmacia que mejor se adapte a tus necesidades.",

  showFilters = true,

  hasLocation = false,
  radiusKm,

  sort: controlledSort,
  onSortChange,

  isFetching = false,
  hasMorePharmacies = false,
}: ProductPharmacyComparisonProps) {
  const [localSort, setLocalSort] = useState<ProductPharmacySort>("price-asc");

  const selectedSort = controlledSort ?? localSort;

  const sort =
    selectedSort === "distance" && !hasLocation ? "price-asc" : selectedSort;

  const isRemoteSort = onSortChange !== undefined;

  const handleSortChange = (value: ProductPharmacySort) => {
    if (onSortChange) {
      onSortChange(value);
      return;
    }

    setLocalSort(value);
  };

  // Best price

  const bestPrice = useMemo(() => {
    if (hasMorePharmacies && sort !== "price-asc") {
      return null;
    }

    const prices = pharmacies
      .filter((item) => item.available)
      .map((item) => priceToCents(item.price))
      .filter((price): price is number => price !== null);

    return prices.length > 0 ? Math.min(...prices) : null;
  }, [pharmacies, hasMorePharmacies, sort]);

  // Sort local results only when required

  const sortedPharmacies = useMemo(() => {
    if (isRemoteSort) {
      return pharmacies;
    }

    return [...pharmacies].sort((a, b) => {
      let comparison = 0;

      switch (sort) {
        case "price-asc":
          comparison = compareNumbers(
            priceToCents(a.price),
            priceToCents(b.price),
          );
          break;

        case "price-desc":
          comparison = compareNumbers(
            priceToCents(a.price),
            priceToCents(b.price),
            true,
          );
          break;

        case "distance":
          comparison = compareNumbers(a.distanceKm, b.distanceKm);
          break;

        case "name":
          comparison = a.pharmacy.name.localeCompare(b.pharmacy.name, "es");
          break;
      }

      return comparison || a.pharmacy.name.localeCompare(b.pharmacy.name, "es");
    });
  }, [pharmacies, sort, isRemoteSort]);

  return (
    <section aria-busy={isFetching} className="min-w-0 space-y-4">
      {/* Header */}
      <div className="space-y-1">
        <h2 className="text-xl font-semibold sm:text-2xl">{title}</h2>

        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      {/* Toolbar */}
      {showFilters && (
        <div
          className="
            flex flex-wrap items-center justify-between
            gap-4 rounded-xl border border-slate-200
            bg-white p-4

            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <div
            className="
              flex flex-wrap items-center gap-2
              text-sm text-muted-foreground
            "
          >
            <Store className="size-4" />

            <span>
              <strong className="font-semibold text-foreground">
                {sortedPharmacies.length}
              </strong>{" "}
              {sortedPharmacies.length === 1
                ? "farmacia disponible"
                : "farmacias disponibles"}
            </span>

            {hasLocation && <span>· Dentro de {radiusKm} km</span>}
          </div>

          <div className="flex items-center gap-2">
            <ArrowDownWideNarrow className="size-4 text-muted-foreground" />

            <select
              aria-label="Ordenar farmacias"
              value={sort}
              onChange={(event) =>
                handleSortChange(event.target.value as ProductPharmacySort)
              }
              className="
                h-10 cursor-pointer rounded-xl border
                border-slate-200 bg-slate-50 px-3
                text-sm outline-none

                focus:ring-2 focus:ring-brand/30

                dark:border-slate-700
                dark:bg-slate-800
              "
            >
              <option value="price-asc">Menor precio</option>

              <option value="price-desc">Mayor precio</option>

              {hasLocation && <option value="distance">Más cercanas</option>}

              <option value="name">Nombre (A-Z)</option>
            </select>
          </div>
        </div>
      )}

      {isFetching && (
        <p className="text-xs text-muted-foreground">
          Actualizando farmacias...
        </p>
      )}

      {/* Pharmacy offers */}
      {sortedPharmacies.length > 0 ? (
        <div className="space-y-3">
          {sortedPharmacies.map((availability) => (
            <ProductPharmacyOfferCard
              key={availability.listingId}
              product={product}
              availability={availability}
              isBestPrice={
                availability.available &&
                bestPrice !== null &&
                priceToCents(availability.price) === bestPrice
              }
            />
          ))}
        </div>
      ) : !isFetching ? (
        <div
          className="
            flex flex-col items-center gap-3
            rounded-2xl border border-dashed
            border-slate-200 bg-white
            px-6 py-12 text-center

            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <SearchX className="size-10 text-muted-foreground" />

          <h3 className="font-semibold">No encontramos farmacias</h3>

          <p className="max-w-sm text-sm text-muted-foreground">
            {hasLocation
              ? `No encontramos farmacias con este producto disponible dentro de un radio de ${radiusKm} km. Probá ampliando el radio de búsqueda.`
              : "Actualmente no encontramos farmacias con este producto disponible."}
          </p>
        </div>
      ) : null}
    </section>
  );
}
