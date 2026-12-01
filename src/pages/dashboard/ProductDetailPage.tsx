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

import { LocationSearchBanner } from "@/features/location/components/LocationSearchBanner";

import { useLocation } from "@/features/location/hooks/useLocation";
import { useProductPharmacies } from "@/features/catalog/hooks/useProductPharmacies";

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

  // Global location

  const { locationParams } = useLocation();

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

  const canFetchOffers = isValidProductId && Boolean(product);

  // Pharmacy comparison

  const {
    pharmacies,

    total: availableCount,

    hasMorePharmacies,

    sort,
    setSort,

    isLocationEnabled,
    radiusKm,

    isFetching: isFetchingPharmacies,

    isInitialLoading: isLoadingOffers,

    hasError: hasOffersError,

    refetch: refetchPharmacies,
  } = useProductPharmacies({
    productId,

    enabled: canFetchOffers,
  });

  // Independent price statistics query.
  // RTK Query shares the cache when the comparison
  // uses the same query parameters.

  const {
    currentData: priceSummaryResponse,

    isLoading: isLoadingPriceSummary,
    isFetching: isFetchingPriceSummary,

    isError: isPriceSummaryError,

    refetch: refetchPriceSummary,
  } = useGetProductPharmaciesQuery(
    {
      productId: productId ?? "",

      ...locationParams,

      orderBy: "price",
      order: "ASC",

      page: 1,
      limit: 50,
    },
    {
      skip: !canFetchOffers,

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

  // Price statistics

  const priceSummaryPharmacies = priceSummaryResponse?.pharmacies ?? [];

  const priceSummaryTotal = priceSummaryResponse?.pagination.total ?? 0;

  const loadingPriceSummary =
    !priceSummaryResponse && (isLoadingPriceSummary || isFetchingPriceSummary);

  const hasPriceSummaryError = isPriceSummaryError && !priceSummaryResponse;

  const hasCompletePriceSummary =
    priceSummaryResponse !== undefined &&
    priceSummaryTotal <= priceSummaryPharmacies.length;

  const prices = priceSummaryPharmacies
    .filter((item) => item.available)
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
            <p className="text-sm text-muted-foreground">
              {isLocationEnabled ? "Precio desde cerca de vos" : "Precio desde"}
            </p>

            {loadingPriceSummary ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-40" />

                <Skeleton className="h-4 w-56 max-w-full" />
              </div>
            ) : hasPriceSummaryError ? (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  No pudimos consultar los precios.
                </p>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void refetchPriceSummary()}
                  className="cursor-pointer gap-2"
                >
                  <RefreshCw className="size-4" />
                  Reintentar
                </Button>
              </div>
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
                    : priceSummaryTotal > 0
                      ? "Consultar precio"
                      : "Sin disponibilidad"}
                </p>

                <p className="text-xs text-muted-foreground">
                  Precio de venta al público sin cobertura médica.
                </p>

                <p
                  className={
                    priceSummaryTotal > 0
                      ? "text-sm font-medium text-emerald-600 dark:text-emerald-400"
                      : "text-sm font-medium text-muted-foreground"
                  }
                >
                  {priceSummaryTotal > 0
                    ? `Disponible en ${priceSummaryTotal} ${
                        priceSummaryTotal === 1 ? "farmacia" : "farmacias"
                      }${isLocationEnabled ? ` dentro de ${radiusKm} km` : ""}`
                    : isLocationEnabled
                      ? `Sin disponibilidad dentro de ${radiusKm} km`
                      : "Sin disponibilidad informada"}
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Price statistics */}
      {loadingPriceSummary ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : !hasPriceSummaryError &&
        hasCompletePriceSummary &&
        priceSummaryPharmacies.length > 0 ? (
        <ProductPriceSummary pharmacies={priceSummaryPharmacies} />
      ) : null}

      {/* Coverage information */}
      <ProductCoverageNotice />

      {/* Location search */}
      <LocationSearchBanner />

      {/* Pharmacy comparison */}
      {isLoadingOffers ? (
        <section aria-busy="true" className="space-y-3">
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
            hasLocation={isLocationEnabled}
            radiusKm={radiusKm}
            sort={sort}
            onSortChange={setSort}
            isFetching={isFetchingPharmacies}
            hasMorePharmacies={hasMorePharmacies}
          />
        </>
      )}

      {/* Product information */}
      <ProductSpecifications product={product} />
    </div>
  );
}
