import { useId } from "react";

import { ListFilter, SlidersHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";

import type { OrderStateCounts } from "../orderTypes";

import type { OrderStatusFilter } from "../filterOrders";

import { orderLabels, orderStates } from "../orderPresentation";

interface Props {
  status: OrderStatusFilter;

  stateCounts?: OrderStateCounts;

  onStatus: (value: OrderStatusFilter) => void;

  showHeader?: boolean;

  isFetching?: boolean;
}

export function OrdersFilters({
  status,
  stateCounts,
  onStatus,
  showHeader = true,
  isFetching = false,
}: Props) {
  const group = useId();

  const total = stateCounts
    ? Object.values(stateCounts).reduce((sum, count) => sum + count, 0)
    : undefined;

  const options: {
    value: OrderStatusFilter;
    label: string;
    count?: number;
  }[] = [
    {
      value: "all",
      label: "Todos los estados",
      count: total,
    },

    ...orderStates.map((value) => ({
      value,
      label: orderLabels[value],
      count: stateCounts?.[value],
    })),
  ];

  return (
    <div className="min-w-0">
      {/* Desktop header */}

      {showHeader && (
        <header
          className="
            flex items-center justify-between gap-3

            border-b border-border/70
            px-1 pb-4
          "
        >
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="size-5 text-brand-text" />

            <h2 className="text-base font-semibold">Filtros</h2>
          </div>

          {status !== "all" && (
            <button
              type="button"
              onClick={() => onStatus("all")}
              className="
                cursor-pointer text-xs
                font-medium text-brand-text
                hover:underline
              "
            >
              Limpiar
            </button>
          )}
        </header>
      )}

      {/* State filters */}

      <fieldset className="min-w-0 px-1 py-4">
        <legend className="sr-only">Estado del pedido</legend>

        <div
          className="
            mb-3 flex items-center gap-2
            text-sm font-semibold
          "
        >
          <ListFilter className="size-4 text-brand-text" />
          Estado del pedido
        </div>

        <div className="space-y-1">
          {options.map(({ value, label, count }) => {
            const selected = status === value;

            return (
              <label
                key={value}
                className={cn(
                  `
                    flex min-w-0 cursor-pointer
                    items-center gap-2.5

                    rounded-lg px-2 py-2

                    transition-colors
                    hover:bg-brand-soft
                  `,

                  selected && "bg-brand-soft",
                )}
              >
                <input
                  type="radio"
                  name={group}
                  value={value}
                  checked={selected}
                  onChange={() => onStatus(value)}
                  className="peer sr-only"
                />

                {/* Radio indicator */}

                <span
                  aria-hidden="true"
                  className="
                    flex size-4 shrink-0
                    items-center justify-center

                    rounded-full border
                    border-slate-300 bg-white

                    peer-checked:border-brand

                    peer-focus-visible:ring-2
                    peer-focus-visible:ring-brand/50

                    dark:border-slate-600
                    dark:bg-slate-800
                  "
                >
                  {selected && (
                    <span
                      className="
                        size-2 rounded-full
                        bg-brand
                      "
                    />
                  )}
                </span>

                {/* Label */}

                <span
                  className={cn(
                    "min-w-0 flex-1 text-sm",

                    selected
                      ? "font-medium text-brand-text"
                      : "text-slate-600 dark:text-slate-300",
                  )}
                >
                  {label}
                </span>

                {/* Counter */}

                {isFetching && count === undefined ? (
                  <span
                    aria-label="Cargando cantidad"
                    className="
                      h-3 w-5 animate-pulse
                      rounded bg-slate-200

                      dark:bg-slate-700
                    "
                  />
                ) : (
                  <span
                    className="
                      text-xs tabular-nums
                      text-muted-foreground
                    "
                  >
                    {count ?? "—"}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
