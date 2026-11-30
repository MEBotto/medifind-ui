import { useOutletContext } from "react-router-dom";

import { Info, PackageSearch, Store } from "lucide-react";

import { ProductListingsGrid } from "@/features/catalog/components/ProductListingsGrid";

import { demoProductListings } from "@/features/catalog/demoProducts";

interface OutletContextType {
  handleAddToCart: () => void;
}

const ProductsPage = () => {
  const { handleAddToCart } = useOutletContext<OutletContextType>();

  const listings = demoProductListings;

  const pharmaciesCount = new Set(
    listings.map(({ availability }) => availability.pharmacy.id),
  ).size;

  return (
    <div className="mx-auto w-full max-w-450 space-y-6 pb-8">
      {/* Page header */}
      <header className="space-y-2">
        <h1
          className="
            text-2xl font-bold tracking-tight
            text-slate-900 sm:text-3xl
            dark:text-slate-100
          "
        >
          Productos
        </h1>

        <p className="text-sm text-muted-foreground sm:text-base">
          Encontrá medicamentos y productos de diferentes farmacias, compará
          precios y consultá disponibilidad.
        </p>
      </header>

      {/* Price information */}
      <div
        className="
          flex items-start gap-3 rounded-xl
          border border-sky-200/70
          bg-sky-50 p-4

          dark:border-sky-900/60
          dark:bg-sky-950/30
        "
      >
        <Info
          className="
            mt-0.5 size-5 shrink-0
            text-brand-text
          "
        />

        <div className="space-y-1">
          <p className="text-sm font-semibold text-brand-text">
            Precios sin cobertura médica
          </p>

          <p
            className="
              text-sm leading-relaxed
              text-slate-600 dark:text-slate-300
            "
          >
            Los precios publicados corresponden al precio de venta al público
            sin descuentos de obra social o prepaga. El importe final puede
            variar según tu cobertura médica.
          </p>
        </div>
      </div>

      {/* Demo notice */}
      <p className="text-xs text-muted-foreground">
        Catálogo de demostración. Los productos, precios y disponibilidades son
        ilustrativos.
      </p>

      {/* Results toolbar */}
      <div
        className="
          flex flex-wrap items-center
          justify-between gap-3
        "
      >
        <div
          role="status"
          className="
            flex flex-wrap items-center
            gap-x-4 gap-y-2
            text-sm text-muted-foreground
          "
        >
          <span className="inline-flex items-center gap-2">
            <PackageSearch className="size-4" />

            <span>
              <strong className="font-semibold text-foreground">
                {listings.length}
              </strong>{" "}
              publicaciones
            </span>
          </span>

          <span className="inline-flex items-center gap-2">
            <Store className="size-4" />

            <span>
              <strong className="font-semibold text-foreground">
                {pharmaciesCount}
              </strong>{" "}
              farmacias
            </span>
          </span>
        </div>
      </div>

      {/* Product listings */}
      <section aria-label="Productos de todas las farmacias">
        <ProductListingsGrid
          listings={listings}
          onAddToCart={handleAddToCart}
          skeletonCount={8}
        />
      </section>
    </div>
  );
};

export default ProductsPage;
