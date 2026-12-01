import { Link } from "react-router-dom";

import { ArrowRight, ArrowLeft, ReceiptText, AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

import { ProductCoverageNotice } from "@/features/catalog/components/ProductCoverageNotice";

import { catalogRoutes } from "@/features/catalog/utils/catalogRoutes";

import { formatPriceFromCents } from "@/lib/formatters";

interface PharmacySubtotal {
  pharmacyId: string;
  pharmacyName: string;
  totalCents: number;
}

interface CartSummaryProps {
  quantity: number;
  totalCents: number;
  pharmacies: PharmacySubtotal[];
  canCheckout: boolean;
}

export function CartSummary({
  quantity,
  totalCents,
  pharmacies,
  canCheckout,
}: CartSummaryProps) {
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

              <dd className="shrink-0 font-medium tabular-nums">
                {formatPriceFromCents(pharmacy.totalCents)}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Total */}
      <div className="space-y-2 border-t border-slate-200 pt-5 dark:border-slate-800">
        <p className="text-sm font-medium text-muted-foreground">
          Total estimado sin cobertura médica
        </p>

        <p className="text-3xl font-bold tracking-tight tabular-nums">
          {formatPriceFromCents(totalCents)}
        </p>

        <p className="text-xs text-muted-foreground">
          Sujeto a confirmación de precio y disponibilidad.
        </p>
      </div>

      <ProductCoverageNotice />

      {!canCheckout && (
        <div
          role="alert"
          className="
            flex items-start gap-2 rounded-xl
            bg-red-50 p-3 text-xs text-red-700
            dark:bg-red-950/30 dark:text-red-400
          "
        >
          <AlertCircle className="size-4 shrink-0" />
          Revisá la disponibilidad de los productos antes de continuar.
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
