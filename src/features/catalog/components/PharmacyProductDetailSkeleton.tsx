import { Skeleton } from "@/components/ui/skeleton";

export function PharmacyProductDetailSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando información del producto"
      className="
        mx-auto w-full max-w-7xl min-w-0
        space-y-6 pb-8
      "
    >
      {/* Breadcrumb */}
      <Skeleton className="h-5 w-80 max-w-full" />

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
        {/* Product image */}
        <div className="space-y-4">
          <Skeleton
            className="
              aspect-square w-full
              rounded-2xl
            "
          />
        </div>

        {/* Product information */}
        <div className="min-w-0 space-y-5">
          <Skeleton className="h-5 w-28" />

          <Skeleton className="h-10 w-4/5" />

          <Skeleton className="h-5 w-1/2" />

          <Skeleton className="h-6 w-32 rounded-full" />

          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />

            <Skeleton className="h-4 w-4/5" />

            <Skeleton className="h-4 w-2/3" />
          </div>

          {/* Price */}
          <div
            className="
              space-y-3 border-t
              border-border pt-5
            "
          >
            <Skeleton className="h-4 w-48" />

            <Skeleton className="h-10 w-40" />

            <Skeleton className="h-4 w-56 max-w-full" />
          </div>

          {/* Quantity selector */}
          <div
            className="
              space-y-4 rounded-2xl
              border border-border p-4
            "
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-20" />

              <Skeleton className="h-10 w-28 rounded-xl" />
            </div>

            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-20" />

              <Skeleton className="h-6 w-24" />
            </div>
          </div>

          {/* Actions */}
          <Skeleton className="h-12 w-full rounded-xl" />

          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      </section>

      {/* Pharmacy information */}
      <section
        className="
          flex items-center gap-4
          rounded-2xl border border-border
          bg-card p-5
        "
      >
        <Skeleton className="size-14 shrink-0 rounded-2xl" />

        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-20" />

          <Skeleton className="h-6 w-48 max-w-full" />

          <Skeleton className="h-4 w-56 max-w-full" />
        </div>

        <Skeleton className="hidden h-10 w-28 rounded-xl sm:block" />
      </section>

      {/* Coverage */}
      <Skeleton className="h-24 rounded-2xl" />

      {/* Specifications */}
      <Skeleton className="h-48 rounded-2xl" />
    </div>
  );
}
