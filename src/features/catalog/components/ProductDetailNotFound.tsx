import { Link } from "react-router-dom";
import { PackageSearch, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

import { catalogRoutes } from "../utils/catalogRoutes";

interface ProductDetailNotFoundProps {
  title?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
}

export function ProductDetailNotFound({
  title = "Producto no encontrado",
  description = "El producto que estás buscando no existe o ya no se encuentra publicado.",
  backHref = catalogRoutes.products,
  backLabel = "Volver a productos",
}: ProductDetailNotFoundProps) {
  return (
    <section
      className="
        flex min-h-100 flex-col
        items-center justify-center gap-5
        rounded-3xl border border-dashed
        border-slate-200 bg-white
        px-6 py-12 text-center

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <div
        className="
          flex size-20 items-center justify-center
          rounded-2xl bg-brand-soft text-brand-text
        "
      >
        <PackageSearch className="size-10" />
      </div>

      <div className="max-w-md space-y-2">
        <h1 className="text-xl font-semibold sm:text-2xl">{title}</h1>

        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      <Button
        asChild
        className="
          h-11 gap-2 rounded-xl px-5
          bg-brand text-brand-foreground
          hover:bg-brand-hover
        "
      >
        <Link to={backHref}>
          <ArrowLeft className="size-4" />
          {backLabel}
        </Link>
      </Button>
    </section>
  );
}
