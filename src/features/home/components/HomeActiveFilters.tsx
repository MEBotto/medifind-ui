import { X } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import type { HomeActiveFilter, HomeFilterType } from "../types/home.types";

interface HomeActiveFiltersProps {
  filters: HomeActiveFilter[];
  onRemove: (filter: HomeFilterType) => void;
  onClear: () => void;
}

const filterLabels: Record<HomeFilterType, string> = {
  search: "búsqueda",
  category: "categoría",
  pharmacy: "farmacia",
};

export function HomeActiveFilters({
  filters,
  onRemove,
  onClear,
}: HomeActiveFiltersProps) {
  if (filters.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className="
          mr-1 text-xs font-medium
          text-slate-500 dark:text-slate-400
        "
      >
        Filtros activos:
      </span>

      {filters.map((filter) => (
        <Badge
          key={filter.id}
          variant="outline"
          className="
            gap-2 rounded-full px-3 py-1.5
            border-transparent
            bg-brand-soft text-brand-text
          "
        >
          <span className="max-w-48 truncate" title={filter.label}>
            {filter.label}
          </span>

          <button
            type="button"
            onClick={() => onRemove(filter.id)}
            aria-label={`Eliminar filtro de ${filterLabels[filter.id]}`}
            className="
              flex shrink-0 cursor-pointer
              items-center justify-center
              rounded-full p-0.5

              transition-colors
              hover:bg-brand/15

              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-brand/50
            "
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </Badge>
      ))}

      <button
        type="button"
        onClick={onClear}
        className="
          cursor-pointer px-2 py-1
          text-xs font-medium
          text-slate-500 transition-colors

          hover:text-brand-text
          hover:underline

          dark:text-slate-400
        "
      >
        Limpiar filtros
      </button>
    </div>
  );
}
