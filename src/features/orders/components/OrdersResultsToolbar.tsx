import "@/components/common/filters/filter-controls.css";
import { ArrowDownWideNarrow, PackageSearch, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { OrderSort, OrderStatusFilter } from "../filterOrders";
import { orderLabels } from "../orderPresentation";
import { OrdersSelect } from "./OrdersSelect";

interface Props {
  total?: number;
  historyTotal?: number;
  search: string;
  status: OrderStatusFilter;
  sort: OrderSort;
  fetching: boolean;
  additionalFilters?: {
    key: string;
    label: string;
    clear: () => void;
  }[];
  filterCount?: number;
  onSort: (value: OrderSort) => void;
  onRefresh: () => void;
  onClearSearch: () => void;
  onClearStatus: () => void;
  onReset: () => void;
}
const SORT_OPTIONS: readonly { value: OrderSort; label: string }[] = [
  { value: "newest", label: "Más recientes" },
  { value: "oldest", label: "Más antiguos" },
];

export function OrdersResultsToolbar({
  total,
  historyTotal,
  search,
  status,
  sort,
  fetching,
  additionalFilters = [],
  onSort,
  onRefresh,
  onClearSearch,
  onClearStatus,
  onReset,
}: Props) {
  const filtered = Boolean(
    search.trim() || status !== "all" || additionalFilters.length > 0,
  );
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground"
        >
          <span className="inline-flex items-center gap-2">
            <PackageSearch className="size-4" />
            <span>
              <strong className="font-semibold text-foreground">
                {total ?? "—"}
              </strong>{" "}
              {total === 1 ? "pedido" : "pedidos"}
              {filtered ? " encontrados" : " en total"}
            </span>
          </span>
          {filtered && historyTotal !== undefined && (
            <span className="text-xs">de {historyTotal} en tu historial</span>
          )}
          {fetching && <span className="text-xs">Actualizando...</span>}
        </div>
        <div className="mf-filter-bar flex flex-wrap items-center gap-2">
          <ArrowDownWideNarrow className="size-4 text-muted-foreground" />
          <OrdersSelect
            label="Ordenar por"
            value={sort}
            options={SORT_OPTIONS}
            onChange={onSort}
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Actualizar pedidos"
            title="Actualizar pedidos"
            disabled={fetching}
            onClick={onRefresh}
            className="size-10 cursor-pointer rounded-xl border-slate-200 bg-white hover:border-brand/30 hover:bg-brand-soft hover:text-brand-text disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-900"
          >
            <RefreshCw
              className={fetching ? "size-4 animate-spin" : "size-4"}
            />
          </Button>
        </div>
      </div>
      {filtered && (
        <div
          className="flex flex-wrap items-center gap-2"
          aria-label="Filtros activos"
        >
          {[
            ...(search.trim()
              ? [
                  {
                    label: search.trim(),
                    clear: onClearSearch,
                    key: "search",
                  },
                ]
              : []),

            ...(status !== "all"
              ? [
                  {
                    label: orderLabels[status],
                    clear: onClearStatus,
                    key: "status",
                  },
                ]
              : []),

            ...additionalFilters,
          ].map((item) => (
            <span
              key={item.key}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-brand-soft py-1.5 pr-1.5 pl-3 text-xs font-medium text-brand-text"
            >
              <span className="max-w-48 truncate">{item.label}</span>
              <button
                type="button"
                aria-label={`Eliminar filtro ${item.label}`}
                onClick={item.clear}
                className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-brand/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <X className="size-3.5" />
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={onReset}
            className="cursor-pointer px-1 text-xs font-medium text-muted-foreground hover:text-brand-text hover:underline"
          >
            Limpiar todos
          </button>
        </div>
      )}
    </div>
  );
}
