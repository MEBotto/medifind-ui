import { Link } from "react-router-dom";

import { ShoppingCart, CircleCheck, CircleX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

import { ProductImage } from "./ProductImage";
import { PharmacyBadge } from "./PharmacyBadge";

import { formatPrice } from "@/lib/formatters";

import type { DemoProduct } from "@/features/catalog/demoProducts";

interface ProductCardProps {
  product: DemoProduct;
  handleAddToCart: () => void;
}

export function ProductCard({ product, handleAddToCart }: ProductCardProps) {
  const available = product.quantity > 0;

  const productName = [product.name, product.dosage, product.magnitude]
    .filter(Boolean)
    .join(" ");

  const productUrl = `/dashboard/pharmacies/${product.pharmacy}/products/${product.id}`;

  return (
    <Card
      className="
        group relative h-full min-w-0
        gap-0 overflow-hidden rounded-2xl p-3

        border-slate-200 bg-white shadow-sm

        transition-all duration-300
        hover:-translate-y-1
        hover:border-sky-300
        hover:shadow-lg
        hover:shadow-sky-900/5

        dark:border-slate-800
        dark:bg-slate-900
        dark:hover:border-sky-800
        dark:hover:shadow-black/20
      "
    >
      {/* Image */}
      <div className="relative">
        <ProductImage
          image={product.img}
          name={productName}
          className="h-52 px-6 pb-4 pt-12"
          imageClassName="
            transition-transform duration-300
            group-hover:scale-105
          "
        />

        {/* Category and availability */}
        <div
          className="
            pointer-events-none absolute inset-x-0
            top-0 z-10 flex flex-wrap items-center
            justify-between gap-2 p-3
          "
        >
          <Badge
            variant="outline"
            className="
              border-slate-200 bg-white/90
              text-slate-600 backdrop-blur-sm

              dark:border-slate-700
              dark:bg-slate-900/90
              dark:text-slate-300
            "
          >
            {product.category}
          </Badge>

          {available ? (
            <span
              className="
                inline-flex items-center gap-1
                text-xs font-medium text-emerald-600
                dark:text-emerald-400
              "
            >
              <CircleCheck className="size-3.5" />
              Disponible
            </span>
          ) : (
            <span
              className="
                inline-flex items-center gap-1
                text-xs font-medium text-slate-500
                dark:text-slate-400
              "
            >
              <CircleX className="size-3.5" />
              Sin stock
            </span>
          )}
        </div>
      </div>

      <CardContent
        className="
          flex flex-1 flex-col
          gap-3 px-2 pb-2 pt-4
        "
      >
        {/* Product information */}
        <div className="space-y-1">
          <p
            className="
              truncate text-xs font-medium
              uppercase tracking-wider
              text-slate-500 dark:text-slate-400
            "
          >
            {product.laboratory}
          </p>

          <h3
            className="
              line-clamp-2 min-h-12
              text-lg font-semibold leading-6
              text-slate-900 dark:text-slate-100
              transition-colors
              group-hover:text-brand-text
            "
          >
            <Link
              to={productUrl}
              className="
                after:absolute after:inset-0
                after:rounded-2xl
                focus-visible:outline-none
                focus-visible:after:ring-2
                focus-visible:after:ring-brand
              "
            >
              {productName}
            </Link>
          </h3>

          <p
            className="
              line-clamp-2 min-h-10
              text-sm leading-5
              text-slate-500 dark:text-slate-400
            "
          >
            {product.description}
          </p>
        </div>

        {/* Pharmacy */}
        <PharmacyBadge name={`Farmacia ${product.pharmacy}`} />

        {/* Price and actions */}
        <div
          className="
            mt-auto space-y-4
            border-t border-slate-100 pt-4
            dark:border-slate-800
          "
        >
          <div className="space-y-0.5">
            <p
              className="
                text-xs font-medium
                text-slate-500 dark:text-slate-400
              "
            >
              Precio estimado
            </p>

            <p
              className="
                text-2xl font-bold tracking-tight
                text-slate-900 dark:text-slate-100
              "
            >
              {formatPrice(product.price)}
            </p>

            <p
              className="
                text-xs text-slate-500
                dark:text-slate-400
              "
            >
              Puede variar según tu cobertura.
            </p>
          </div>

          <Button
            type="button"
            disabled={!available}
            onClick={handleAddToCart}
            className="
              relative z-10 h-11 w-full
              cursor-pointer gap-2 rounded-xl

              bg-brand text-white
              hover:bg-brand-hover

              transition-all duration-200
              active:scale-[0.98]

              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <ShoppingCart className="size-4" />

            {available ? "Agregar al carrito" : "No disponible"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
