import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type PageLoaderProps = {
  fullScreen?: boolean;
  label?: string;
  className?: string;
};

export function PageLoader({
  fullScreen = false,
  label = "Cargando...",
  className,
}: PageLoaderProps) {
  return (
    <div role="status" className={cn("flex flex-col items-center justify-center gap-3 text-muted-foreground", fullScreen ? "min-h-dvh" : "min-h-48", className)}>
      <LoaderCircle aria-hidden="true" className="size-8 text-sky-500 motion-safe:animate-spin" />
      <span>{label}</span>
    </div>
  );
}
