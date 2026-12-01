import { useParams } from "react-router-dom";

import {
  demoCatalogProducts,
  demoProductListings,
} from "@/features/catalog/demoProducts";

import { ProductDetailNotFound } from "@/features/catalog/components/ProductDetailNotFound";
import { ProductDetailBreadcrumb } from "@/features/catalog/components/ProductDetailBreadcrumb";
import { ProductDetailInfo } from "@/features/catalog/components/ProductDetailInfo";
import { ProductImage } from "@/features/catalog/components/ProductImage";
import { ProductPriceSummary } from "@/features/catalog/components/ProductPriceSummary";
import { ProductPharmacyComparison } from "@/features/catalog/components/ProductPharmacyComparison";
import { ProductCoverageNotice } from "@/features/catalog/components/ProductCoverageNotice";
import { ProductSpecifications } from "@/features/catalog/components/ProductSpecifications";

import { getProductName } from "@/features/catalog/utils/getProductName";

import { priceToCents } from "@/features/cart/priceToCents";

import { formatPriceFromCents } from "@/lib/formatters";

export default function ProductDetailPage() {
  const { productId } = useParams<{
    productId: string;
  }>();

  const product = demoCatalogProducts.find((item) => item.id === productId);

  if (!product) {
    return <ProductDetailNotFound />;
  }

  const pharmacies = demoProductListings
    .filter((item) => item.product.id === product.id)
    .map((item) => item.availability);

  const availablePharmacies = pharmacies.filter((item) => item.available);

  const availableCount = new Set(
    availablePharmacies.map((item) => item.pharmacy.id),
  ).size;

  const prices = availablePharmacies
    .map((item) => priceToCents(item.price))
    .filter((price): price is number => price !== null);

  const minPrice = prices.length > 0 ? Math.min(...prices) : null;

  return (
    <div
      className="
        mx-auto w-full max-w-7xl min-w-0
        space-y-6 pb-8
      "
    >
      <ProductDetailBreadcrumb product={product} />

      <p className="text-xs text-muted-foreground">
        Datos de demostración. Los precios y la disponibilidad son ilustrativos.
      </p>

      {/* Product summary */}
      <section
        className="
          grid items-center gap-6
          rounded-3xl border border-slate-200
          bg-white p-5 shadow-sm

          sm:p-7
          md:grid-cols-[280px_minmax(0,1fr)]
          lg:grid-cols-[320px_minmax(0,1fr)]
          lg:gap-8

          dark:border-slate-800
          dark:bg-slate-900
        "
      >
        <ProductImage
          image={product.image}
          name={getProductName(product)}
          loading="eager"
          className="h-56 rounded-2xl p-6 sm:h-64"
        />

        <div className="min-w-0 space-y-5">
          <ProductDetailInfo product={product} />

          <div
            className="
              space-y-2 border-t
              border-slate-200 pt-5
              dark:border-slate-800
            "
          >
            <p className="text-sm text-muted-foreground">Precio desde</p>

            <p
              className="
                text-3xl font-bold tracking-tight
                text-brand-text sm:text-4xl
              "
            >
              {minPrice !== null
                ? formatPriceFromCents(minPrice)
                : "Consultar precio"}
            </p>

            <p className="text-xs text-muted-foreground">
              Precio de venta al público sin cobertura médica.
            </p>

            <p
              className={
                availableCount > 0
                  ? "text-sm font-medium text-emerald-600 dark:text-emerald-400"
                  : "text-sm font-medium text-muted-foreground"
              }
            >
              {availableCount > 0
                ? `Disponible en ${availableCount} ${
                    availableCount === 1 ? "farmacia" : "farmacias"
                  }`
                : "Sin disponibilidad informada"}
            </p>
          </div>
        </div>
      </section>

      {/* Price statistics */}
      <ProductPriceSummary pharmacies={pharmacies} />

      {/* Coverage information */}
      <ProductCoverageNotice />

      {/* Pharmacy comparison */}
      <ProductPharmacyComparison
        key={product.id}
        product={product}
        pharmacies={pharmacies}
      />

      {/* Product information */}
      <ProductSpecifications product={product} />
    </div>
  );
}
