import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface ProductListingCardSkeletonProps {
  showPharmacy?: boolean;
}

export function ProductListingCardSkeleton({
  showPharmacy = true,
}: ProductListingCardSkeletonProps) {
  return (
    <Card
      aria-hidden="true"
      className="
        h-full min-w-0 gap-0
        overflow-hidden rounded-2xl p-2.5

        border-slate-200 bg-white shadow-sm

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      {/* Product image */}
      <div
        className="
          relative h-44 overflow-hidden
          rounded-xl bg-slate-50

          dark:bg-slate-800/60
        "
      >
        {/* Category and availability */}
        <div
          className="
            absolute inset-x-0 top-0
            flex justify-between gap-1.5 p-2
          "
        >
          <Skeleton className="h-4 w-20 rounded-full" />

          <Skeleton className="h-4 w-16 rounded-full" />
        </div>

        {/* Image */}
        <div
          className="
            flex h-full items-center justify-center
            px-4 pb-3 pt-10
          "
        >
          <Skeleton
            className="
              h-full w-full max-w-36 rounded-lg
            "
          />
        </div>
      </div>

      <CardContent
        className="
          flex flex-1 flex-col
          gap-2.5 px-1.5 pb-1.5 pt-3
        "
      >
        {/* Product information */}
        <div className="space-y-1">
          {/* Laboratory */}
          <div className="flex h-4 items-center">
            <Skeleton className="h-3 w-16" />
          </div>

          {/* Product name */}
          <div className="flex min-h-10 flex-col justify-center gap-1.5">
            <Skeleton className="h-4 w-full" />

            <Skeleton className="h-4 w-2/3" />
          </div>

          {/* Presentation */}
          <div className="flex h-5 items-center">
            <Skeleton className="h-3 w-3/4" />
          </div>
        </div>

        {/* Pharmacy information */}
        {showPharmacy && (
          <div
            className="
              flex min-h-6 flex-wrap
              items-center gap-x-2 gap-y-1
            "
          >
            <Skeleton className="h-5 w-28 rounded-full" />

            <Skeleton className="h-3 w-10" />
          </div>
        )}

        {/* Price and actions */}
        <div
          className="
            mt-auto space-y-3
            border-t border-slate-100 pt-3
            dark:border-slate-800
          "
        >
          <div className="space-y-0.5">
            <div className="flex h-4 items-center">
              <Skeleton className="h-3 w-24" />
            </div>

            <div className="flex h-7 items-center">
              <Skeleton className="h-6 w-24" />
            </div>

            <div className="flex h-4 items-center">
              <Skeleton className="h-3 w-full" />
            </div>
          </div>

          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      </CardContent>
    </Card>
  );
}
