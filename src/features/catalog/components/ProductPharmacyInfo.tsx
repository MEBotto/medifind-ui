import { Link } from "react-router-dom";

import { Store, MapPin, Clock, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

import { formatDistance } from "@/lib/formatters";

import { catalogRoutes } from "../utils/catalogRoutes";

import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

interface ProductPharmacyInfoProps {
  pharmacy: PharmacyCardData;
}

export function ProductPharmacyInfo({ pharmacy }: ProductPharmacyInfoProps) {
  const distance = formatDistance(pharmacy.distanceKm);

  return (
    <section
      className="
        flex flex-col gap-4
        rounded-2xl border border-slate-200
        bg-white p-5 shadow-sm

        sm:flex-row sm:items-center
        sm:justify-between

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <div className="flex min-w-0 items-start gap-4">
        <div
          className="
            flex size-14 shrink-0 items-center
            justify-center rounded-2xl
            bg-brand-soft text-brand-text
          "
        >
          <Store className="size-7" />
        </div>

        <div className="min-w-0 space-y-1.5">
          <p className="text-xs text-muted-foreground">Vendido por</p>

          <h2 className="text-lg font-semibold">{pharmacy.name}</h2>

          {pharmacy.address && (
            <p
              className="
                flex items-start gap-1.5
                text-sm text-muted-foreground
              "
            >
              <MapPin className="mt-0.5 size-4 shrink-0" />
              {pharmacy.address}
            </p>
          )}

          <div
            className="
              flex flex-wrap items-center
              gap-x-3 gap-y-1 text-xs
            "
          >
            {typeof pharmacy.isOpen === "boolean" && (
              <span
                className={
                  pharmacy.isOpen
                    ? "font-medium text-emerald-600 dark:text-emerald-400"
                    : "font-medium text-red-600 dark:text-red-400"
                }
              >
                {pharmacy.isOpen ? "Abierta" : "Cerrada"}
              </span>
            )}

            {pharmacy.hoursLabel && (
              <span
                className="
                  inline-flex items-center gap-1
                  text-muted-foreground
                "
              >
                <Clock className="size-3.5" />
                {pharmacy.hoursLabel}
              </span>
            )}

            {distance && (
              <span className="font-medium text-brand-text">
                {distance} de distancia
              </span>
            )}
          </div>
        </div>
      </div>

      <Button
        asChild
        variant="outline"
        className="
          h-10 shrink-0 gap-2 rounded-xl
          border-sky-200 text-brand-text
          hover:bg-brand-soft hover:text-brand-text
          dark:border-sky-900
        "
      >
        <Link to={catalogRoutes.pharmacy(pharmacy.id)}>
          Ver farmacia
          <ArrowRight className="size-4" />
        </Link>
      </Button>
    </section>
  );
}
