import { CalendarDays, ChevronRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Order } from "../orderTypes";
import { formatOrderDate, getOrderEstimate } from "../orderPresentation";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { OrderImage } from "./OrderImage";

export function OrderCard({
  order,
  onDetail,
}: {
  order: Order;
  onDetail: (id: string) => void;
}) {
  const estimate = getOrderEstimate(order);
  return (
    <Card className="min-w-0 gap-0 overflow-hidden rounded-2xl border-slate-200 bg-white py-0 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 sm:px-5 dark:border-slate-800">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight">
            Pedido #{order.number}
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarDays className="size-3.5" />
            {formatOrderDate(order.date)}
          </p>
        </div>
        <OrderStatusBadge state={order.state} />
      </div>
      <div className="flex min-w-0 items-center gap-3 px-4 py-4 sm:px-5">
        <OrderImage
          pharmacy
          src={order.pharmacy?.logoUrl}
          name={order.pharmacy?.name ?? "Farmacia"}
        />
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="wrap-anywhere text-sm font-semibold">
            {order.pharmacy?.name || "Farmacia no disponible"}
          </h3>
          {order.pharmacy?.address && (
            <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <MapPin className="mt-0.5 size-3.5 shrink-0" />
              <span className="wrap-anywhere">{order.pharmacy.address}</span>
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-4 sm:px-5 dark:border-slate-800">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs text-muted-foreground">{estimate.label}</p>
          <p className="text-lg font-semibold tabular-nums text-brand-text">
            {estimate.amount}
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {estimate.note}
          </p>
        </div>
        <Button
          type="button"
          onClick={() => onDetail(order.id)}
          variant="outline"
          className="h-10 shrink-0 cursor-pointer rounded-xl border-brand/25 px-3 text-brand-text transition-all hover:border-brand/40 hover:bg-brand-soft hover:text-brand-text active:scale-[0.98] motion-reduce:transition-none"
        >
          Ver detalle
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </Card>
  );
}
