import { useState } from "react";

import { MapPin, LocateFixed, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useLocation } from "../hooks/useLocation";
import { LocationDialog } from "./LocationDialog";

interface LocationSearchBannerProps {
  className?: string;
  resourceLabel?: string;
}

export function LocationSearchBanner({
  className,
  resourceLabel = "Farmacias",
}: LocationSearchBannerProps) {
  const [open, setOpen] = useState(false);

  const { hasLocation, radiusKm } = useLocation();

  return (
    <>
      <div
        className={cn(
          `
            flex flex-wrap items-center
            justify-between gap-3
            rounded-xl border p-3 sm:p-4
          `,
          hasLocation
            ? `
              border-sky-200 bg-sky-50/60
              dark:border-sky-900/60
              dark:bg-sky-950/20
            `
            : "border-border bg-muted/30",
          className,
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={cn(
              `
                flex size-11 shrink-0
                items-center justify-center rounded-xl
              `,
              hasLocation
                ? "bg-brand-soft text-brand-text"
                : "bg-muted text-muted-foreground",
            )}
          >
            {hasLocation ? (
              <MapPin className="size-5" />
            ) : (
              <LocateFixed className="size-5" />
            )}
          </div>

          <div className="min-w-0 space-y-0.5">
            <p className="text-sm font-semibold">
              {hasLocation
                ? "Buscando cerca de vos"
                : `Encontrá ${resourceLabel.toLowerCase()} cerca de vos`}
            </p>

            <p className="text-xs text-muted-foreground">
              {hasLocation
                ? `${resourceLabel} dentro de un radio de ${radiusKm} km`
                : "Activá tu ubicación para mejorar los resultados."}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="
            ml-auto shrink-0 cursor-pointer
            rounded-lg text-brand-text
            hover:bg-brand-soft
            hover:text-brand-text
          "
          onClick={() => setOpen(true)}
        >
          {hasLocation ? "Modificar" : "Activar"}

          <ChevronRight className="size-4" />
        </Button>
      </div>

      <LocationDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
