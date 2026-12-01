import { useMemo, useState } from "react";

import { ArrowDownWideNarrow, Store, SearchX } from "lucide-react";

import { ProductPharmacyOfferCard } from "./ProductPharmacyOfferCard";

import { priceToCents } from "@/features/cart/priceToCents";

import type { CatalogProduct, ProductAvailability } from "../catalogApi";

type ComparisonSort = "price-asc" | "price-desc" | "distance" | "name";

interface ProductPharmacyComparisonProps {
  product: CatalogProduct;
  pharmacies: readonly ProductAvailability[];
  title?: string;
  description?: string;
  showFilters?: boolean;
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
}: ProductPharmacyComparisonProps) {
  const [sort, setSort] = useState<ComparisonSort>("price-asc");

  const [availableOnly, setAvailableOnly] = useState(false);

  const bestPrice = useMemo(() => {
    const prices = pharmacies
      .filter((item) => item.available)
      .map((item) => priceToCents(item.price))
      .filter((price): price is number => price !== null);

    return prices.length > 0 ? Math.min(...prices) : null;
  }, [pharmacies]);

  const filteredPharmacies = useMemo(() => {
    const result = pharmacies.filter(
      (item) => !availableOnly || item.available,
    );

    return result.sort((a, b) => {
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
  }, [pharmacies, sort, availableOnly]);

  return (
    <section className="min-w-0 space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold sm:text-2xl">{title}</h2>

        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      {showFilters && pharmacies.length > 0 && (
        <div
          className="
            flex flex-wrap items-center justify-between
            gap-4 rounded-xl border border-slate-200
            bg-white p-4

            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <label
            className="
              flex cursor-pointer items-center gap-3
              text-sm font-medium
            "
          >
            <input
              type="checkbox"
              role="switch"
              checked={availableOnly}
              onChange={(event) => setAvailableOnly(event.target.checked)}
              className="peer sr-only"
            />
            <span
              className="
                relative h-6 w-11 shrink-0 rounded-full
                bg-slate-300 transition-colors

                after:absolute after:top-0.5
                after:left-0.5 after:size-5
                after:rounded-full after:bg-white
                after:shadow-sm after:transition-transform

                peer-checked:bg-brand
                peer-checked:after:translate-x-5
                peer-focus-visible:ring-2
                peer-focus-visible:ring-brand/40

                dark:bg-slate-700
              "
            />
            Solo disponibles
          </label>

          <div className="flex items-center gap-2">
            <ArrowDownWideNarrow className="size-4 text-muted-foreground" />

            <select
              aria-label="Ordenar farmacias"
              value={sort}
              onChange={(event) =>
                setSort(event.target.value as ComparisonSort)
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

              <option value="distance">Más cercanas</option>

              <option value="name">Nombre (A-Z)</option>
            </select>
          </div>
        </div>
      )}

      <p
        className="
          flex items-center gap-2
          text-sm text-muted-foreground
        "
      >
        <Store className="size-4" />
        {filteredPharmacies.length}{" "}
        {filteredPharmacies.length === 1 ? "farmacia" : "farmacias"}
      </p>

      {filteredPharmacies.length > 0 ? (
        <div className="space-y-3">
          {filteredPharmacies.map((availability) => (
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
      ) : (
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

          <p className="text-sm text-muted-foreground">
            No hay publicaciones que coincidan con los filtros.
          </p>
        </div>
      )}
    </section>
  );
}
