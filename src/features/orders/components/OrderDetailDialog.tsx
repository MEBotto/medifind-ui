import { useRef, useState } from "react";
import {
  ShoppingBag,
  MapPin,
  RefreshCw,
  LoaderCircle,
  XCircle,
  Info,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useCancelMyOrderMutation, useGetMyOrderQuery } from "../ordersApi";
import type { OrderOwner } from "../orderTypes";
import {
  canCancelOrder,
  formatOrderDate,
  getOrderError,
  getOrderEstimate,
} from "../orderPresentation";
import { OrderImage } from "./OrderImage";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { OrderTimeline } from "./OrderTimeline";
import { OrderItems } from "./OrderItems";
export function OrderDetailDialog({
  owner,
  orderId,
  onClose,
}: {
  owner: OrderOwner;
  orderId: string;
  onClose: () => void;
}) {
  const query = useGetMyOrderQuery(
    { ...owner, orderId },
    { refetchOnFocus: true, refetchOnMountOrArgChange: true },
  );
  const order = query.currentData;
  const [cancel, mutation] = useCancelMyOrderMutation();
  const [confirming, setConfirming] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const pending = useRef(false);
  const blocked = mutation.isLoading;
  const estimate = order ? getOrderEstimate(order) : null;
  const canCancel = Boolean(
    !cancelled && order && canCancelOrder(order) && !query.isError,
  );
  async function submitCancellation() {
    if (
      !canCancel ||
      query.isFetching ||
      pending.current ||
      !reason.trim() ||
      reason.trim().length > 500
    )
      return;
    pending.current = true;
    setError("");
    try {
      await cancel({ ...owner, orderId, reason: reason.trim() }).unwrap();
      setCancelled(true);
      toast.success("Pedido cancelado");
      setConfirming(false);
      setReason("");
    } catch (error) {
      setError(getOrderError(error));
    } finally {
      pending.current = false;
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending.current) onClose();
      }}
    >
      <DialogContent
        showCloseButton={!blocked}
        className="flex h-auto min-h-0 max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl! flex-col gap-0 overflow-hidden rounded-3xl **:data-[slot=dialog-close]:cursor-pointer **:data-[slot=dialog-close]:hover:bg-brand-soft border-slate-200 bg-white p-0 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onEscapeKeyDown={(event) => {
          if (pending.current) event.preventDefault();
        }}
        onPointerDownOutside={(event) => {
          if (pending.current) event.preventDefault();
        }}
      >
        <DialogHeader className="shrink-0 border-b border-slate-100 p-5 pr-12 text-left sm:px-6 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand-text">
              <ShoppingBag className="size-6" />
            </div>
            <div className="min-w-0 space-y-1">
              <DialogTitle className="text-xl">
                {order ? `Pedido #${order.number}` : "Detalle del pedido"}
              </DialogTitle>
              <DialogDescription>
                Consultá los productos y el estado de tu pedido.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <div className="catalog-scrollbar [scrollbar-gutter:auto] min-h-0 shrink space-y-5 overflow-x-hidden overflow-y-auto overscroll-contain p-5 sm:p-6">
          {query.isError ? (
            <div className="space-y-4 py-6 text-center">
              <AlertCircle className="mx-auto size-8 text-destructive" />
              <p role="alert" className="text-sm text-muted-foreground">
                {getOrderError(query.error)}
              </p>
              <Button
                type="button"
                variant="outline"
                disabled={query.isFetching}
                onClick={() => void query.refetch()}
                className="cursor-pointer rounded-xl hover:bg-brand-soft hover:text-brand-text"
              >
                <RefreshCw className="size-4" /> Reintentar
              </Button>
            </div>
          ) : !order ? (
            <div aria-busy="true" className="space-y-4">
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-36 rounded-xl" />
              <Skeleton className="h-24 rounded-xl" />
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  Realizado el {formatOrderDate(order.date)}
                </p>
                <OrderStatusBadge state={order.state} />
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={query.isFetching || blocked}
                  onClick={() => void query.refetch()}
                  className="cursor-pointer rounded-lg text-brand-text hover:bg-brand-soft hover:text-brand-text"
                >
                  <RefreshCw
                    className={
                      query.isFetching ? "size-4 animate-spin" : "size-4"
                    }
                  />{" "}
                  Actualizar
                </Button>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <OrderImage
                  pharmacy
                  src={order.pharmacy?.logoUrl}
                  name={order.pharmacy?.name ?? "Farmacia"}
                />
                <div className="min-w-0">
                  <h3 className="wrap-anywhere text-sm font-semibold">
                    {order.pharmacy?.name || "Farmacia no disponible"}
                  </h3>
                  {order.pharmacy?.address && (
                    <p className="mt-1 flex items-start gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" />
                      {order.pharmacy.address}
                    </p>
                  )}
                </div>
              </div>
              <OrderTimeline order={order} />
              <OrderItems items={order.items} />
              {estimate && (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium">
                      {estimate.label}
                    </span>
                    <span className="text-lg font-semibold text-brand-text">
                      {estimate.amount}
                    </span>
                  </div>
                  <p className="flex items-start gap-2 text-xs text-muted-foreground">
                    <Info className="size-4 shrink-0 text-brand-text" />
                    {estimate.note} Los importes no incluyen descuentos de obra
                    social o prepaga.
                  </p>
                </div>
              )}
              {confirming && canCancel && (
                <section className="space-y-3 rounded-xl border border-red-200 bg-red-50/60 p-4 dark:border-red-900 dark:bg-red-950/20">
                  <h3 className="text-sm font-semibold text-red-700 dark:text-red-400">
                    ¿Cancelar este pedido?
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Se liberarán los productos reservados. Esta acción no se
                    puede deshacer.
                  </p>
                  <label
                    htmlFor="cancel-reason"
                    className="block text-sm font-medium"
                  >
                    Motivo de cancelación
                  </label>
                  <textarea
                    id="cancel-reason"
                    maxLength={500}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    disabled={blocked}
                    rows={3}
                    className="w-full resize-y rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand/40 dark:border-slate-700 dark:bg-slate-900"
                    placeholder="Contanos por qué querés cancelar el pedido"
                  />
                  <p className="text-right text-xs text-muted-foreground">
                    {reason.length}/500
                  </p>
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={blocked}
                      onClick={() => {
                        setConfirming(false);
                        setError("");
                      }}
                      className="cursor-pointer rounded-xl hover:bg-brand-soft hover:text-brand-text"
                    >
                      Volver
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={blocked || query.isFetching || !reason.trim()}
                      onClick={() => void submitCancellation()}
                      className="cursor-pointer rounded-xl"
                    >
                      {blocked && (
                        <LoaderCircle className="size-4 animate-spin" />
                      )}
                      Confirmar cancelación
                    </Button>
                  </div>
                </section>
              )}
            </>
          )}
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400"
            >
              {error}
            </p>
          )}
        </div>
        <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-slate-100 p-5 sm:px-6 dark:border-slate-800">
          {canCancel && !confirming && (
            <Button
              type="button"
              variant="outline"
              disabled={blocked || query.isFetching}
              onClick={() => {
                setError("");
                setConfirming(true);
              }}
              className="mr-auto cursor-pointer rounded-xl border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900 dark:hover:bg-red-950/30 dark:text-red-400"
            >
              <XCircle className="size-4" />
              Cancelar pedido
            </Button>
          )}
          <Button
            type="button"
            disabled={blocked}
            onClick={() => {
              if (!pending.current) onClose();
            }}
            className="ml-auto cursor-pointer rounded-xl bg-brand px-6 text-brand-foreground hover:bg-brand-hover"
          >
            Listo
          </Button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
