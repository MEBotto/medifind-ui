import { ClipboardList } from "lucide-react";

import type { CatalogProduct } from "../catalogApi";

interface ProductSpecificationsProps {
  product: CatalogProduct;
}

export function ProductSpecifications({ product }: ProductSpecificationsProps) {
  const specifications = [
    {
      label: "Nombre",
      value: product.name,
    },
    {
      label: "Laboratorio",
      value: product.laboratory?.name,
    },
    {
      label: "Categoría",
      value: product.category?.name,
    },
    {
      label: "Concentración / contenido",
      value:
        product.dose !== null
          ? `${product.dose} ${product.unit ?? ""}`.trim()
          : null,
    },
    {
      label: "Presentación",
      value: product.presentation,
    },
    {
      label: "Código de barras",
      value: product.barcode,
    },
  ].filter(({ value }) => Boolean(value));

  return (
    <section
      className="
        space-y-6 rounded-2xl border
        border-slate-200 bg-white p-5
        shadow-sm sm:p-7

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <div className="flex items-center gap-3">
        <div
          className="
            flex size-11 shrink-0 items-center
            justify-center rounded-xl
            bg-brand-soft text-brand-text
          "
        >
          <ClipboardList className="size-5" />
        </div>

        <div>
          <h2 className="text-lg font-semibold">Información del producto</h2>

          <p className="text-sm text-muted-foreground">
            Descripción y características generales.
          </p>
        </div>
      </div>

      {product.description && (
        <div className="space-y-2">
          <h3 className="text-base font-semibold">Descripción</h3>

          <p
            className="
              whitespace-pre-line text-sm
              leading-relaxed text-muted-foreground
            "
          >
            {product.description}
          </p>
        </div>
      )}

      {specifications.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-base font-semibold">Características</h3>

          <dl
            className="
              overflow-hidden rounded-xl border
              border-slate-200 dark:border-slate-800
            "
          >
            {specifications.map(({ label, value }) => (
              <div
                key={label}
                className="
                  grid grid-cols-2 gap-4 px-4 py-3.5
                  text-sm

                  odd:bg-slate-50
                  even:bg-white

                  dark:odd:bg-slate-800/50
                  dark:even:bg-slate-900
                "
              >
                <dt className="text-muted-foreground">{label}</dt>

                <dd className="wrap-break-word font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}
