import {
  AlertCircle,
  LoaderCircle,
  RotateCcw,
  Save,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
export function PharmacySectionActions({
  busy,
  changed,
  remoteChanged,
  blocked,
  error,
  onReset,
  onReload,
}: {
  busy: boolean;
  changed: boolean;
  remoteChanged: boolean;
  blocked: boolean;
  error: string;
  onReset: () => void;
  onReload: () => void;
}) {
  return (
    <div className="space-y-3 border-t border-border pt-4">
      {remoteChanged && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300"
        >
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          Los datos del servidor cambiaron. Restablecé el formulario antes de
          guardar.
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {changed ? "Tenés cambios sin guardar." : "Sin cambios pendientes."}
        </span>
        <div className="flex flex-wrap gap-2">
          {blocked && (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={onReload}
              className="cursor-pointer rounded-xl gap-2"
            >
              <RefreshCw className="size-4" />
              Actualizar
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={busy || blocked || (!changed && !remoteChanged)}
            onClick={onReset}
            className="cursor-pointer rounded-xl gap-2"
          >
            <RotateCcw className="size-4" />
            Restablecer
          </Button>
          <Button
            type="submit"
            disabled={busy || blocked || remoteChanged || !changed}
            className="cursor-pointer rounded-xl gap-2 bg-brand text-brand-foreground hover:bg-brand-hover"
          >
            {busy ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            Guardar cambios
          </Button>
        </div>
      </div>
    </div>
  );
}
