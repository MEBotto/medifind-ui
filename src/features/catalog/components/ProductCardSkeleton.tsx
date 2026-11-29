import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ProductCardSkeleton() {
  return (
    <Card aria-hidden="true">
      <CardHeader><Skeleton className="mx-auto size-50 md:size-55" /></CardHeader>
      <CardContent className="space-y-3">
        <Skeleton className="h-15 w-full" />
        <Skeleton className="h-15 w-full" />
        <Skeleton className="h-7 w-2/3" />
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="mt-4 h-9 w-full" />
      </CardContent>
    </Card>
  );
}
