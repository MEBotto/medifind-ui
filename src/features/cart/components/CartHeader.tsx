import { ShoppingCart, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

interface CartHeaderProps {
  productsCount: number;
  quantity: number;
  pharmaciesCount: number;

  disabled?: boolean;

  onClearCart: () => void;
}

export function CartHeader({
  productsCount,
  quantity,
  pharmaciesCount,
  disabled = false,
  onClearCart,
}: CartHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
          <ShoppingCart className="size-6" />
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Mi carrito
          </h1>

          <p className="text-sm text-muted-foreground">
            {productsCount > 0
              ? [
                  `${productsCount} ${
                    productsCount === 1 ? "producto" : "productos"
                  }`,
                  `${quantity} ${quantity === 1 ? "unidad" : "unidades"}`,
                  `${pharmaciesCount} ${
                    pharmaciesCount === 1 ? "farmacia" : "farmacias"
                  }`,
                ].join(" · ")
              : "Administrá los productos de tu compra."}
          </p>
        </div>
      </div>

      {productsCount > 0 && (
        <Button
          type="button"
          variant="ghost"
          disabled={disabled}
          onClick={onClearCart}
          className="
            cursor-pointer gap-2 rounded-xl
            text-red-600 hover:bg-red-50
            hover:text-red-700
            disabled:cursor-not-allowed
            disabled:text-muted-foreground
            disabled:opacity-50
            dark:text-red-400
            dark:hover:bg-red-950/40
            dark:hover:text-red-300
          "
        >
          <Trash2 className="size-4" />
          Vaciar carrito
        </Button>
      )}
    </header>
  );
}
