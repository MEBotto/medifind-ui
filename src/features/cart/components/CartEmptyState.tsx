import { Link } from "react-router-dom";

import { ShoppingCart, ArrowRight, Store } from "lucide-react";

import { Button } from "@/components/ui/button";

import { catalogRoutes } from "@/features/catalog/utils/catalogRoutes";

export function CartEmptyState() {
  return (
    <section
      className="
        flex min-h-105 flex-col items-center
        justify-center gap-6 rounded-3xl
        border border-dashed border-slate-200
        bg-white px-6 py-12 text-center
        dark:border-slate-800 dark:bg-slate-900
      "
    >
      <div className="flex size-24 items-center justify-center rounded-full bg-brand-soft text-brand-text">
        <ShoppingCart className="size-11" strokeWidth={1.5} />
      </div>

      <div className="max-w-md space-y-2">
        <h2 className="text-xl font-bold sm:text-2xl">Tu carrito está vacío</h2>

        <p className="text-sm leading-relaxed text-muted-foreground">
          Explorá nuestro catálogo, compará precios entre farmacias y agregá los
          productos que necesitás.
        </p>
      </div>

      <div className="flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
        <Button
          asChild
          className="
            h-11 gap-2 rounded-xl px-6
            bg-brand text-brand-foreground
            hover:bg-brand-hover
          "
        >
          <Link to={catalogRoutes.products}>
            Explorar productos
            <ArrowRight className="size-4" />
          </Link>
        </Button>

        <Button
          asChild
          variant="outline"
          className="h-11 gap-2 rounded-xl px-6"
        >
          <Link to={catalogRoutes.pharmacies}>
            <Store className="size-4" />
            Ver farmacias
          </Link>
        </Button>
      </div>
    </section>
  );
}
