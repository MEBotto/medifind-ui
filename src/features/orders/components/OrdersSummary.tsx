import { ShoppingBag, Clock3, CheckCircle2, XCircle } from "lucide-react";
import type { Order } from "../orderTypes";
export function OrdersSummary({
  total,
  pageOrders,
}: {
  total: number | undefined;
  pageOrders: Order[];
}) {
  const entries = [
    {
      label: "Total histórico",
      count: total,
      icon: ShoppingBag,
      hint: "Todos tus pedidos",
    },
    {
      label: "En curso",
      count: pageOrders.filter((o) =>
        ["pending", "preparing", "ready"].includes(o.state),
      ).length,
      icon: Clock3,
      hint: "En esta página",
    },
    {
      label: "Entregados",
      count: pageOrders.filter((o) => o.state === "delivered").length,
      icon: CheckCircle2,
      hint: "En esta página",
    },
    {
      label: "Cancelados",
      count: pageOrders.filter((o) => o.state === "cancelled").length,
      icon: XCircle,
      hint: "En esta página",
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {entries.map(({ label, count, icon: Icon, hint }) => (
        <div
          key={label}
          className="flex min-w-0 flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
            <Icon className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold tabular-nums">
              {total === undefined ? "—" : count}
            </p>
            <p className="text-xs text-muted-foreground">{hint}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
