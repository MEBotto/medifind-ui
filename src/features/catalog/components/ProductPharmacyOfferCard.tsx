import { Link } from "react-router-dom";

import { Store, MapPin, CircleCheck, CircleX, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { formatPrice, formatDistance } from "@/lib/formatters";

import { priceToCents } from "@/features/cart/priceToCents";

import { catalogRoutes } from "../utils/catalogRoutes";

import type { CatalogProduct, ProductAvailability } from "../catalogApi";

interface ProductPharmacyOfferCardProps {
  product: CatalogProduct;
  availability: ProductAvailability;
  isBestPrice?: boolean;
}

export function ProductPharmacyOfferCard({
  product,
  availability,
  isBestPrice = false,
}: ProductPharmacyOfferCardProps) {
  const { pharmacy } = availability;

  const distance = formatDistance(availability.distanceKm);

  const hasPrice = priceToCents(availability.price) !== null;

  const showBestPrice = isBestPrice && availability.available && hasPrice;

  return (
    <article
      className="
        group space-y-4 rounded-2xl
        border border-slate-200 bg-white p-4
        shadow-sm transition-all duration-200

        hover:border-sky-300 hover:shadow-md

        sm:p-5

        dark:border-slate-800
        dark:bg-slate-900
        dark:hover:border-sky-800
      "
    >
      <div
        className="
          flex flex-col gap-4
          sm:flex-row sm:items-center
          sm:justify-between
        "
      >
        <div className="flex min-w-0 items-start gap-3">
          <div
            className="
              flex size-12 shrink-0 items-center
              justify-center rounded-xl
              bg-brand-soft text-brand-text
            "
          >
            <Store className="size-6" />
          </div>

          <div className="min-w-0 space-y-1">
            <Link
              to={catalogRoutes.pharmacy(pharmacy.id)}
              className="
                font-semibold transition-colors
                hover:text-brand-text hover:underline
              "
            >
              {pharmacy.name}
            </Link>

            {pharmacy.address && (
              <p className="text-sm text-muted-foreground">
                {pharmacy.address}
              </p>
            )}

            {distance && (
              <p
                className="
                  flex items-center gap-1
                  text-xs font-medium text-brand-text
                "
              >
                <MapPin className="size-3.5" />
                {distance}
              </p>
            )}
          </div>
        </div>

        {/* Estimated price */}
        <div className="space-y-1 sm:text-right">
          {showBestPrice && (
            <Badge
              variant="outline"
              className="
                border-emerald-200 bg-emerald-50
                text-emerald-700

                dark:border-emerald-900
                dark:bg-emerald-950/60
                dark:text-emerald-400
              "
            >
              Menor precio informado
            </Badge>
          )}

          <p className="text-2xl font-bold tracking-tight">
            {hasPrice ? formatPrice(availability.price) : "A confirmar"}
          </p>

          <p className="text-xs text-muted-foreground">
            {hasPrice
              ? "Precio estimado sin cobertura"
              : "Precio a consultar en farmacia"}
          </p>
        </div>
      </div>

      {/* Availability and actions */}
      <div
        className="
          flex flex-wrap items-center justify-between
          gap-3 border-t border-slate-100 pt-4
          dark:border-slate-800
        "
      >
        <span
          className={
            availability.available
              ? "inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
              : "inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
          }
        >
          {availability.available ? (
            <CircleCheck className="size-4" />
          ) : (
            <CircleX className="size-4" />
          )}

          {availability.available ? "Disponible" : "Sin stock"}
        </span>

        <Button
          asChild
          className="
            h-9 gap-2 rounded-lg
            bg-brand text-brand-foreground
            hover:bg-brand-hover
          "
        >
          <Link to={catalogRoutes.pharmacyProduct(product.id, pharmacy.id)}>
            Ver producto
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </article>
  );
}
