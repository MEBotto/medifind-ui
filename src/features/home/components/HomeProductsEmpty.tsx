import { SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";

interface HomeProductsEmptyProps {
  onClearFilters: () => void;
}

export function HomeProductsEmpty({ onClearFilters }: HomeProductsEmptyProps) {
  return (
    <div
      className="
        flex min-h-64 flex-col
        items-center justify-center
        gap-4 rounded-2xl border border-dashed
        border-slate-200 bg-white p-8
        text-center

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <div
        className="
          flex size-16 items-center
          justify-center rounded-2xl
          bg-brand-soft text-brand-text
        "
      >
        <SearchX className="size-8" strokeWidth={1.5} aria-hidden="true" />
      </div>

      <div className="space-y-1">
        <h3 className="text-lg font-semibold">No encontramos productos</h3>

        <p className="text-sm text-muted-foreground">
          Probá buscando otro medicamento o modificando los filtros
          seleccionados.
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onClearFilters}
        className="
          cursor-pointer rounded-xl
          border-sky-200 text-brand-text

          hover:bg-brand-soft
          hover:text-brand-text

          dark:border-sky-900
        "
      >
        Limpiar filtros
      </Button>
    </div>
  );
}
