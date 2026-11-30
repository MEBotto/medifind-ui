import { X } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import type { CatalogActiveFilter } from "../types/catalogFilters.types";

interface CatalogActiveFiltersProps {
  filters: CatalogActiveFilter[];

  onRemove: (filter: CatalogActiveFilter) => void;
  onClear: () => void;
}

export function CatalogActiveFilters({
  filters,
  onRemove,
  onClear,
}: CatalogActiveFiltersProps) {
  if (filters.length === 0) {
    return null;
  }

  return (
    <div
      className="
        flex flex-wrap items-center
        gap-2
      "
      aria-label="Filtros activos"
    >
      {filters.map((filter) => (
        <Badge
          key={filter.key}
          variant="outline"
          className="
            max-w-full gap-1.5
            rounded-full border-transparent
            bg-brand-soft py-1.5 pr-1.5 pl-3
            text-brand-text
          "
        >
          <span className="max-w-48 truncate">{filter.label}</span>

          <button
            type="button"
            onClick={() => onRemove(filter)}
            aria-label={`Eliminar filtro ${filter.label}`}
            className="
              flex size-5 shrink-0
              cursor-pointer items-center
              justify-center rounded-full

              hover:bg-brand/15

              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-brand/50

              transition-colors
            "
          >
            <X className="size-3.5!" />
          </button>
        </Badge>
      ))}

      <button
        type="button"
        onClick={onClear}
        className="
          cursor-pointer px-1
          text-xs font-medium
          text-muted-foreground

          hover:text-brand-text
          hover:underline
        "
      >
        Limpiar todos
      </button>
    </div>
  );
}
