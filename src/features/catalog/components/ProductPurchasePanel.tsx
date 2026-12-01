import { useState } from "react";
import { Link } from "react-router-dom";

import { ShoppingCart, ArrowLeftRight, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useAddToCart } from "@/features/cart/useAddToCart";
import { priceToCents } from "@/features/cart/priceToCents";

import { formatPriceFromCents } from "@/lib/formatters";

import { ProductQuantitySelector } from "./ProductQuantitySelector";

import { catalogRoutes } from "../utils/catalogRoutes";

import type { CatalogProduct, ProductAvailability } from "../catalogApi";

interface ProductPurchasePanelProps {
  product: CatalogProduct;
  availability: ProductAvailability;
  stock?: number;
}

export function ProductPurchasePanel({
  product,
  availability,
  stock,
}: ProductPurchasePanelProps) {
  const [quantity, setQuantity] = useState(1);

  const { addToCart, getItemQuantity } = useAddToCart();

  const unitPriceCents = priceToCents(availability.price);

  const currentQuantity = getItemQuantity(availability.listingId);

  const maxQuantity = Math.max(
    0,
    Math.min(stock ?? 999, 999) - currentQuantity,
  );

  const selectedQuantity = Math.min(quantity, Math.max(1, maxQuantity));

  const canAddToCart =
    availability.available && unitPriceCents !== null && maxQuantity > 0;

  const subtotal =
    unitPriceCents !== null ? unitPriceCents * selectedQuantity : null;

  const handleAddToCart = () => {
    if (!canAddToCart) return;

    const added = addToCart(product, availability, selectedQuantity, stock);

    if (added) {
      setQuantity(1);
    }
  };

  const buttonLabel = !availability.available
    ? "Producto no disponible"
    : unitPriceCents === null
      ? "Consultar precio"
      : maxQuantity === 0
        ? "Cantidad máxima alcanzada"
        : "Agregar al carrito";

  return (
    <div
      className="
        space-y-5 border-t border-slate-200 pt-5
        dark:border-slate-800
      "
    >
      {/* Price */}
      <div className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">
          Precio sin cobertura médica
        </p>

        <p
          className="
            text-3xl font-bold tracking-tight
            text-slate-900 sm:text-4xl
            dark:text-slate-100
          "
        >
          {unitPriceCents !== null
            ? formatPriceFromCents(unitPriceCents)
            : "Consultar precio"}
        </p>

        <p className="text-xs text-muted-foreground">
          Sin descuentos de obra social o prepaga.
        </p>
      </div>

      {/* Quantity */}
      <div
        className="
          space-y-4 rounded-2xl
          border border-slate-200 bg-slate-50 p-4

          dark:border-slate-800
          dark:bg-slate-800/40
        "
      >
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold">Cantidad</p>

            {availability.available && typeof stock === "number" && (
              <p className="text-xs text-muted-foreground">
                {stock} unidades disponibles
              </p>
            )}
          </div>

          <ProductQuantitySelector
            quantity={selectedQuantity}
            onChange={setQuantity}
            max={Math.max(1, maxQuantity)}
            disabled={!canAddToCart}
          />
        </div>

        {currentQuantity > 0 && (
          <div
            className="
              flex items-center gap-2
              rounded-lg bg-brand-soft p-2.5
              text-xs font-medium text-brand-text
            "
          >
            <ShoppingBag className="size-4 shrink-0" />
            Ya tenés {currentQuantity}{" "}
            {currentQuantity === 1 ? "unidad" : "unidades"} en el carrito.
          </div>
        )}

        {subtotal !== null && canAddToCart && (
          <div
            className="
              flex items-center justify-between
              border-t border-slate-200 pt-4
              dark:border-slate-700
            "
          >
            <span className="text-sm text-muted-foreground">Subtotal</span>

            <span className="text-xl font-bold tabular-nums">
              {formatPriceFromCents(subtotal)}
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <Button
          type="button"
          disabled={!canAddToCart}
          onClick={handleAddToCart}
          className="
            h-12 w-full cursor-pointer
            gap-2 rounded-xl text-sm font-semibold

            bg-brand text-brand-foreground
            hover:bg-brand-hover

            transition-all duration-200
            active:scale-[0.98]

            disabled:cursor-not-allowed
          "
        >
          <ShoppingCart className="size-5" />
          {buttonLabel}
        </Button>

        <Button
          asChild
          variant="outline"
          className="
            h-12 w-full gap-2 rounded-xl
            border-sky-200 text-brand-text

            hover:bg-brand-soft
            hover:text-brand-text

            dark:border-sky-900
          "
        >
          <Link to={catalogRoutes.product(product.id)}>
            <ArrowLeftRight className="size-4" />
            Comparar en otras farmacias
          </Link>
        </Button>
      </div>
    </div>
  );
}
