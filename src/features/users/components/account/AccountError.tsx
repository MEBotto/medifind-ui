import { AlertCircle, RefreshCw } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
export function AccountError({
  onRetry,
  isRetrying = false,
}: {
  onRetry: () => void;
  isRetrying?: boolean;
}) {
  return (
    <Card className="rounded-2xl bg-white dark:bg-slate-900">
      <CardContent
        role="alert"
        className="flex flex-col items-center gap-4 p-8 text-center"
      >
        <div className="rounded-full bg-red-500/10 p-4">
          <AlertCircle className="size-8 text-red-500" />
        </div>
        <h2 className="text-lg font-semibold">No pudimos cargar tu cuenta</h2>
        <p className="text-sm text-muted-foreground">
          Ocurrió un error al consultar tu información. Intentá nuevamente.
        </p>
        <Button
          type="button"
          variant="outline"
          disabled={isRetrying}
          onClick={onRetry}
        >
          <RefreshCw
            className={isRetrying ? "size-4 animate-spin" : "size-4"}
          />
          {isRetrying ? "Cargando…" : "Reintentar"}
        </Button>
      </CardContent>
    </Card>
  );
}
