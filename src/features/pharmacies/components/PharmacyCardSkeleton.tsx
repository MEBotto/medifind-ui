import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function PharmacyCardSkeleton() {
  return (
    <Card
      aria-hidden="true"
      className="
        h-full gap-0 rounded-2xl
        border-slate-200 bg-white py-0

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <CardContent className="flex h-full flex-col gap-4 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Skeleton
            className="
              size-12 shrink-0 rounded-xl bg-muted
            "
          />

          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-4/5 bg-muted" />

            <Skeleton className="h-3 w-16 bg-muted" />
          </div>
        </div>

        <Skeleton className="h-4 w-3/4 bg-muted" />

        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-20 rounded-full bg-muted" />

          <Skeleton className="h-3 w-20 bg-muted" />
        </div>

        <div
          className="
            mt-auto flex items-center justify-between
            border-t border-slate-100 pt-3
            dark:border-slate-800
          "
        >
          <Skeleton className="h-4 w-24 bg-muted" />

          <Skeleton className="size-4 bg-muted" />
        </div>
      </CardContent>
    </Card>
  );
}
