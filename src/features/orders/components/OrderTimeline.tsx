import {
  Check,
  Clock3,
  Package,
  ShoppingBag,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Order, OrderState } from "../orderTypes";
import {
  formatOrderDate,
  orderDescriptions,
  orderLabels,
} from "../orderPresentation";

const steps = [
  { state: "pending", icon: Clock3 },
  { state: "preparing", icon: Package },
  { state: "ready", icon: ShoppingBag },
  { state: "delivered", icon: CheckCircle2 },
] as const;

export function OrderTimeline({
  order,
  descriptions = orderDescriptions,
}: {
  order: Order;
  descriptions?: Record<OrderState, string>;
}) {
  if (order.state === "cancelled")
    return (
      <div className="space-y-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
        <p className="flex items-center gap-2 font-semibold">
          <XCircle className="size-5" /> Pedido cancelado
        </p>
        {order.voidedAt && <p>{formatOrderDate(order.voidedAt)}</p>}
        {order.voidReason && (
          <p className="wrap-anywhere whitespace-pre-wrap">
            Motivo: {order.voidReason}
          </p>
        )}
      </div>
    );
  const index = steps.findIndex((step) => step.state === order.state);
  return (
    <div className="space-y-4 rounded-2xl border border-sky-200 bg-sky-50/50 p-4 dark:border-sky-900 dark:bg-sky-950/20">
      <h3 className="text-sm font-semibold">Seguimiento del pedido</h3>
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {steps.map(({ state, icon: Icon }, i) => (
          <li
            key={state}
            aria-current={i === index ? "step" : undefined}
            className="relative flex min-w-0 flex-col items-center gap-2 text-center"
          >
            <div
              aria-hidden="true"
              className={cn(
                "absolute left-0 top-5 h-0.5 w-full -translate-x-1/2",
                i === 0 ? "hidden" : "hidden sm:block",
                i <= index ? "bg-brand" : "bg-slate-200 dark:bg-slate-700",
              )}
            />
            <span
              className={cn(
                "relative z-10 flex size-10 items-center justify-center rounded-full border",
                i <= index
                  ? "border-brand bg-brand text-brand-foreground"
                  : "border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-800",
              )}
            >
              {i < index ? (
                <Check className="size-5" />
              ) : (
                <Icon className="size-5" />
              )}
            </span>
            <span
              className={cn(
                "text-xs leading-tight",
                i === index
                  ? "font-semibold text-brand-text"
                  : "text-muted-foreground",
              )}
            >
              {orderLabels[state]}
            </span>
          </li>
        ))}
      </ol>
      <p className="rounded-lg bg-white/70 p-3 text-sm text-slate-700 dark:bg-slate-900/60 dark:text-slate-200">
        {descriptions[order.state]}
      </p>
    </div>
  );
}
