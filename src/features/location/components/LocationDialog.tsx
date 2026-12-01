import {
  AlertCircle,
  LocateFixed,
  LoaderCircle,
  MapPin,
  Search,
  SlidersHorizontal,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

import { useLocation } from "../hooks/useLocation";

import { LOCATION_RADIUS_OPTIONS } from "../location.types";

import { LocationIndicator } from "./LocationIndicator";

interface LocationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const benefits = [
  {
    icon: MapPin,
    label: "Farmacias más cercanas",
  },
  {
    icon: Search,
    label: "Resultados según tu ubicación",
  },
  {
    icon: SlidersHorizontal,
    label: "Personalizá tu radio de búsqueda",
  },
];

export function LocationDialog({ open, onOpenChange }: LocationDialogProps) {
  const {
    hasLocation,
    isLoading,
    radiusKm,
    error,
    requestCurrentLocation,
    disableLocation,
    changeRadius,
  } = useLocation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="
          max-h-[90dvh] overflow-y-auto
          rounded-3xl p-6
          sm:max-w-md sm:p-8
        "
      >
        <DialogHeader className="items-center gap-3">
          <div
            className="
              flex size-16 items-center justify-center
              rounded-2xl bg-sky-100
              text-[#1679ae]
              dark:bg-sky-500/10
              dark:text-sky-400
            "
          >
            <MapPin className="size-8" />
          </div>

          <DialogTitle className="text-center text-2xl">
            Tu ubicación
          </DialogTitle>

          <DialogDescription className="text-center">
            Encontrá medicamentos y farmacias cerca de vos utilizando tu
            ubicación actual.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {error && (
            <div
              role="alert"
              className="
                flex items-start gap-3 rounded-xl
                border border-red-200 bg-red-50 p-3
                text-sm text-red-700
                dark:border-red-900
                dark:bg-red-950/30
                dark:text-red-400
              "
            >
              <AlertCircle className="mt-0.5 size-5 shrink-0" />

              <p>{error}</p>
            </div>
          )}

          {hasLocation ? (
            <>
              <LocationIndicator />

              <div className="space-y-3">
                <p id="location-radius-label" className="text-sm font-semibold">
                  Radio de búsqueda
                </p>

                <div
                  role="group"
                  aria-labelledby="location-radius-label"
                  className="grid grid-cols-3 gap-2"
                >
                  {LOCATION_RADIUS_OPTIONS.map((radius) => (
                    <button
                      key={radius}
                      type="button"
                      disabled={isLoading}
                      aria-pressed={radiusKm === radius}
                      onClick={() => changeRadius(radius)}
                      className={cn(
                        `
                          rounded-xl border px-3 py-3
                          text-sm font-medium
                          transition-colors
                          disabled:opacity-50
                          focus-visible:outline-2
                          focus-visible:outline-sky-500
                        `,
                        radiusKm === radius
                          ? `
                            border-sky-500 bg-sky-50
                            text-sky-700
                            dark:bg-sky-500/10
                            dark:text-sky-400
                          `
                          : `
                            border-border
                            hover:bg-muted
                          `,
                      )}
                    >
                      {radius} km
                    </button>
                  ))}
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={isLoading}
                className="h-11 w-full rounded-xl"
                onClick={() => {
                  void requestCurrentLocation();
                }}
              >
                {isLoading ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <RefreshCw className="size-4" />
                )}
                Actualizar ubicación
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="
                  w-full rounded-xl
                  text-red-600 hover:text-red-700
                  dark:text-red-400
                "
                onClick={() => {
                  disableLocation();
                  onOpenChange(false);
                }}
              >
                Desactivar ubicación
              </Button>

              <Button
                type="button"
                className="
                  h-11 w-full rounded-xl
                  bg-[#1679ae] text-white
                  hover:bg-[#12658f]
                "
                onClick={() => onOpenChange(false)}
              >
                Listo
              </Button>
            </>
          ) : (
            <>
              <div
                className="
                  space-y-4 rounded-xl
                  border border-border
                  bg-muted/40 p-4
                "
              >
                {benefits.map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-3">
                    <Icon
                      className="
                        size-5 shrink-0
                        text-[#1679ae]
                        dark:text-sky-400
                      "
                    />

                    <span className="text-sm">{label}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <Button
                  type="button"
                  disabled={isLoading}
                  className="
                    h-12 w-full rounded-xl
                    bg-[#1679ae] font-semibold
                    text-white hover:bg-[#12658f]
                  "
                  onClick={() => {
                    void requestCurrentLocation();
                  }}
                >
                  {isLoading ? (
                    <>
                      <LoaderCircle className="size-5 animate-spin" />
                      Obteniendo ubicación...
                    </>
                  ) : (
                    <>
                      <LocateFixed className="size-5" />
                      Usar mi ubicación actual
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="
                    w-full rounded-xl
                    text-muted-foreground
                  "
                  onClick={() => {
                    if (isLoading) {
                      disableLocation();
                    }

                    onOpenChange(false);
                  }}
                >
                  Continuar sin ubicación
                </Button>
              </div>
            </>
          )}

          <div
            className="
              flex items-center justify-center
              gap-2 text-muted-foreground
            "
          >
            <ShieldCheck className="size-4 shrink-0" />

            <p className="text-center text-xs">
              Tu ubicación no se guarda en tu perfil.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
