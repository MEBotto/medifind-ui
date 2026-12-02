import { Link } from "react-router-dom";

import { Store, ChevronRight } from "lucide-react";

import { catalogRoutes } from "@/features/catalog/utils/catalogRoutes";

import { formatPriceFromCents } from "@/lib/formatters";

import { CartItemCard } from "./CartItemCard";

import type { CartItem } from "../cartSlice";

interface CartPharmacyGroupProps {
  pharmacyId: string;
  items: CartItem[];
  totalCents: number;

  disabled?: boolean;

  onQuantityChange: (listingId: string, quantity: number) => void;

  onRemove: (listingId: string) => void;
}

export function CartPharmacyGroup({
  pharmacyId,
  items,
  totalCents,
  disabled = false,
  onQuantityChange,
  onRemove,
}: CartPharmacyGroupProps) {
  if (items.length === 0) return null;

  const pharmacyName = items[0]?.pharmacyName ?? "Farmacia";

  const unitsCount = items.reduce((total, item) => total + item.quantity, 0);

  const hasUnknownPrice = items.some((item) => item.hasUnknownPrice === true);

  const hasKnownPrice = items.some((item) => item.hasUnknownPrice !== true);

  return (
    <section
      className="
        min-w-0 overflow-hidden rounded-2xl
        border border-slate-200 bg-white shadow-sm
        dark:border-slate-800 dark:bg-slate-900
      "
    >
      {/* Pharmacy header */}
      <header
        className="
          flex items-center justify-between gap-3
          border-b border-slate-200
          bg-slate-50/70 p-4 sm:p-5
          dark:border-slate-800
          dark:bg-slate-800/30
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
            <Store className="size-5" />
          </div>

          <div className="min-w-0 space-y-1">
            <Link
              to={catalogRoutes.pharmacy(pharmacyId)}
              className="font-semibold transition-colors hover:text-brand-text hover:underline"
            >
              {pharmacyName}
            </Link>

            <p className="text-xs text-muted-foreground">
              {items.length} {items.length === 1 ? "producto" : "productos"}
              {" · "}
              {unitsCount} {unitsCount === 1 ? "unidad" : "unidades"}
            </p>
          </div>
        </div>

        <Link
          to={catalogRoutes.pharmacy(pharmacyId)}
          aria-label={`Ver ${pharmacyName}`}
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-brand-text transition-colors hover:bg-brand-soft"
        >
          <ChevronRight className="size-5" />
        </Link>
      </header>

      {/* Products */}
      <div className="divide-y divide-slate-100 p-4 sm:p-5 dark:divide-slate-800">
        {items.map((item) => (
          <CartItemCard
            key={item.listingId}
            item={item}
            disabled={disabled}
            onQuantityChange={onQuantityChange}
            onRemove={onRemove}
          />
        ))}
      </div>

      {/* Pharmacy subtotal */}
      <footer
        className="
          flex flex-wrap items-center
          justify-between gap-3
          border-t border-slate-200
          bg-slate-50/70 p-4 sm:p-5
          dark:border-slate-800
          dark:bg-slate-800/30
        "
      >
        <span className="text-sm font-medium text-muted-foreground">
          {hasUnknownPrice ? "Subtotal informado" : "Subtotal farmacia"}
        </span>

        <div className="space-y-1 text-right">
          <p className="text-xl font-bold tabular-nums">
            {hasKnownPrice ? formatPriceFromCents(totalCents) : "A confirmar"}
          </p>

          {hasUnknownPrice && hasKnownPrice && (
            <p className="text-xs text-muted-foreground">
              + productos con precio a confirmar
            </p>
          )}
        </div>
      </footer>
    </section>
  );
}
