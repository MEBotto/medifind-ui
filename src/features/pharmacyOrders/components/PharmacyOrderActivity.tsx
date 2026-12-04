import {
  History,
  ClipboardList,
  Package,
  ShoppingBag,
  CheckCircle2,
  XCircle,
  UserRound,
  ChevronDown,
} from "lucide-react";

import { cn } from "@/lib/utils";

import { formatOrderDate } from "@/features/orders/orderPresentation";

import type { PharmacyOrderActivity as Activity } from "../types/pharmacyOrder.types";

function getEventPresentation(event: Activity) {
  if (event.kind === "registered") {
    return {
      label: "Pedido registrado",
      icon: ClipboardList,
      color: "bg-brand-soft text-brand-text",
    };
  }

  switch (event.state) {
    case "preparing":
      return {
        label: "Comenzó la preparación",
        icon: Package,
        color: `
          bg-sky-50 text-sky-700
          dark:bg-sky-950/40 dark:text-sky-300
        `,
      };

    case "ready":
      return {
        label: "Pedido listo para retirar",
        icon: ShoppingBag,
        color: `
          bg-teal-50 text-teal-700
          dark:bg-teal-950/40 dark:text-teal-300
        `,
      };

    case "delivered":
      return {
        label: "Entrega confirmada",
        icon: CheckCircle2,
        color: `
          bg-emerald-50 text-emerald-700
          dark:bg-emerald-950/40 dark:text-emerald-300
        `,
      };

    case "cancelled":
      return {
        label: "Pedido cancelado",
        icon: XCircle,
        color: `
          bg-red-50 text-red-700
          dark:bg-red-950/40 dark:text-red-300
        `,
      };

    default:
      return {
        label: "Estado actualizado",
        icon: History,
        color: "bg-brand-soft text-brand-text",
      };
  }
}

function getActorLabel(event: Activity) {
  switch (event.actor.kind) {
    case "staff":
      return event.actor.username
        ? `@${event.actor.username}`
        : "Personal de farmacia";

    case "customer":
      return "Cliente";

    default:
      return null;
  }
}

export function PharmacyOrderActivity({
  activity = [],
}: {
  activity?: Activity[];
}) {
  const events = [...activity].reverse();

  return (
    <details
      className="
        group overflow-hidden rounded-2xl
        border border-slate-200

        bg-white

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      {/* Section header */}

      <summary
        className="
          flex cursor-pointer list-none
          items-center gap-3 p-4

          transition-colors
          hover:bg-brand-soft/50

          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-inset
          focus-visible:ring-brand/30

          [&::-webkit-details-marker]:hidden
        "
      >
        <History className="size-5 shrink-0 text-brand-text" />

        <span className="min-w-0 flex-1 text-sm font-semibold">
          Historial de actividad
        </span>

        <span className="text-xs text-muted-foreground">
          {events.length} {events.length === 1 ? "evento" : "eventos"}
        </span>

        <ChevronDown
          className="
            size-4 shrink-0
            text-muted-foreground

            transition-transform
            group-open:rotate-180
          "
        />
      </summary>

      {/* Activity timeline */}

      <div className="border-t border-border/60 p-4">
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No hay actividad registrada.
          </p>
        ) : (
          <ol className="space-y-0">
            {events.map((event, index) => {
              const presentation = getEventPresentation(event);

              const Icon = presentation.icon;

              const actor = getActorLabel(event);

              return (
                <li
                  key={event.id}
                  className="
                    relative flex min-w-0
                    items-start gap-3
                  "
                >
                  {index !== events.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="
                        absolute bottom-0
                        left-5 top-10 w-px

                        bg-slate-200

                        dark:bg-slate-700
                      "
                    />
                  )}

                  <div
                    className={cn(
                      `
                        relative flex size-10
                        shrink-0 items-center
                        justify-center rounded-xl
                      `,
                      presentation.color,
                    )}
                  >
                    <Icon className="size-5" />
                  </div>

                  <div
                    className={cn(
                      "min-w-0 flex-1 space-y-1 pt-0.5",

                      index !== events.length - 1 && "pb-6",
                    )}
                  >
                    <p className="text-sm font-medium">{presentation.label}</p>

                    <p className="text-xs text-muted-foreground">
                      {event.occurredAt
                        ? formatOrderDate(event.occurredAt)
                        : "Fecha no registrada"}
                    </p>

                    {actor && (
                      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <UserRound className="size-3.5 shrink-0" />

                        <span className="wrap-anywhere">{actor}</span>
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </details>
  );
}
