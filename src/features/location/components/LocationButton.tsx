import { useState } from "react";

import { ChevronDown, LoaderCircle, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

import { useLocation } from "../hooks/useLocation";

import { LocationDialog } from "./LocationDialog";

interface LocationButtonProps {
  className?: string;
}

export function LocationButton({ className }: LocationButtonProps) {
  const [open, setOpen] = useState(false);

  const { hasLocation, isLoading, radiusKm } = useLocation();

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        aria-label={hasLocation ? "Configurar ubicación" : "Activar ubicación"}
        title={
          hasLocation ? `Ubicación activa · ${radiusKm} km` : "Mi ubicación"
        }
        onClick={() => setOpen(true)}
        className={cn(
          `
            h-10 gap-2 rounded-xl px-2.5
            text-muted-foreground
            hover:bg-sky-50 hover:text-sky-700
            dark:hover:bg-sky-500/10
            dark:hover:text-sky-400
            lg:px-3
          `,
          hasLocation && "text-[#1679ae] dark:text-sky-400",
          className,
        )}
      >
        <span className="relative">
          {isLoading ? (
            <LoaderCircle className="size-5 animate-spin" />
          ) : (
            <MapPin className="size-5" />
          )}

          {hasLocation && (
            <span
              className="
                absolute -right-0.5 -top-0.5
                size-2.5 rounded-full
                border-2 border-background
                bg-emerald-500
              "
            />
          )}
        </span>

        <span className="hidden text-left lg:block">
          <span className="block text-xs font-medium">
            {hasLocation ? "Mi ubicación" : "Activar ubicación"}
          </span>

          {hasLocation && (
            <span className="block text-[10px] text-muted-foreground">
              Radio de {radiusKm} km
            </span>
          )}
        </span>

        <ChevronDown className="hidden size-3.5 lg:block" />
      </Button>

      <LocationDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
