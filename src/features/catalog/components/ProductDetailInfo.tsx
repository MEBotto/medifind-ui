import { CircleCheck, CircleX } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { getProductName } from "../utils/getProductName";

import type { CatalogProduct } from "../catalogApi";

interface ProductDetailInfoProps {
  product: CatalogProduct;
  available?: boolean;
}

export function ProductDetailInfo({
  product,
  available,
}: ProductDetailInfoProps) {
  return (
    <div className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {product.category && (
          <Badge
            variant="outline"
            className="
              rounded-full border-transparent
              bg-brand-soft px-3 py-1
              font-medium text-brand-text
            "
          >
            {product.category.name}
          </Badge>
        )}

        {typeof available === "boolean" && (
          <Badge
            variant="outline"
            className={
              available
                ? `
                  gap-1.5 rounded-full
                  border-emerald-200 bg-emerald-50
                  px-3 py-1 text-emerald-700
                  dark:border-emerald-900
                  dark:bg-emerald-950/60
                  dark:text-emerald-400
                `
                : `
                  gap-1.5 rounded-full
                  border-slate-200 bg-slate-100
                  px-3 py-1 text-slate-600
                  dark:border-slate-700
                  dark:bg-slate-800
                  dark:text-slate-400
                `
            }
          >
            {available ? (
              <CircleCheck className="size-3.5!" />
            ) : (
              <CircleX className="size-3.5!" />
            )}

            {available ? "Disponible" : "Sin stock"}
          </Badge>
        )}
      </div>

      {product.laboratory && (
        <p
          className="
            text-xs font-semibold uppercase
            tracking-widest text-muted-foreground
          "
        >
          {product.laboratory.name}
        </p>
      )}

      <h1
        className="
          wrap-break-word text-2xl font-bold
          tracking-tight text-slate-900

          sm:text-3xl lg:text-4xl
          dark:text-slate-100
        "
      >
        {getProductName(product)}
      </h1>

      {product.presentation && (
        <p className="text-sm text-muted-foreground sm:text-base">
          {product.presentation}
        </p>
      )}
    </div>
  );
}
