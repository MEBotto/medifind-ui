import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ProductCardSkeleton() {
  return (
    <Card
      aria-hidden="true"
      className="
        h-full min-w-0 gap-0
        overflow-hidden rounded-2xl p-3

        border-slate-200 bg-white shadow-sm

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      {/* Product image */}
      <div
        className="
          relative h-52 overflow-hidden
          rounded-xl bg-slate-50

          dark:bg-slate-800/60
        "
      >
        {/* Category and availability */}
        <div
          className="
            absolute inset-x-0 top-0
            flex justify-between gap-2 p-3
          "
        >
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>

        {/* Image */}
        <div
          className="
            flex h-full items-center justify-center
            px-6 pb-4 pt-12
          "
        >
          <Skeleton className="h-full w-full max-w-48 rounded-lg" />
        </div>
      </div>

      <CardContent
        className="
          flex flex-1 flex-col
          gap-3 px-2 pb-2 pt-4
        "
      >
        {/* Laboratory */}
        <div className="space-y-1">
          <Skeleton className="h-4 w-20" />

          {/* Product name */}
          <div className="flex min-h-12 flex-col gap-2 pt-1">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-2/3" />
          </div>

          {/* Description */}
          <div className="flex min-h-10 flex-col gap-2 pt-1">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </div>

        {/* Pharmacy badge */}
        <Skeleton className="h-7 w-36 rounded-full" />

        {/* Price and actions */}
        <div
          className="
            mt-auto space-y-4
            border-t border-slate-100 pt-4
            dark:border-slate-800
          "
        >
          <div className="space-y-1">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-4 w-4/5" />
          </div>

          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
      </CardContent>
    </Card>
  );
}
