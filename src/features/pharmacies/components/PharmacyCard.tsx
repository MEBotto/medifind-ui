import { Store, MapPin, Clock, ArrowRight, Heart, Star } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import type { PharmacyCardData } from "../types/pharmacy.types";
import { formatDistance } from "../utils/formatDistance";

interface PharmacyCardProps {
  pharmacy: PharmacyCardData;
  onClick: (pharmacy: PharmacyCardData) => void;
  onToggleFavorite?: (id: string) => void;
  showRating?: boolean;
  className?: string;
}

export function PharmacyCard({
  pharmacy,
  onClick,
  onToggleFavorite,
  showRating = false,
  className,
}: PharmacyCardProps) {
  const distance = formatDistance(pharmacy.distanceKm);

  const hasOpeningStatus = typeof pharmacy.isOpen === "boolean";

  const hasRating =
    showRating &&
    typeof pharmacy.rating === "number" &&
    Number.isFinite(pharmacy.rating);

  const isFavorite = pharmacy.isFavorite ?? false;

  return (
    <Card
      className={cn(
        `
          group relative h-full min-w-0 gap-0
          overflow-hidden rounded-2xl
          border-slate-200 bg-white py-0
          shadow-sm

          transition-all duration-300
          hover:-translate-y-1
          hover:border-sky-300
          hover:shadow-md

          dark:border-slate-800
          dark:bg-slate-900
          dark:hover:border-sky-800

          motion-reduce:transform-none
          motion-reduce:transition-none
        `,
        className,
      )}
    >
      <CardContent className="flex h-full flex-col gap-4 p-4 sm:p-5">
        {/* Pharmacy information */}
        <div className="flex items-start gap-3">
          <div
            className="
              flex size-12 shrink-0
              items-center justify-center
              rounded-xl bg-brand-soft
              text-brand-text

              transition-transform duration-300
              group-hover:scale-105
              motion-reduce:transform-none
            "
          >
            <Store className="size-6" strokeWidth={1.8} aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <h3
              className="
                line-clamp-2 text-base font-semibold
                text-slate-900 transition-colors

                group-hover:text-brand-text
                dark:text-slate-100
              "
            >
              {pharmacy.name}
            </h3>

            {distance && (
              <div
                className="
                  flex items-center gap-1
                  text-xs font-medium text-brand-text
                "
              >
                <MapPin className="size-3.5" aria-hidden="true" />

                {distance}
              </div>
            )}
          </div>

          {/* Favorite */}
          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(pharmacy.id)}
              aria-pressed={isFavorite}
              aria-label={
                isFavorite
                  ? `Quitar ${pharmacy.name} de favoritos`
                  : `Agregar ${pharmacy.name} a favoritos`
              }
              className={cn(
                `
                  relative z-10 flex size-9 shrink-0
                  cursor-pointer items-center
                  justify-center rounded-xl

                  transition-all duration-200
                  active:scale-90

                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-brand/50
                `,
                isFavorite
                  ? `
                    bg-rose-50 text-rose-500
                    hover:bg-rose-100

                    dark:bg-rose-950/40
                    dark:hover:bg-rose-950/70
                  `
                  : `
                    text-slate-400
                    hover:bg-rose-50
                    hover:text-rose-500

                    dark:hover:bg-rose-950/40
                  `,
              )}
            >
              <Heart
                className={cn("size-5", isFavorite && "fill-current")}
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        {/* Pharmacy details */}
        <div className="flex flex-1 flex-col gap-3">
          <p
            className="
              line-clamp-2 text-sm
              text-slate-500 dark:text-slate-400
            "
          >
            {pharmacy.address || "Dirección no disponible"}
          </p>

          {/* Rating */}
          {hasRating && (
            <div
              className="
                flex items-center gap-1.5
                text-sm font-medium
                text-slate-700 dark:text-slate-200
              "
            >
              <Star
                className="
                  size-4 fill-amber-400
                  text-amber-400
                "
                aria-hidden="true"
              />

              {pharmacy.rating?.toLocaleString("es-AR", {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}

              <span className="text-xs text-muted-foreground">/ 5</span>
            </div>
          )}

          {/* Opening status */}
          {(hasOpeningStatus || pharmacy.hoursLabel) && (
            <div className="flex flex-wrap items-center gap-2">
              {hasOpeningStatus && (
                <Badge
                  variant="outline"
                  className={cn(
                    "gap-1.5 border-transparent px-2.5 py-1",
                    pharmacy.isOpen
                      ? `
                        bg-emerald-100 text-emerald-700
                        dark:bg-emerald-950/60
                        dark:text-emerald-400
                      `
                      : `
                        bg-red-100 text-red-700
                        dark:bg-red-950/60
                        dark:text-red-400
                      `,
                  )}
                >
                  <Clock className="size-3" aria-hidden="true" />

                  {pharmacy.isOpen ? "Abierta" : "Cerrada"}
                </Badge>
              )}

              {pharmacy.hoursLabel && (
                <span
                  className="
                    text-xs text-slate-500
                    dark:text-slate-400
                  "
                >
                  {pharmacy.hoursLabel}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action */}
        <div
          className="
            mt-auto border-t border-slate-100 pt-3
            dark:border-slate-800
          "
        >
          <button
            type="button"
            onClick={() => onClick(pharmacy)}
            aria-label={`Ver productos de ${pharmacy.name}`}
            className="
              flex w-full cursor-pointer items-center
              justify-between gap-2 rounded-md

              text-sm font-medium text-brand-text

              after:absolute after:inset-0
              after:rounded-2xl after:content-['']

              focus-visible:outline-none
              focus-visible:after:ring-2
              focus-visible:after:ring-brand
            "
          >
            Ver productos
            <ArrowRight
              className="
                size-4 transition-transform
                group-hover:translate-x-1
                motion-reduce:transform-none
              "
              aria-hidden="true"
            />
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
