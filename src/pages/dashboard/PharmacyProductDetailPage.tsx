import { useParams } from "react-router-dom";

import {
  demoProductListings,
  demoProducts,
} from "@/features/catalog/demoProducts";

import { demoPharmacies } from "@/features/pharmacies/demoPharmacies";

import { catalogRoutes } from "@/features/catalog/utils/catalogRoutes";

import { ProductDetailNotFound } from "@/features/catalog/components/ProductDetailNotFound";
import { ProductDetailBreadcrumb } from "@/features/catalog/components/ProductDetailBreadcrumb";
import { ProductDetailImage } from "@/features/catalog/components/ProductDetailImage";
import { ProductDetailInfo } from "@/features/catalog/components/ProductDetailInfo";
import { ProductPurchasePanel } from "@/features/catalog/components/ProductPurchasePanel";
import { ProductPharmacyInfo } from "@/features/catalog/components/ProductPharmacyInfo";
import { ProductSpecifications } from "@/features/catalog/components/ProductSpecifications";
import { ProductCoverageNotice } from "@/features/catalog/components/ProductCoverageNotice";
import { ProductPharmacyComparison } from "@/features/catalog/components/ProductPharmacyComparison";

export default function PharmacyProductDetailPage() {
  const { productId, pharmacyId } = useParams<{
    productId: string;
    pharmacyId: string;
  }>();

  const listing = demoProductListings.find(
    ({ product, availability }) =>
      product.id === productId && availability.pharmacy.id === pharmacyId,
  );

  const pharmacy = demoPharmacies.find((item) => item.id === pharmacyId);

  const demoProduct = demoProducts.find(
    (item) => item.id === productId && item.pharmacyId === pharmacyId,
  );

  if (!listing || !pharmacy || !demoProduct) {
    return (
      <ProductDetailNotFound
        description="Este producto no se encuentra publicado por la farmacia seleccionada."
        backHref={
          pharmacy
            ? catalogRoutes.pharmacy(pharmacy.id)
            : catalogRoutes.products
        }
        backLabel={pharmacy ? "Volver a la farmacia" : "Volver a productos"}
      />
    );
  }

  const { product, availability } = listing;

  const otherPharmacies = demoProductListings
    .filter(
      (item) =>
        item.product.id === product.id &&
        item.availability.pharmacy.id !== pharmacy.id,
    )
    .map((item) => item.availability);

  return (
    <div
      className="
        mx-auto w-full max-w-7xl min-w-0
        space-y-6 pb-8
      "
    >
      <ProductDetailBreadcrumb product={product} pharmacy={pharmacy} />

      {/* Demo notice */}
      <p className="text-xs text-muted-foreground">
        Datos de demostración. Los precios y la disponibilidad son ilustrativos.
      </p>

      {/* Main product */}
      <section
        className="
          grid items-start gap-6
          rounded-3xl border border-slate-200
          bg-white p-4 shadow-sm

          sm:p-6
          lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]
          lg:gap-10 lg:p-8

          dark:border-slate-800
          dark:bg-slate-900
        "
      >
        <ProductDetailImage product={product} />

        <div className="min-w-0 space-y-5">
          <ProductDetailInfo
            product={product}
            available={availability.available}
          />

          <ProductPurchasePanel
            key={availability.listingId}
            product={product}
            availability={availability}
            stock={demoProduct.quantity}
          />
        </div>
      </section>

      {/* Pharmacy */}
      <ProductPharmacyInfo pharmacy={pharmacy} />

      {/* Coverage */}
      <ProductCoverageNotice />

      {/* Specifications */}
      <ProductSpecifications product={product} />

      {/* Other pharmacies */}
      {otherPharmacies.length > 0 && (
        <ProductPharmacyComparison
          key={availability.listingId}
          product={product}
          pharmacies={otherPharmacies}
          title="Otras farmacias que venden este producto"
          description="Consultá otras opciones de precio y disponibilidad."
          showFilters={false}
        />
      )}
    </div>
  );
}
