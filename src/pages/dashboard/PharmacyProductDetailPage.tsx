import { useParams } from "react-router-dom";

import { Skeleton } from "@/components/ui/skeleton";

import {
  useGetPharmacyListingDetailQuery,
  type ProductAvailability,
} from "@/features/catalog/catalogApi";

import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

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
import { ProductDetailError } from "@/features/catalog/components/ProductDetailError";
import { PharmacyProductDetailSkeleton } from "@/features/catalog/components/PharmacyProductDetailSkeleton";

import { LocationSearchBanner } from "@/features/location/components/LocationSearchBanner";

import { useProductPharmacies } from "@/features/catalog/hooks/useProductPharmacies";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function PharmacyProductDetailPage() {
  const { productId, pharmacyId } = useParams<{
    productId: string;
    pharmacyId: string;
  }>();

  const isValidProductId = Boolean(productId && UUID_REGEX.test(productId));

  const isValidPharmacyId = Boolean(pharmacyId && UUID_REGEX.test(pharmacyId));

  const hasValidParams = isValidProductId && isValidPharmacyId;

  // Get specific pharmacy listing.
  // This query is independent of the user's location.

  const {
    currentData: listing,

    isLoading: isLoadingListing,
    isFetching: isFetchingListing,

    isError: isListingError,
    error: listingError,

    refetch: refetchListing,
  } = useGetPharmacyListingDetailQuery(
    {
      productId: productId ?? "",
      pharmacyId: pharmacyId ?? "",
    },
    {
      skip: !hasValidParams,

      refetchOnMountOrArgChange: true,
    },
  );

  // Get other pharmacies offering the product.
  // These results respect the global location.

  const {
    pharmacies: otherPharmacies,

    allPharmacies,

    hasMorePharmacies: hasMoreOffers,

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

    enabled: hasValidParams && Boolean(listing),

    excludePharmacyId: pharmacyId,
  });

  // Invalid route parameters

  if (!hasValidParams) {
    return (
      <ProductDetailNotFound
        description="La publicación solicitada no es válida."
        backHref={catalogRoutes.products}
        backLabel="Volver a productos"
      />
    );
  }

  // Listing loading state

  if (!listing && (isLoadingListing || isFetchingListing)) {
    return <PharmacyProductDetailSkeleton />;
  }

  // Listing request error

  if (isListingError && !listing) {
    const isNotFound =
      listingError && "status" in listingError && listingError.status === 404;

    if (isNotFound) {
      return (
        <ProductDetailNotFound
          description="Este producto no se encuentra publicado por la farmacia seleccionada."
          backHref={catalogRoutes.product(productId!)}
          backLabel="Ver otras farmacias"
        />
      );
    }

    return (
      <ProductDetailError
        title="No pudimos cargar la publicación"
        description="Ocurrió un error al consultar el producto de esta farmacia."
        onRetry={() => void refetchListing()}
        isRetrying={isFetchingListing}
      />
    );
  }

  // Listing not found

  if (!listing) {
    return (
      <ProductDetailNotFound
        description="No encontramos la publicación solicitada."
        backHref={catalogRoutes.products}
        backLabel="Volver a productos"
      />
    );
  }

  const { product } = listing;

  // Resolve current pharmacy distance when available

  const currentPharmacyDistance = isLocationEnabled
    ? (allPharmacies.find((item) => item.pharmacy.id === listing.pharmacy.id)
        ?.distanceKm ?? null)
    : null;

  // Adapt listing detail to shared availability type

  const availability: ProductAvailability = {
    listingId: listing.listingId,

    pharmacy: {
      id: listing.pharmacy.id,
      name: listing.pharmacy.name,
      address: listing.pharmacy.address,
      phone: listing.pharmacy.phone,
      lat: listing.pharmacy.lat,
      lng: listing.pharmacy.lng,
    },

    price: listing.price,

    available: listing.available,

    updatedAt: listing.updatedAt,

    distanceKm: currentPharmacyDistance,
  };

  // Adapt pharmacy to shared UI type

  const pharmacy: PharmacyCardData = {
    id: listing.pharmacy.id,

    name: listing.pharmacy.name,

    address: listing.pharmacy.address,
    phone: listing.pharmacy.phone,

    lat: listing.pharmacy.lat,
    lng: listing.pharmacy.lng,

    distanceKm: currentPharmacyDistance,

    isOpen: null,
    hoursLabel: null,
  };

  return (
    <div
      className="
        mx-auto w-full max-w-7xl min-w-0
        space-y-6 pb-8
      "
    >
      <ProductDetailBreadcrumb product={product} pharmacy={pharmacy} />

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
          />
        </div>
      </section>

      {/* Pharmacy information */}
      <ProductPharmacyInfo pharmacy={pharmacy} />

      {/* Medical coverage */}
      <ProductCoverageNotice />

      {/* Product specifications */}
      <ProductSpecifications product={product} />

      {/* Location search for alternative pharmacies */}
      <div className="space-y-2">
        <LocationSearchBanner />

        <p className="px-1 text-xs text-muted-foreground">
          La ubicación se utiliza para buscar otras farmacias. No modifica la
          publicación que estás consultando.
        </p>
      </div>

      {/* Other pharmacies */}
      {isLoadingOffers ? (
        <section aria-busy="true" className="space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-7 w-80 max-w-full" />

            <Skeleton className="h-4 w-64 max-w-full" />
          </div>

          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-2xl" />
          ))}
        </section>
      ) : hasOffersError ? (
        <ProductDetailError
          title="No pudimos consultar otras farmacias"
          description="Podés seguir consultando esta publicación o reintentar la búsqueda."
          onRetry={() => void refetchPharmacies()}
          isRetrying={isFetchingPharmacies}
        />
      ) : (
        <>
          {hasMoreOffers && (
            <p className="text-sm text-muted-foreground">
              Mostrando una selección de las farmacias disponibles.
            </p>
          )}

          <ProductPharmacyComparison
            key={availability.listingId}
            product={product}
            pharmacies={otherPharmacies}
            title="Otras farmacias que venden este producto"
            description="Consultá otras opciones de precio y disponibilidad."
            showFilters
            hasLocation={isLocationEnabled}
            radiusKm={radiusKm}
            sort={sort}
            onSortChange={setSort}
            isFetching={isFetchingPharmacies}
            hasMorePharmacies={hasMoreOffers}
          />
        </>
      )}
    </div>
  );
}
  