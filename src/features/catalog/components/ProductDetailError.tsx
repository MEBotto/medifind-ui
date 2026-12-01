import { AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ProductDetailErrorProps {
  title?: string;
  description?: string;
  onRetry: () => void;
  isRetrying?: boolean;
}

export function ProductDetailError({
  title = "No pudimos cargar el producto",
  description = "Ocurrió un error al consultar la información. Intentá nuevamente.",
  onRetry,
  isRetrying = false,
}: ProductDetailErrorProps) {
  return (
    <div
      role="alert"
      className="
        flex flex-col items-center gap-4
        rounded-2xl border border-border
        bg-card px-6 py-12 text-center
      "
    >
      <div
        className="
          flex size-14 items-center
          justify-center rounded-full
          bg-destructive/10 text-destructive
        "
      >
        <AlertCircle className="size-7" />
      </div>

      <div className="space-y-1">
        <h2 className="text-lg font-semibold">{title}</h2>

        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onRetry}
        disabled={isRetrying}
        className="cursor-pointer gap-2"
      >
        <RefreshCw className={isRetrying ? "size-4 animate-spin" : "size-4"} />

        {isRetrying ? "Reintentando..." : "Reintentar"}
      </Button>
    </div>
  );
}
