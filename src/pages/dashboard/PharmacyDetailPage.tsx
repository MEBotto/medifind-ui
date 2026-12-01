import { Link, useParams } from "react-router-dom";

import { ArrowLeft, ChevronRight } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";

import { useGetPublicPharmacyQuery } from "@/features/pharmacies/publicPharmacyApi";

import { mapPublicPharmacy } from "@/features/pharmacies/utils/mapPublicPharmacy";

import { PharmacyDetailHeader } from "@/features/pharmacies/components/PharmacyDetailHeader";
import { PharmacyNotFound } from "@/features/pharmacies/components/PharmacyNotFound";

import { ProductDetailError } from "@/features/catalog/components/ProductDetailError";

import PharmacyProductsPage from "./PharmacyProductsPage";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function PharmacyDetailSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando farmacia"
      className="
        mx-auto w-full max-w-450
        min-w-0 space-y-8 pb-8
      "
    >
      {/* Breadcrumb */}
      <Skeleton className="h-5 w-64 max-w-full" />

      {/* Pharmacy header */}
      <section
        className="
          space-y-5 rounded-3xl
          border border-border bg-card p-6
        "
      >
        <div className="flex items-center gap-4">
          <Skeleton className="size-20 shrink-0 rounded-2xl" />

          <div className="flex-1 space-y-3">
            <Skeleton className="h-8 w-64 max-w-full" />

            <Skeleton className="h-4 w-48 max-w-full" />

            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-20 rounded-xl" />
          ))}
        </div>
      </section>

      {/* Products title */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-64 max-w-full" />

        <Skeleton className="h-4 w-80 max-w-full" />
      </div>

      {/* Search */}
      <Skeleton className="h-12 w-full rounded-xl" />

      {/* Catalog */}
      <div
        className="
          grid gap-6
          lg:grid-cols-[260px_minmax(0,1fr)]
        "
      >
        <Skeleton className="hidden h-96 rounded-2xl lg:block" />

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-72 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function PharmacyDetailPage() {
  const { pharmacyId } = useParams<{
    pharmacyId: string;
  }>();

  const isValidPharmacyId = Boolean(pharmacyId && UUID_REGEX.test(pharmacyId));

  const {
    currentData: pharmacyResponse,

    isLoading,
    isFetching,

    isError,
    error,

    refetch,
  } = useGetPublicPharmacyQuery(pharmacyId ?? "", {
    skip: !isValidPharmacyId,

    refetchOnMountOrArgChange: true,

    pollingInterval: 60_000,

    skipPollingIfUnfocused: true,
  });

  // Invalid pharmacy ID

  if (!isValidPharmacyId) {
    return <PharmacyNotFound />;
  }

  // Loading state

  if (!pharmacyResponse && (isLoading || isFetching)) {
    return <PharmacyDetailSkeleton />;
  }

  // Request error

  if (isError && !pharmacyResponse) {
    const isNotFound = error && "status" in error && error.status === 404;

    if (isNotFound) {
      return <PharmacyNotFound />;
    }

    return (
      <ProductDetailError
        title="No pudimos cargar la farmacia"
        description="Ocurrió un error al consultar la información de esta farmacia."
        onRetry={() => void refetch()}
        isRetrying={isFetching}
      />
    );
  }

  if (!pharmacyResponse) {
    return <PharmacyNotFound />;
  }

  // Adapt API response

  const pharmacy = mapPublicPharmacy(pharmacyResponse);

  const productsCount = pharmacyResponse.productsCount;

  return (
    <div
      className="
        mx-auto w-full max-w-450
        min-w-0 space-y-8 pb-8
      "
    >
      {/* Navigation */}
      <nav
        aria-label="Ruta de navegación"
        className="flex flex-wrap items-center gap-2 text-sm"
      >
        <Link
          to="/dashboard/pharmacies"
          className="
            group inline-flex items-center gap-2
            rounded-md font-medium
            text-brand-text transition-colors

            hover:underline

            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-brand/30
          "
        >
          <ArrowLeft
            className="
              size-4 transition-transform
              group-hover:-translate-x-0.5
              motion-reduce:transition-none
            "
          />
          Farmacias
        </Link>

        <ChevronRight
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />

        <span aria-current="page" className="text-muted-foreground">
          {pharmacy.name}
        </span>
      </nav>

      {/* Pharmacy information */}
      <PharmacyDetailHeader pharmacy={pharmacy} productsCount={productsCount} />

      {/* Pharmacy products */}
      <PharmacyProductsPage key={pharmacy.id} pharmacy={pharmacy} />
    </div>
  );
}
