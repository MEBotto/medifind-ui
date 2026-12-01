import { CheckCircle2, MapPinOff } from "lucide-react";

import { useLocation } from "../hooks/useLocation";

export function LocationIndicator() {
  const { hasLocation, radiusKm } = useLocation();

  return (
    <div
      className="
        flex items-center gap-3
        rounded-xl border border-border
        bg-muted/40 p-4
      "
    >
      {hasLocation ? (
        <CheckCircle2
          className="
            size-6 shrink-0
            text-emerald-600
            dark:text-emerald-400
          "
        />
      ) : (
        <MapPinOff className="size-6 shrink-0 text-muted-foreground" />
      )}

      <div className="min-w-0">
        <p className="text-sm font-semibold">
          {hasLocation ? "Ubicación activada" : "Ubicación desactivada"}
        </p>

        <p className="text-xs text-muted-foreground">
          {hasLocation
            ? `Radio de búsqueda: ${radiusKm} km`
            : "Mostrando resultados sin filtro de distancia"}
        </p>
      </div>
    </div>
  );
}
