import {
  Store,
  MapPin,
  Clock,
  Phone,
  Navigation,
  Package,
  CircleCheck,
  CircleX,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";
import { formatDistance } from "@/lib/formatters";

import { PharmacyFavoriteButton } from "./PharmacyFavoriteButton";

import { useFavoritePharmacies } from "@/features/favorites/hooks/useFavoritePharmacies";

import type { PharmacyCardData } from "../types/pharmacy.types";

interface PharmacyDetailHeaderProps {
  pharmacy: PharmacyCardData;
  productsCount: number;
}

interface PharmacyInformationProps {
  icon: LucideIcon;
  label: string;
  value: string;
}

function PharmacyInformation({
  icon: Icon,
  label,
  value,
}: PharmacyInformationProps) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
        <Icon className="size-5" strokeWidth={1.8} />
      </div>

      <div className="min-w-0 space-y-1">
        <p className="text-xs text-muted-foreground">{label}</p>

        <p className="wrap-break-word text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

export function PharmacyDetailHeader({
  pharmacy,
  productsCount,
}: PharmacyDetailHeaderProps) {
  const { isFavorite, isPending, isLoading, toggleFavorite } =
    useFavoritePharmacies();

  const favorite = isFavorite(pharmacy.id);

  const favoriteLoading = isLoading || isPending(pharmacy.id);

  const distance = formatDistance(pharmacy.distanceKm);

  const hasCoordinates =
    typeof pharmacy.lat === "number" &&
    typeof pharmacy.lng === "number" &&
    Number.isFinite(pharmacy.lat) &&
    Number.isFinite(pharmacy.lng);

  const destination = hasCoordinates
    ? `${pharmacy.lat},${pharmacy.lng}`
    : pharmacy.address
      ? `${pharmacy.name}, ${pharmacy.address}`
      : null;

  const directionsUrl = destination
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
    : null;

  const phone = pharmacy.phone?.trim();

  const phoneHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;

  return (
    <section
      className="
        overflow-hidden rounded-3xl
        border border-slate-200
        bg-white shadow-sm
        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      {/* Pharmacy hero */}
      <div
        className="
          relative isolate overflow-hidden
          border-b border-sky-200/60
          bg-linear-to-br
          from-sky-50 via-sky-100 to-cyan-100
          p-5 sm:p-8

          dark:border-sky-900/50
          dark:from-slate-900
          dark:via-sky-950/70
          dark:to-cyan-950/60
        "
      >
        {/* Decorative background */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -top-24 -right-16 -z-10
            size-64 rounded-full
            bg-sky-300/30 blur-3xl
            dark:bg-sky-700/20
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -bottom-24 left-1/3 -z-10
            size-56 rounded-full
            bg-cyan-300/30 blur-3xl
            dark:bg-cyan-700/20
          "
        />

        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          {/* Pharmacy icon */}
          <div
            className="
              flex size-20 shrink-0
              items-center justify-center
              rounded-2xl border border-white/80
              bg-white/90 text-brand-text
              shadow-sm backdrop-blur-md

              sm:size-28 sm:rounded-3xl

              dark:border-white/10
              dark:bg-white/10
            "
          >
            <Store className="size-10 sm:size-14" strokeWidth={1.5} />
          </div>

          {/* Main information */}
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="
                  rounded-full border-transparent
                  bg-brand-soft text-brand-text
                "
              >
                <Store className="size-3.5!" />
                Farmacia
              </Badge>

              {typeof pharmacy.isOpen === "boolean" && (
                <Badge
                  variant="outline"
                  className={cn(
                    "gap-1.5 rounded-full border-transparent",

                    pharmacy.isOpen
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                      : "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400",
                  )}
                >
                  {pharmacy.isOpen ? (
                    <CircleCheck className="size-3.5!" />
                  ) : (
                    <CircleX className="size-3.5!" />
                  )}

                  {pharmacy.isOpen ? "Abierta ahora" : "Cerrada"}
                </Badge>
              )}

              {pharmacy.onDuty && (
                <Badge
                  variant="outline"
                  className="
                    rounded-full border-transparent
                    bg-amber-100 text-amber-700

                    dark:bg-amber-950/60
                    dark:text-amber-400
                  "
                >
                  <Clock className="size-3.5!" />
                  De turno
                </Badge>
              )}
            </div>

            <h1
              className="
                text-2xl font-bold tracking-tight
                text-slate-900 sm:text-4xl
                dark:text-slate-100
              "
            >
              {pharmacy.name}
            </h1>

            <div className="flex items-start gap-2 text-sm text-slate-600 sm:text-base dark:text-slate-300">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-text" />

              <span>{pharmacy.address || "Dirección no informada"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Additional information */}
      <div className="space-y-6 p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <PharmacyInformation
            icon={Clock}
            label="Horarios de atención"
            value={pharmacy.hoursLabel || "Horarios no informados"}
          />

          <PharmacyInformation
            icon={MapPin}
            label="Distancia"
            value={distance || "No disponible"}
          />

          <PharmacyInformation
            icon={Phone}
            label="Teléfono"
            value={phone || "No informado"}
          />

          <PharmacyInformation
            icon={Package}
            label="Catálogo de productos"
            value={`${productsCount} ${
              productsCount === 1 ? "publicación" : "publicaciones"
            }`}
          />
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 border-t border-border/60 pt-5">
          {phoneHref && (
            <Button
              asChild
              variant="outline"
              className="
                h-11 flex-1 gap-2 rounded-xl
                border-brand/30 px-5
                text-brand-text
                hover:bg-brand-soft
                hover:text-brand-text
                sm:flex-none
              "
            >
              <a href={phoneHref}>
                <Phone className="size-4" />
                Contactar
              </a>
            </Button>
          )}

          {directionsUrl && (
            <Button
              asChild
              className="
                h-11 flex-1 gap-2 rounded-xl
                bg-brand px-5 text-brand-foreground
                hover:bg-brand-hover
                sm:flex-none
              "
            >
              <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
                <Navigation className="size-4" />
                Cómo llegar
              </a>
            </Button>
          )}

          <PharmacyFavoriteButton
            pharmacyName={pharmacy.name}
            isFavorite={favorite}
            isLoading={favoriteLoading}
            onClick={() => void toggleFavorite(pharmacy.id)}
            variant="button"
            className="flex-1 sm:flex-none"
          />
        </div>
      </div>
    </section>
  );
}
