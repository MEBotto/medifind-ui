import "@/components/common/filters/filter-controls.css";
import { Search, SlidersHorizontal, X, LoaderCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Props {
  search: string;
  isDebouncing?: boolean;
  onSearch: (value: string) => void;
  filtersOpen: boolean;
  hasStatus: boolean;
  filterCount?: number;
  onToggleFilters: () => void;
  placeholder?: string;
}

export function OrdersSearchBar({
  search,
  isDebouncing = false,
  onSearch,
  filtersOpen,
  hasStatus,
  filterCount = hasStatus ? 1 : 0,
  onToggleFilters,
  placeholder = "Buscar por número de pedido o farmacia...",
}: Props) {
  return (
    <div className="mf-filter-bar flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Buscar pedidos"
          maxLength={120}
          placeholder={placeholder}
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          className="h-12 rounded-xl border-slate-200 bg-slate-50 pr-12 pl-12 text-sm focus-visible:border-brand focus-visible:ring-brand/20 dark:border-slate-700 dark:bg-slate-800 [&::-webkit-search-cancel-button]:hidden"
        />
        {isDebouncing ? (
          <LoaderCircle
            aria-hidden="true"
            className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-brand-text motion-reduce:animate-none"
          />
        ) : search ? (
          <button
            type="button"
            aria-label="Limpiar búsqueda"
            onClick={() => onSearch("")}
            className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-brand-soft hover:text-brand-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>
      <Button
        type="button"
        variant="outline"
        aria-haspopup="dialog"
        aria-expanded={filtersOpen}
        aria-controls="order-mobile-filters"
        onClick={onToggleFilters}
        className="h-12 shrink-0 cursor-pointer gap-2 rounded-xl px-3 hover:border-brand/30 hover:bg-brand-soft hover:text-brand-text sm:px-4 lg:hidden"
      >
        <SlidersHorizontal className="size-4" />
        <span className="hidden sm:inline">Filtros</span>
        <span className="sr-only sm:hidden">Filtros</span>
        {filterCount > 0 && (
          <span
            className="
              flex size-5 items-center
              justify-center rounded-full

              bg-brand text-xs text-brand-foreground
            "
          >
            {filterCount}
          </span>
        )}
      </Button>
    </div>
  );
}
