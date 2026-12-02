import { useState } from "react";

import { AlertCircle, Loader2, RefreshCw, WifiOff } from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { useOnlineStatus } from "@/hooks/useOnlineStatus";

import { useCart } from "@/features/cart/useCart";

import { CartHeader } from "@/features/cart/components/CartHeader";

import { CartEmptyState } from "@/features/cart/components/CartEmptyState";

import { CartPharmacyGroup } from "@/features/cart/components/CartPharmacyGroup";

import {
  CartSummary,
  type CheckoutBlockedReason,
} from "@/features/cart/components/CartSummary";

import { CartClearDialog } from "@/features/cart/components/CartClearDialog";

export default function CartPage() {
  // Connection

  const isOnline = useOnlineStatus();

  // Cart

  const {
    items,
    quantity,
    totalCents,
    groups,

    productsCount,
    pharmaciesCount,

    hasUnknownPrice,
    hasStockIssues,

    canCheckout,
    canModify,

    isRemoteCart,

    isLoading,
    isSyncing,
    isBusy: isCartBusy,

    isError,
    syncError,

    hasPendingCheckout,
    hasPendingIncrement,

    changeQuantity,
    remove,
    clear,
    retry,
  } = useCart();

  // Local state

  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  const [isUpdating, setIsUpdating] = useState(false);

  const [isRetrying, setIsRetrying] = useState(false);

  // Derived state

  const isEmpty = items.length === 0;

  const isBusy = isUpdating || isRetrying || isCartBusy;

  const isRemoteOffline = isRemoteCart && !isOnline;

  const actionsDisabled = !canModify || isBusy || isRemoteOffline;

  const checkoutEnabled = canCheckout && isOnline && !isBusy;

  const retryDisabled = isLoading || isBusy || isRemoteOffline;

  const showCartError = isError || isRemoteOffline;

  const ErrorIcon = isRemoteOffline ? WifiOff : AlertCircle;

  // Checkout blocked reason

  let blockedReason: CheckoutBlockedReason = "unavailable";

  if (!isOnline) {
    blockedReason = "offline";
  } else if (hasPendingCheckout || hasPendingIncrement) {
    blockedReason = "pending";
  } else if (isSyncing || isLoading) {
    blockedReason = "syncing";
  } else if (isError) {
    blockedReason = "error";
  } else if (isBusy) {
    blockedReason = "busy";
  } else if (hasStockIssues) {
    blockedReason = "stock";
  }

  // Pharmacy subtotals

  const pharmacySubtotals = groups.map((group) => ({
    pharmacyId: group.pharmacyId,

    pharmacyName: group.items[0]?.pharmacyName ?? "Farmacia",

    totalCents: group.totalCents,

    hasUnknownPrice: group.hasUnknownPrice,
  }));

  // Handlers

  const handleQuantityChange = async (
    listingId: string,
    newQuantity: number,
  ) => {
    if (actionsDisabled) return;

    setIsUpdating(true);

    try {
      const changed = await changeQuantity(listingId, newQuantity);

      if (!changed) {
        toast.error("No se pudo modificar la cantidad", {
          description: navigator.onLine
            ? "Verificá la disponibilidad del producto."
            : "Verificá tu conexión a Internet.",
        });
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemove = async (listingId: string) => {
    if (actionsDisabled) return;

    const item = items.find((item) => item.listingId === listingId);

    if (!item) return;

    setIsUpdating(true);

    try {
      const removed = await remove(listingId);

      if (!removed) {
        toast.error("No se pudo eliminar el producto");

        return;
      }

      toast.success("Producto eliminado", {
        description: item.name,
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleClearCart = async () => {
    if (isEmpty || actionsDisabled) return;

    setIsUpdating(true);

    try {
      const cleared = await clear();

      if (!cleared) {
        toast.error("No se pudo vaciar el carrito");

        return;
      }

      setClearDialogOpen(false);

      toast.success("Carrito vacío", {
        description: "Se eliminaron todos los productos.",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRetry = async () => {
    if (retryDisabled) return;

    setIsRetrying(true);

    try {
      await retry();
    } catch (error) {
      console.error("Cart retry failed:", error);

      toast.error("No pudimos recuperar el carrito");
    } finally {
      setIsRetrying(false);
    }
  };

  // Render

  return (
    <div
      className="
        mx-auto w-full max-w-7xl
        min-w-0 space-y-6 pb-8
      "
      aria-busy={isLoading || isBusy}
    >
      {/* Header */}

      <CartHeader
        productsCount={productsCount}
        quantity={quantity}
        pharmaciesCount={pharmaciesCount}
        disabled={actionsDisabled}
        onClearCart={() => {
          if (!actionsDisabled) {
            setClearDialogOpen(true);
          }
        }}
      />

      {/* Synchronization error */}

      {showCartError && (
        <div
          role="alert"
          className={`
            flex flex-col gap-4 rounded-2xl
            border p-4
            sm:flex-row sm:items-center
            sm:justify-between
            ${
              isRemoteOffline
                ? `
                  border-amber-200 bg-amber-50
                  dark:border-amber-900
                  dark:bg-amber-950/30
                `
                : `
                  border-red-200 bg-red-50
                  dark:border-red-900
                  dark:bg-red-950/30
                `
            }
          `}
        >
          <div className="flex items-start gap-3">
            <ErrorIcon
              className={`
                mt-0.5 size-5 shrink-0
                ${
                  isRemoteOffline
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-red-600 dark:text-red-400"
                }
              `}
            />

            <div className="space-y-1">
              <p className="font-semibold">
                {isRemoteOffline
                  ? "Tu carrito está sin conexión"
                  : "No pudimos sincronizar tu carrito"}
              </p>

              <p className="text-sm text-muted-foreground">
                {isRemoteOffline
                  ? "No podemos verificar tus productos en este momento. Podrás modificarlos cuando recuperes la conexión."
                  : (syncError ?? "Verificá tu conexión e intentá nuevamente.")}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            disabled={retryDisabled}
            onClick={() => void handleRetry()}
            className="shrink-0 gap-2"
          >
            <RefreshCw
              className={`
                size-4
                ${isRetrying ? "animate-spin" : ""}
              `}
            />

            {isRetrying ? "Reintentando..." : "Reintentar"}
          </Button>
        </div>
      )}

      {/* Loading state */}

      {isLoading && !isRemoteOffline && (
        <div
          role="status"
          className="
            flex min-h-64 flex-col items-center
            justify-center gap-3 rounded-2xl
            border bg-card p-8 text-center
          "
        >
          <Loader2
            className="
              size-8 animate-spin text-brand-text
            "
          />

          <p className="font-semibold">
            {isSyncing
              ? "Sincronizando tu carrito..."
              : "Cargando tu carrito..."}
          </p>

          <p className="text-sm text-muted-foreground">
            Estamos recuperando tus productos.
          </p>
        </div>
      )}

      {/* Empty state */}

      {!isLoading && isEmpty && !showCartError && <CartEmptyState />}

      {/* Cart content */}

      {(!isLoading || isRemoteOffline) && !isEmpty && (
        <div
          className="
              grid min-w-0 items-start gap-6
              lg:grid-cols-[minmax(0,1fr)_320px]
              xl:grid-cols-[minmax(0,1fr)_360px]
            "
        >
          {/* Pharmacy groups */}

          <section
            aria-label="Productos del carrito"
            className="min-w-0 space-y-5"
          >
            {groups.map((group) => (
              <CartPharmacyGroup
                key={group.pharmacyId}
                pharmacyId={group.pharmacyId}
                items={group.items}
                totalCents={group.totalCents}
                disabled={actionsDisabled}
                onQuantityChange={handleQuantityChange}
                onRemove={handleRemove}
              />
            ))}
          </section>

          {/* Purchase summary */}

          <aside className="min-w-0 lg:sticky lg:top-24">
            <CartSummary
              quantity={quantity}
              totalCents={totalCents}
              pharmacies={pharmacySubtotals}
              hasUnknownPrice={hasUnknownPrice}
              canCheckout={checkoutEnabled}
              blockedReason={blockedReason}
            />
          </aside>
        </div>
      )}

      {/* Clear confirmation */}

      <CartClearDialog
        open={clearDialogOpen && !isRemoteOffline}
        onOpenChange={setClearDialogOpen}
        onConfirm={handleClearCart}
      />
    </div>
  );
}
