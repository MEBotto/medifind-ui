import { useRef, useState } from "react";

import {
  ClipboardList,
  RefreshCw,
  UserRound,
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

import { OrderItems } from "@/features/orders/components/OrderItems";

import { OrderStatusBadge } from "@/features/orders/components/OrderStatusBadge";

import { OrderTimeline } from "@/features/orders/components/OrderTimeline";

import {
  formatOrderDate,
  getOrderEstimate,
} from "@/features/orders/orderPresentation";

import {
  useGetPharmacyOrderQuery,
  useUpdatePharmacyOrderStateMutation,
  useCancelPharmacyOrderMutation,
} from "../pharmacyOrdersApi";

import type {
  PharmacyOrderOwner,
  PharmacyOrderQuickAction,
  PharmacyOrderTargetState,
} from "../types/pharmacyOrder.types";

import {
  getCustomerName,
  getPharmacyOrderAction,
  getPharmacyOrderError,
  canPharmacyCancelOrder,
  pharmacyOrderDescriptions,
} from "../utils/pharmacyOrderPresentation";

import { PharmacyOrderActions } from "./PharmacyOrderActions";

import { PharmacyOrderActivity } from "./PharmacyOrderActivity";

interface Props {
  owner: PharmacyOrderOwner;

  orderId: string;

  onClose: () => void;

  onOrderChanged: () => Promise<void>;

  initialAction?: PharmacyOrderQuickAction | null;
}

export function PharmacyOrderDetailDialog({
  owner,
  orderId,
  onClose,
  onOrderChanged,
  initialAction = null,
}: Props) {
  // Remote data

  const query = useGetPharmacyOrderQuery(
    {
      ...owner,
      orderId,
    },
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
    },
  );

  const [updateState] = useUpdatePharmacyOrderStateMutation();

  const [cancelOrder] = useCancelPharmacyOrderMutation();

  // Operation state

  const pending = useRef(false);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const [needsRefresh, setNeedsRefresh] = useState(false);

  const [actionsVersion, setActionsVersion] = useState(0);

  // Order information

  const order = query.currentData;

  const estimate = order ? getOrderEstimate(order) : null;

  const customer = order?.customer;

  const customerName = getCustomerName(customer ?? null);

  const actionsDisabled =
    busy || query.isFetching || query.isError || needsRefresh;

  // Refresh order

  async function refreshOrder() {
    if (pending.current) return;

    setNeedsRefresh(true);

    try {
      await query.refetch().unwrap();

      setError("");

      setNeedsRefresh(false);

      setActionsVersion((value) => value + 1);
    } catch {
      setError("No pudimos actualizar el pedido. Intentá nuevamente.");
    }
  }

  // Update state

  async function handleTransition(state: PharmacyOrderTargetState) {
    if (!order || pending.current || actionsDisabled) {
      return;
    }

    const action = getPharmacyOrderAction(order.state);

    if (!action || action.state !== state) {
      return;
    }

    pending.current = true;

    setBusy(true);
    setError("");
    setNeedsRefresh(true);

    try {
      await updateState({
        ...owner,
        orderId,
        state,
      }).unwrap();

      toast.success(action.successMessage);

      setActionsVersion((value) => value + 1);

      // Refresh the order detail.

      try {
        await query.refetch().unwrap();

        setNeedsRefresh(false);
      } catch {
        setError(
          "El estado fue actualizado, pero no pudimos recargar el detalle. Presioná Actualizar.",
        );
      }
    } catch (error) {
      setError(getPharmacyOrderError(error));
    } finally {
      // Refresh the parent list and summary.

      try {
        await onOrderChanged();
      } finally {
        pending.current = false;

        setBusy(false);
      }
    }
  }

  // Cancel order

  async function handleCancellation(reason: string) {
    const normalizedReason = reason.trim();

    if (
      !order ||
      pending.current ||
      actionsDisabled ||
      !canPharmacyCancelOrder(order.state) ||
      !normalizedReason ||
      normalizedReason.length > 500
    ) {
      return;
    }

    pending.current = true;

    setBusy(true);
    setError("");
    setNeedsRefresh(true);

    try {
      await cancelOrder({
        ...owner,
        orderId,
        reason: normalizedReason,
      }).unwrap();

      toast.success("Pedido cancelado correctamente", {
        description: "Las unidades reservadas fueron devueltas al stock.",
      });

      setActionsVersion((value) => value + 1);

      // Refresh the order detail.

      try {
        await query.refetch().unwrap();

        setNeedsRefresh(false);
      } catch {
        setError(
          "El pedido fue cancelado, pero no pudimos recargar el detalle. Presioná Actualizar.",
        );
      }
    } catch (error) {
      setError(getPharmacyOrderError(error));
    } finally {
      // Refresh the parent list and summary.

      try {
        await onOrderChanged();
      } finally {
        pending.current = false;

        setBusy(false);
      }
    }
  }

  // Dialog close protection

  function handleClose() {
    if (!pending.current) {
      onClose();
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent
        showCloseButton={!busy}
        onEscapeKeyDown={(event) => {
          if (pending.current) {
            event.preventDefault();
          }
        }}
        onPointerDownOutside={(event) => {
          if (pending.current) {
            event.preventDefault();
          }
        }}
        className="
          flex h-auto min-h-0 max-h-[90dvh]
          w-[calc(100%-2rem)] max-w-2xl!
          flex-col gap-0 overflow-hidden

          rounded-3xl border-slate-200
          bg-white p-0 shadow-2xl

          **:data-[slot=dialog-close]:cursor-pointer
          **:data-[slot=dialog-close]:hover:bg-brand-soft

          dark:border-slate-800
          dark:bg-slate-900
        "
      >
        {/* Header */}

        <DialogHeader
          className="
            shrink-0 border-b border-slate-100
            p-5 pr-12 text-left

            dark:border-slate-800
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex size-12 shrink-0
                items-center justify-center

                rounded-2xl bg-brand-soft
                text-brand-text
              "
            >
              <ClipboardList className="size-6" />
            </div>

            <div className="min-w-0 space-y-1">
              <DialogTitle className="text-xl">
                {order ? `Pedido #${order.number}` : "Detalle del pedido"}
              </DialogTitle>

              <DialogDescription>
                Consultá y gestioná los productos reservados por el cliente.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Scrollable body */}

        <div
          className="
            catalog-scrollbar

            min-h-0 shrink space-y-5
            overflow-x-hidden overflow-y-auto
            overscroll-contain

            p-5 sm:p-6
          "
        >
          {query.isError ? (
            /* Request error */

            <div
              role="alert"
              className="
                flex flex-col items-center
                gap-4 py-8 text-center
              "
            >
              <AlertCircle className="size-8 text-destructive" />

              <p className="text-sm text-muted-foreground">
                No pudimos consultar el pedido.
              </p>

              <Button
                type="button"
                variant="outline"
                disabled={busy || query.isFetching}
                onClick={() => void refreshOrder()}
                className="
                  cursor-pointer gap-2 rounded-xl
                  hover:bg-brand-soft
                  hover:text-brand-text
                "
              >
                <RefreshCw
                  className={
                    query.isFetching ? "size-4 animate-spin" : "size-4"
                  }
                />
                Reintentar
              </Button>
            </div>
          ) : !order ? (
            /* Loading */

            <div className="space-y-4" aria-busy="true">
              <Skeleton className="h-10 rounded-xl" />

              <Skeleton className="h-24 rounded-xl" />

              <Skeleton className="h-36 rounded-xl" />

              <Skeleton className="h-40 rounded-xl" />

              <Skeleton className="h-24 rounded-xl" />
            </div>
          ) : (
            <>
              {/* Status and date */}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <OrderStatusBadge state={order.state} />

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={busy || query.isFetching}
                  onClick={() => void refreshOrder()}
                  className="
                    cursor-pointer gap-2 rounded-xl

                    text-brand-text

                    hover:bg-brand-soft
                    hover:text-brand-text

                    disabled:cursor-not-allowed
                  "
                >
                  <RefreshCw
                    className={
                      query.isFetching ? "size-4 animate-spin" : "size-4"
                    }
                  />
                  Actualizar
                </Button>

                <p className="w-full text-xs text-muted-foreground">
                  Realizado el {formatOrderDate(order.date)}
                </p>
              </div>

              {/* Customer */}

              <div
                className="
                  flex items-center gap-3

                  rounded-xl border border-slate-200
                  bg-slate-50/70 p-4

                  dark:border-slate-800
                  dark:bg-slate-800/40
                "
              >
                <div
                  className="
                    flex size-12 shrink-0
                    items-center justify-center

                    rounded-xl bg-brand-soft
                    text-brand-text
                  "
                >
                  <UserRound className="size-6" />
                </div>

                <div className="min-w-0 space-y-1">
                  <p className="text-xs text-muted-foreground">Cliente</p>

                  <p className="wrap-anywhere font-semibold">{customerName}</p>

                  {customer?.username && customerName !== customer.username && (
                    <p className="text-xs text-muted-foreground">
                      @{customer.username}
                    </p>
                  )}
                </div>
              </div>

              {/* Order progress */}

              <OrderTimeline
                order={order}
                descriptions={pharmacyOrderDescriptions}
              />

              <PharmacyOrderActivity activity={order.activity} />

              {/* Reserved products */}

              <OrderItems items={order.items} />

              {/* Estimated price */}

              <div
                className="
                  space-y-3 rounded-xl
                  border border-slate-200
                  bg-slate-50/70 p-4

                  dark:border-slate-800
                  dark:bg-slate-800/40
                "
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium">{estimate?.label}</span>

                  <span className="text-xl font-semibold tabular-nums text-brand-text">
                    {estimate?.amount}
                  </span>
                </div>

                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 size-4 shrink-0 text-brand-text" />

                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {estimate?.note}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Fixed footer */}

        <footer
          className="
            catalog-scrollbar

            max-h-[45dvh] shrink-0 space-y-4
            overflow-y-auto overscroll-contain

            border-t border-slate-100
            p-4 sm:p-5

            dark:border-slate-800
          "
        >
          {/* Operation error */}

          {error && (
            <div
              role="alert"
              className="
                flex items-start gap-2

                rounded-xl border border-red-200
                bg-red-50 p-3

                text-sm text-red-700

                dark:border-red-900
                dark:bg-red-950/30
                dark:text-red-300
              "
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />

              <p>{error}</p>
            </div>
          )}

          {order && !query.isError ? (
            <PharmacyOrderActions
              key={`${order.id}:${order.state}:${actionsVersion}`}
              state={order.state}
              busy={busy}
              disabled={actionsDisabled}
              onClose={handleClose}
              onTransition={handleTransition}
              onCancel={handleCancellation}
              initialConfirmation={
                actionsVersion === 0 &&
                !needsRefresh &&
                initialAction?.expectedState === order.state
                  ? initialAction.kind
                  : null
              }
            />
          ) : (
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={handleClose}
                className="
                  cursor-pointer rounded-xl
                  hover:bg-brand-soft
                  hover:text-brand-text
                "
              >
                Cerrar
              </Button>
            </div>
          )}
        </footer>
      </DialogContent>
    </Dialog>
  );
}
