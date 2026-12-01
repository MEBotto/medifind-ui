import { SearchX, PackageSearch, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CatalogEmptyStateProps {
  hasFilters: boolean;
  hasLocation?: boolean;
  radiusKm?: number;
  onClearFilters: () => void;
}

export function CatalogEmptyState({
  hasFilters,
  hasLocation = false,
  radiusKm,
  onClearFilters,
}: CatalogEmptyStateProps) {
  const Icon = hasFilters || hasLocation ? SearchX : PackageSearch;

  return (
    <div className="flex min-h-80 flex-col items-center justify-center gap-5 rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
      <div className="flex size-20 items-center justify-center rounded-3xl bg-brand-soft text-brand-text">
        <Icon className="size-10" />
      </div>
      <div className="max-w-sm space-y-2">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {hasFilters || hasLocation
            ? "No encontramos productos"
            : "Todavía no hay publicaciones"}
        </h3>
        <p className="text-sm text-muted-foreground">
          {hasLocation
            ? `No encontramos productos que coincidan con tu búsqueda dentro de un radio de ${radiusKm ?? 5} km. Probá ampliando el radio o modificando los filtros.`
            : hasFilters
              ? "Probá con otra búsqueda o modificá los filtros para encontrar lo que necesitás."
              : "Las publicaciones aparecerán cuando las farmacias incorporen productos al catálogo."}
        </p>
      </div>
      {hasFilters && (
        <Button
          type="button"
          variant="outline"
          onClick={onClearFilters}
          className="h-11 cursor-pointer gap-2 rounded-xl"
        >
          <RotateCcw className="size-4" />
          Limpiar filtros
        </Button>
      )}
    </div>
  );
}
