import { useParams } from "react-router-dom";

import { AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  useGetCatalogProductQuery,
  useGetProductPharmaciesQuery,
} from "@/features/catalog/catalogApi";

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

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function ProductDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-8">
      <Skeleton className="h-5 w-64 max-w-full" />

      <section
        className="
          grid items-center gap-6
          rounded-3xl border border-border
          bg-card p-5 shadow-sm

          sm:p-7
          md:grid-cols-[280px_minmax(0,1fr)]
          lg:grid-cols-[320px_minmax(0,1fr)]
          lg:gap-8
        "
      >
        <Skeleton className="h-56 rounded-2xl sm:h-64" />

        <div className="space-y-5">
          <Skeleton className="h-5 w-32" />

          <Skeleton className="h-9 w-3/4" />

          <Skeleton className="h-5 w-1/2" />

          <Skeleton className="h-16 w-full" />

          <div className="space-y-3 border-t pt-5">
            <Skeleton className="h-4 w-24" />

            <Skeleton className="h-10 w-40" />

            <Skeleton className="h-4 w-56 max-w-full" />
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-2xl" />
        ))}
      </div>

      <Skeleton className="h-24 rounded-2xl" />

      <div className="space-y-3">
        <Skeleton className="h-7 w-64 max-w-full" />

        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-32 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

interface ProductDetailErrorProps {
  title?: string;
  description?: string;
  onRetry: () => void;
}

function ProductDetailError({
  title = "No pudimos cargar el producto",
  description = "Ocurrió un error al consultar la información. Intentá nuevamente.",
  onRetry,
}: ProductDetailErrorProps) {
  return (
    <div
      role="alert"
      className="
        flex flex-col items-center gap-4
        rounded-2xl border border-border
        bg-card px-6 py-12 text-center
      "
    >
      <div
        className="
          flex size-14 items-center justify-center
          rounded-full bg-destructive/10
          text-destructive
        "
      >
        <AlertCircle className="size-7" />
      </div>

      <div className="space-y-1">
        <h2 className="text-lg font-semibold">{title}</h2>

        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onRetry}
        className="cursor-pointer gap-2"
      >
        <RefreshCw className="size-4" />
        Reintentar
      </Button>
    </div>
  );
}

export default function ProductDetailPage() {
  const { productId } = useParams<{
    productId: string;
  }>();

  const isValidProductId = Boolean(productId && UUID_REGEX.test(productId));

  // Product information

  const {
    currentData: product,
    isLoading: isLoadingProduct,
    isFetching: isFetchingProduct,
    isError: isProductError,
    error: productError,
    refetch: refetchProduct,
  } = useGetCatalogProductQuery(productId ?? "", {
    skip: !isValidProductId,
    refetchOnMountOrArgChange: true,
  });

  // Pharmacies offering this product

  const {
    currentData: pharmaciesResponse,
    isLoading: isLoadingPharmacies,
    isFetching: isFetchingPharmacies,
    isError: isPharmaciesError,
    refetch: refetchPharmacies,
  } = useGetProductPharmaciesQuery(
    {
      productId: productId ?? "",
      orderBy: "price",
      order: "ASC",
      page: 1,
      limit: 50,
    },
    {
      skip: !isValidProductId || !product,
      refetchOnMountOrArgChange: true,
    },
  );

  // Invalid product ID

  if (!isValidProductId) {
    return <ProductDetailNotFound />;
  }

  // Product loading

  if (!product && (isLoadingProduct || isFetchingProduct)) {
    return <ProductDetailSkeleton />;
  }

  // Product request error

  if (isProductError && !product) {
    const isNotFound =
      productError && "status" in productError && productError.status === 404;

    if (isNotFound) {
      return <ProductDetailNotFound />;
    }

    return <ProductDetailError onRetry={() => void refetchProduct()} />;
  }

  if (!product) {
    return <ProductDetailNotFound />;
  }

  // Pharmacy availability

  const pharmacies = pharmaciesResponse?.pharmacies ?? [];

  const isLoadingOffers =
    !pharmaciesResponse && (isLoadingPharmacies || isFetchingPharmacies);

  const hasOffersError = isPharmaciesError && !pharmaciesResponse;

  const availablePharmacies = pharmacies.filter((item) => item.available);

  const availableCount = pharmaciesResponse?.pagination.total ?? 0;

  const prices = availablePharmacies
    .map((item) => priceToCents(item.price))
    .filter((price): price is number => price !== null);

  const minPrice = prices.length > 0 ? Math.min(...prices) : null;

  const hasMorePharmacies = availableCount > pharmacies.length;

  return (
    <div
      className="
        mx-auto w-full max-w-7xl min-w-0
        space-y-6 pb-8
      "
    >
      <ProductDetailBreadcrumb product={product} />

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

            {isLoadingOffers ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-40" />

                <Skeleton className="h-4 w-56 max-w-full" />
              </div>
            ) : hasOffersError ? (
              <p className="text-sm text-muted-foreground">
                No pudimos consultar los precios.
              </p>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>
      </section>

      {/* Price statistics */}
      {isLoadingOffers ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : !hasOffersError && !hasMorePharmacies ? (
        <ProductPriceSummary pharmacies={pharmacies} />
      ) : null}

      {/* Coverage information */}
      <ProductCoverageNotice />

      {/* Pharmacy comparison */}
      {isLoadingOffers ? (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold sm:text-2xl">
            Compará precios entre farmacias
          </h2>

          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-2xl" />
          ))}
        </section>
      ) : hasOffersError ? (
        <ProductDetailError
          title="No pudimos cargar las farmacias"
          description="No fue posible consultar los precios y la disponibilidad."
          onRetry={() => void refetchPharmacies()}
        />
      ) : (
        <>
          {hasMorePharmacies && (
            <p className="text-sm text-muted-foreground">
              Mostrando {pharmacies.length} de {availableCount} farmacias
              disponibles.
            </p>
          )}

          <ProductPharmacyComparison
            key={product.id}
            product={product}
            pharmacies={pharmacies}
          />
        </>
      )}

      {/* Product information */}
      <ProductSpecifications product={product} />
    </div>
  );
}
