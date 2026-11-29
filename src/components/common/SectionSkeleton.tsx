import { Skeleton } from "@/components/ui/skeleton";

export function SectionSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">Cargando contenido...</span>
      <Skeleton className="h-8 w-48 max-w-full" />
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className="h-24 w-full" />
      ))}
    </div>
  );
}
