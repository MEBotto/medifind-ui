import {
  Clock3,
  Package,
  ShoppingBag,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

import type { OrderStateCounts } from "@/features/orders/orderTypes";

import type { OrderStatusFilter } from "@/features/orders/filterOrders";

const entries = [
  {
    state: "pending",
    label: "Pendientes",
    icon: Clock3,
    color: `
      bg-amber-50 text-amber-700
      dark:bg-amber-950/40 dark:text-amber-300
    `,
  },
  {
    state: "preparing",
    label: "En preparación",
    icon: Package,
    color: `
      bg-sky-50 text-sky-700
      dark:bg-sky-950/40 dark:text-sky-300
    `,
  },
  {
    state: "ready",
    label: "Listos para retirar",
    icon: ShoppingBag,
    color: `
      bg-teal-50 text-teal-700
      dark:bg-teal-950/40 dark:text-teal-300
    `,
  },
  {
    state: "delivered",
    label: "Entregados",
    icon: CheckCircle2,
    color: `
      bg-emerald-50 text-emerald-700
      dark:bg-emerald-950/40 dark:text-emerald-300
    `,
  },
] as const;

interface Props {
  stateCounts?: OrderStateCounts;

  status: OrderStatusFilter;

  isFetching: boolean;

  isError?: boolean;

  onStatus: (value: OrderStatusFilter) => void;
}

export function PharmacyOrdersSummary({
  stateCounts,
  status,
  isFetching,
  isError = false,
  onStatus,
}: Props) {
  return (
    <section
      aria-label="Resumen de pedidos de la farmacia"
      aria-busy={isFetching}
      className="grid grid-cols-2 gap-3 xl:grid-cols-4"
    >
      {entries.map((entry) => {
        const Icon = entry.icon;

        const selected = status === entry.state;

        const count = stateCounts?.[entry.state];

        return (
          <button
            key={entry.state}
            type="button"
            aria-pressed={selected}
            onClick={() => onStatus(selected ? "all" : entry.state)}
            className={cn(
              `
                group relative flex min-w-0
                cursor-pointer flex-col gap-3

                rounded-2xl border
                bg-white p-4 text-left shadow-sm

                transition-all duration-200

                hover:border-brand/40
                hover:shadow-md

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-brand/50

                motion-reduce:transition-none

                dark:bg-slate-900
              `,

              selected
                ? `
                    border-brand/60
                    ring-1 ring-brand/20
                  `
                : `
                    border-slate-200
                    dark:border-slate-800
                  `,
            )}
          >
            {/* Card header */}

            <div className="flex items-center justify-between gap-2">
              <div
                className={cn(
                  `
                    flex size-11 shrink-0
                    items-center justify-center

                    rounded-xl
                  `,
                  entry.color,
                )}
              >
                <Icon className="size-5" />
              </div>

              <ArrowUpRight
                className="
                  size-4 text-muted-foreground

                  transition-colors
                  group-hover:text-brand-text
                "
              />
            </div>

            {/* Counter */}

            <div className="min-w-0 space-y-1">
              <p className="text-xs font-medium text-muted-foreground sm:text-sm">
                {entry.label}
              </p>

              {isFetching && count === undefined ? (
                <Skeleton className="h-8 w-12 rounded-lg" />
              ) : (
                <p className="text-2xl font-bold tabular-nums sm:text-3xl">
                  {isError ? "—" : (count ?? "—")}
                </p>
              )}
            </div>

            {/* Action */}

            <p
              className={cn(
                "text-xs font-medium",

                selected
                  ? "text-brand-text"
                  : "text-muted-foreground group-hover:text-brand-text",
              )}
            >
              {selected ? "Quitar filtro" : "Ver pedidos"}
            </p>
          </button>
        );
      })}
    </section>
  );
}
