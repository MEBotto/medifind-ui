import { useOutletContext } from "react-router-dom";

import { ProductCatalog } from "@/features/catalog/components/ProductCatalog";

import { demoProductListings } from "@/features/catalog/demoProducts";

interface OutletContextType {
  handleAddToCart: () => void;
}

export default function ProductsPage() {
  const { handleAddToCart } = useOutletContext<OutletContextType>();

  return (
    <div className="mx-auto w-full max-w-450 min-w-0 space-y-6 pb-8">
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

      {/* Products catalog */}
      <ProductCatalog
        mode="global"
        listings={demoProductListings}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
}
