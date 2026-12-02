import { Link } from "react-router-dom";

import { Trash2, AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

import { ProductImage } from "@/features/catalog/components/ProductImage";
import { ProductQuantitySelector } from "@/features/catalog/components/ProductQuantitySelector";

import { catalogRoutes } from "@/features/catalog/utils/catalogRoutes";

import { formatPriceFromCents } from "@/lib/formatters";

import type { CartItem } from "../cartSlice";

interface CartItemCardProps {
  item: CartItem;

  disabled?: boolean;

  onQuantityChange: (listingId: string, quantity: number) => void;

  onRemove: (listingId: string) => void;
}

export function CartItemCard({
  item,
  disabled = false,
  onQuantityChange,
  onRemove,
}: CartItemCardProps) {
  const subtotalCents = item.unitPriceCents * item.quantity;

  const hasUnknownPrice = item.hasUnknownPrice === true;

  const isUnavailable = item.available === false || item.stock === 0;

  const exceedsStock =
    item.sufficientStock === false ||
    (item.stock != null && item.quantity > item.stock);

  const maxQuantity =
    isUnavailable || exceedsStock
      ? item.quantity
      : Math.max(1, Math.min(item.stock ?? 999, 999));

  const productUrl = catalogRoutes.pharmacyProduct(
    item.productId,
    item.pharmacyId,
  );

  return (
    <article className="min-w-0 space-y-3 py-5 first:pt-0 last:pb-0">
      <div className="flex min-w-0 items-start gap-4">
        {/* Product image */}
        <Link
          to={productUrl}
          className="shrink-0"
          aria-label={`Ver ${item.name}`}
        >
          <ProductImage
            image={item.image}
            name={item.name}
            className="size-24 rounded-xl p-2 sm:size-28"
            imageClassName="object-contain"
          />
        </Link>

        {/* Product information */}
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 space-y-1">
              <Link
                to={productUrl}
                className="
                  line-clamp-2 font-semibold
                  transition-colors
                  hover:text-brand-text
                  hover:underline
                "
              >
                {item.name}
              </Link>

              {item.presentation && (
                <p className="text-xs text-muted-foreground">
                  {item.presentation}
                </p>
              )}

              <p className="text-sm text-muted-foreground">
                {hasUnknownPrice
                  ? "Precio a confirmar en farmacia"
                  : `${formatPriceFromCents(item.unitPriceCents)} / unidad`}
              </p>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={disabled}
              aria-label={`Eliminar ${item.name}`}
              onClick={() => onRemove(item.listingId)}
              className="
                size-9 shrink-0 cursor-pointer
                rounded-lg text-muted-foreground
                hover:bg-red-50 hover:text-red-600
                dark:hover:bg-red-950/40
                dark:hover:text-red-400
              "
            >
              <Trash2 className="size-4" />
            </Button>
          </div>

          {/* Stock information */}
          {!isUnavailable && item.stock != null && (
            <p className="text-xs text-muted-foreground">
              {item.stock} unidades informadas
            </p>
          )}

          {!isUnavailable && item.stock == null && !exceedsStock && (
            <p className="text-xs text-muted-foreground">
              {item.sufficientStock === true
                ? "Stock suficiente para esta cantidad"
                : "Cantidad sujeta a confirmación"}
            </p>
          )}

          {/* Quantity and subtotal */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <ProductQuantitySelector
              quantity={item.quantity}
              onChange={(quantity) =>
                onQuantityChange(item.listingId, quantity)
              }
              max={maxQuantity}
              disabled={disabled || isUnavailable}
            />

            <div className="space-y-0.5 text-right">
              <p className="text-xs text-muted-foreground">Subtotal</p>

              <p className="text-lg font-bold tabular-nums sm:text-xl">
                {hasUnknownPrice
                  ? "A confirmar"
                  : formatPriceFromCents(subtotalCents)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Availability warning */}
      {(isUnavailable || exceedsStock) && (
        <div
          role="alert"
          className="
            flex items-start gap-2 rounded-lg
            bg-red-50 p-3 text-xs text-red-700
            dark:bg-red-950/30 dark:text-red-400
          "
        >
          <AlertCircle className="size-4 shrink-0" />

          <p>
            {isUnavailable
              ? "Este producto no está disponible. Eliminalo para continuar."
              : "La cantidad seleccionada supera el stock informado. Reducila para continuar."}
          </p>
        </div>
      )}
    </article>
  );
}
