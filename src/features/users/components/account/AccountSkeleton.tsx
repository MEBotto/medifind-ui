import { Card, CardContent } from "@/components/ui/card";

import { Skeleton } from "@/components/ui/skeleton";

export function AccountSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando información de la cuenta"
      className="
        flex w-full min-w-0
        flex-col items-start gap-6
        lg:flex-row
      "
    >
      <Card
        className="
          w-full shrink-0 gap-0 overflow-hidden

          rounded-2xl border-slate-200
          bg-white py-0

          lg:w-75 xl:w-85

          dark:border-slate-800
          dark:bg-slate-900
        "
      >
        <Skeleton className="h-28 rounded-none" />

        <CardContent className="relative flex flex-col items-center gap-5 px-6 pb-6">
          <Skeleton
            className="
              -mt-14 size-28 rounded-full
              border-4 border-white

              dark:border-slate-900
            "
          />

          <Skeleton className="h-10 w-full rounded-xl" />

          <Skeleton className="h-6 w-36" />

          <Skeleton className="h-6 w-20 rounded-full" />

          <Skeleton className="mt-4 h-4 w-32" />
        </CardContent>
      </Card>

      <div className="w-full min-w-0 flex-1 space-y-6">
        <Card
          className="
            gap-0 rounded-2xl
            border-slate-200 bg-white py-0

            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <div
            className="
              flex items-center gap-3
              border-b border-slate-100 p-6

              dark:border-slate-800
            "
          >
            <Skeleton className="size-12 rounded-2xl" />

            <div className="space-y-2">
              <Skeleton className="h-5 w-40" />

              <Skeleton className="h-4 w-32" />
            </div>
          </div>

          <CardContent className="p-6">
            <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-28 rounded-xl" />
              ))}
            </div>
          </CardContent>
        </Card>

        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    </div>
  );
}
