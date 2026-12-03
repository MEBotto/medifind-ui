import {
  Clock3,
  Package,
  CheckCircle2,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { OrderState } from "../orderTypes";
import { orderLabels } from "../orderPresentation";
const styles = {
  pending: {
    icon: Clock3,
    color:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
  },
  preparing: {
    icon: Package,
    color:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-900",
  },
  ready: {
    icon: ShoppingBag,
    color:
      "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-900",
  },
  delivered: {
    icon: CheckCircle2,
    color:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900",
  },
  cancelled: {
    icon: XCircle,
    color:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900",
  },
};
export function OrderStatusBadge({ state }: { state: OrderState }) {
  const { icon: Icon, color } = styles[state];
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
        color,
      )}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {orderLabels[state]}
    </span>
  );
}
