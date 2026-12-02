import { Link } from "react-router-dom";

import {
  ArrowRight,
  ArrowLeft,
  ReceiptText,
  AlertCircle,
  Info,
  WifiOff,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { ProductCoverageNotice } from "@/features/catalog/components/ProductCoverageNotice";

import { catalogRoutes } from "@/features/catalog/utils/catalogRoutes";

import { formatPriceFromCents } from "@/lib/formatters";

// Types

interface PharmacySubtotal {
  pharmacyId: string;
  pharmacyName: string;
  totalCents: number;

  hasUnknownPrice?: boolean;
}

export type CheckoutBlockedReason =
  | "offline"
  | "syncing"
  | "error"
  | "busy"
  | "stock"
  | "pending"
  | "unavailable";

interface CartSummaryProps {
  quantity: number;
  totalCents: number;
  pharmacies: PharmacySubtotal[];

  hasUnknownPrice?: boolean;

  canCheckout: boolean;

  blockedReason?: CheckoutBlockedReason;
}

// Checkout messages

const checkoutBlockedMessages: Record<CheckoutBlockedReason, string> = {
  offline: "Necesitás conexión a Internet para continuar con tu compra.",

  syncing:
    "Estamos sincronizando tu carrito. Esperá unos segundos para continuar.",

  error:
    "No pudimos verificar tu carrito. Reintentá la sincronización antes de continuar.",

  busy: "Esperá a que finalicen las operaciones en curso antes de continuar.",

  stock:
    "Algunos productos no están disponibles o no tienen stock suficiente. Revisá las cantidades de tu carrito.",

  pending:
    "Tenés una operación pendiente de confirmación. Recuperala antes de continuar.",

  unavailable:
    "No podemos continuar con la compra en este momento. Revisá el estado de tu carrito.",
};

// Component

export function CartSummary({
  quantity,
  totalCents,
  pharmacies,
  hasUnknownPrice = false,
  canCheckout,
  blockedReason = "unavailable",
}: CartSummaryProps) {
  const isOffline = blockedReason === "offline";

  const isWaiting = blockedReason === "syncing" || blockedReason === "busy";

  const BlockedIcon = isOffline ? WifiOff : isWaiting ? Loader2 : AlertCircle;

  return (
    <section
      aria-label="Resumen de compra"
      className="
        min-w-0 space-y-5 rounded-2xl
        border border-slate-200 bg-white
        p-5 shadow-sm
        dark:border-slate-800 dark:bg-slate-900
      "
    >
      {/* Header */}

      <div className="flex items-center gap-2.5">
        <ReceiptText className="size-5 text-brand-text" />

        <h2 className="text-lg font-semibold">Resumen de compra</h2>
      </div>

      {/* General information */}

      <dl className="space-y-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Unidades</dt>

          <dd className="font-medium tabular-nums">{quantity}</dd>
        </div>

        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Farmacias</dt>

          <dd className="font-medium tabular-nums">{pharmacies.length}</dd>
        </div>
      </dl>

      {/* Pharmacy subtotals */}

      <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Detalle por farmacia
        </h3>

        <dl className="space-y-3">
          {pharmacies.map((pharmacy) => (
            <div
              key={pharmacy.pharmacyId}
              className="flex items-start justify-between gap-3 text-sm"
            >
              <dt className="min-w-0 text-muted-foreground">
                {pharmacy.pharmacyName}
              </dt>

              <dd className="shrink-0 space-y-1 text-right font-medium tabular-nums">
                <p>
                  {pharmacy.hasUnknownPrice && pharmacy.totalCents === 0
                    ? "A confirmar"
                    : formatPriceFromCents(pharmacy.totalCents)}
                </p>

                {pharmacy.hasUnknownPrice && pharmacy.totalCents > 0 && (
                  <p className="text-xs font-normal text-muted-foreground">
                    + importe a confirmar
                  </p>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Total */}

      <div className="space-y-2 border-t border-slate-200 pt-5 dark:border-slate-800">
        <p className="text-sm font-medium text-muted-foreground">
          {hasUnknownPrice
            ? "Subtotal estimado informado"
            : "Total estimado sin cobertura médica"}
        </p>

        <p className="text-3xl font-bold tracking-tight tabular-nums">
          {hasUnknownPrice && totalCents === 0
            ? "A confirmar"
            : formatPriceFromCents(totalCents)}
        </p>

        {hasUnknownPrice && totalCents > 0 && (
          <p className="text-sm font-medium text-muted-foreground">
            + importe pendiente de confirmación
          </p>
        )}

        <p className="text-xs text-muted-foreground">
          Sujeto a confirmación de precio y disponibilidad.
        </p>
      </div>

      {/* Unknown prices */}

      {hasUnknownPrice && (
        <div
          className="
            flex items-start gap-2 rounded-xl
            bg-brand-soft p-3 text-xs
            text-brand-text
          "
        >
          <Info className="size-4 shrink-0" />

          <p>
            Algunos medicamentos no tienen un precio informado. Podés
            reservarlos y consultar su importe definitivo en la farmacia.
          </p>
        </div>
      )}

      {/* Medical coverage */}

      <ProductCoverageNotice />

      {/* Checkout availability */}

      {!canCheckout && (
        <div
          role={isWaiting ? "status" : "alert"}
          className={`
            flex items-start gap-2 rounded-xl
            p-3 text-xs
            ${
              isOffline
                ? `
                  bg-amber-50 text-amber-800
                  dark:bg-amber-950/30
                  dark:text-amber-300
                `
                : isWaiting
                  ? "bg-muted text-muted-foreground"
                  : `
                    bg-red-50 text-red-700
                    dark:bg-red-950/30
                    dark:text-red-400
                  `
            }
          `}
        >
          <BlockedIcon
            className={`
              size-4 shrink-0
              ${isWaiting ? "animate-spin" : ""}
            `}
          />

          <p>{checkoutBlockedMessages[blockedReason]}</p>
        </div>
      )}

      {/* Actions */}

      <div className="space-y-2">
        {canCheckout ? (
          <Button
            asChild
            className="
              h-12 w-full gap-2 rounded-xl
              bg-brand text-brand-foreground
              hover:bg-brand-hover
            "
          >
            <Link to="/dashboard/checkout">
              Continuar compra
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        ) : (
          <Button disabled className="h-12 w-full gap-2 rounded-xl">
            Continuar compra
            <ArrowRight className="size-4" />
          </Button>
        )}

        <Button
          asChild
          variant="ghost"
          className="
            h-10 w-full gap-2 rounded-xl
            text-brand-text hover:bg-brand-soft
            hover:text-brand-text
          "
        >
          <Link to={catalogRoutes.products}>
            <ArrowLeft className="size-4" />
            Seguir comprando
          </Link>
        </Button>
      </div>
    </section>
  );
}
