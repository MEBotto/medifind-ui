import { skipToken } from "@reduxjs/toolkit/query";
import { AlertTriangle, Link2, Search, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/useDebounce";
import type { RequestSessionOwner } from "@/services/baseApi";
import {
  useCatalogSuggestionsQuery,
  type CatalogSuggestion,
  type SuggestionInput,
} from "../catalogSuggestionsApi";

const fieldLabels: Record<string, string> = {
  laboratory: "laboratorio",
  dose: "dosis",
  unit: "unidad",
  presentation: "presentación",
  barcode: "código de barras",
};
export function CatalogSuggestions({
  owner,
  input,
  disabled = false,
  onSelect,
  actionLabel = "Seleccionar existente",
  hint,
}: {
  owner: RequestSessionOwner;
  input: SuggestionInput | null;
  disabled?: boolean;
  onSelect?: (candidate: CatalogSuggestion) => void;
  actionLabel?: string;
  hint?: string;
}) {
  // Debounce the serialized value, not the object identity from a render.
  const serialized = input ? JSON.stringify(input) : "";
  const debounced = useDebounce(serialized, 350);
  const waiting = serialized !== debounced;
  const query = useCatalogSuggestionsQuery(
    !serialized || waiting
      ? skipToken
      : { owner, input: JSON.parse(debounced) as SuggestionInput },
  );
  if (!input) return null;
  const data = query.currentData;
  return (
    <section
      className="min-w-0 space-y-2 rounded-xl border border-border bg-card p-3"
      aria-busy={waiting || query.isFetching}
    >
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Search className="size-4 shrink-0 text-brand-text" /> Posibles
        registros existentes
      </div>
      {waiting || query.isFetching ? (
        <p role="status" className="text-xs text-muted-foreground">
          Buscando coincidencias…
        </p>
      ) : query.isError ? (
        <p role="status" className="text-xs text-muted-foreground">
          No pudimos consultar sugerencias. Podés continuar con la revisión o
          solicitud.{" "}
          <button
            type="button"
            className="cursor-pointer underline"
            onClick={() => void query.refetch()}
          >
            Reintentar
          </button>
        </p>
      ) : !data?.length ? (
        <p className="text-xs text-muted-foreground">
          No se encontraron coincidencias sugeridas. Esto no garantiza que no
          existan duplicados.
        </p>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">
            {hint ??
              "Compará los registros antes de decidir. La similitud es orientativa, no una confirmación de equivalencia."}
          </p>
          <div className="space-y-2">
            {data.slice(0, 3).map((candidate) => (
              <SuggestionRow
                key={candidate.id}
                candidate={candidate}
                disabled={disabled}
                onSelect={onSelect}
                actionLabel={actionLabel}
              />
            ))}
            {data.length > 3 && (
              <details className="space-y-2">
                <summary className="flex cursor-pointer items-center gap-1 text-xs font-medium text-brand-text">
                  <ChevronDown className="size-4" /> Ver {data.length - 3}{" "}
                  coincidencias más
                </summary>
                {data.slice(3).map((candidate) => (
                  <SuggestionRow
                    key={candidate.id}
                    candidate={candidate}
                    disabled={disabled}
                    onSelect={onSelect}
                    actionLabel={actionLabel}
                  />
                ))}
              </details>
            )}
          </div>
        </>
      )}
    </section>
  );
}
function SuggestionRow({
  candidate: c,
  disabled,
  onSelect,
  actionLabel,
}: {
  candidate: CatalogSuggestion;
  disabled: boolean;
  onSelect?: (candidate: CatalogSuggestion) => void;
  actionLabel: string;
}) {
  const conflicting = c.conflicts.length > 0;
  const fields = [
    c.dose != null ? `${c.dose} ${c.unit ?? ""}`.trim() : c.unit,
    c.presentation,
    c.laboratoryName,
    c.barcode ? `Código: ${c.barcode}` : null,
  ].filter(Boolean);
  return (
    <div className="space-y-2 rounded-xl border border-border p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 basis-40">
          <p className="wrap-anywhere text-sm font-semibold">{c.name}</p>
          {fields.length > 0 && (
            <p className="wrap-anywhere text-xs text-muted-foreground">
              {fields.join(" · ")}
            </p>
          )}
        </div>
        <div className="shrink-0 text-right text-xs">
          <span className="font-semibold tabular-nums text-brand-text">
            {c.score}%
          </span>
          <p className="text-muted-foreground">Similitud</p>
        </div>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-brand"
          style={{ width: `${Math.max(0, Math.min(100, c.score))}%` }}
        />
      </div>
      {c.barcodeMatch && (
        <p className="text-xs font-medium text-brand-text">
          Código de barras coincidente
        </p>
      )}
      {conflicting && (
        <p className="flex items-start gap-1 text-xs text-amber-700 dark:text-amber-400">
          <AlertTriangle className="size-3.5 shrink-0" /> Diferencias:{" "}
          {c.conflicts.map((x) => fieldLabels[x] ?? x).join(", ")}. Verificá el
          registro; no implica equivalencia.
        </p>
      )}
      {c.unknown.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Sin datos para comparar:{" "}
          {c.unknown.map((x) => fieldLabels[x] ?? x).join(", ")}.
        </p>
      )}
      {onSelect && (
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full cursor-pointer gap-2 rounded-xl hover:bg-brand-soft hover:text-brand-text sm:w-auto"
          disabled={disabled || conflicting}
          onClick={() => onSelect(c)}
        >
          <Link2 className="size-4" /> {actionLabel}
        </Button>
      )}
      {onSelect && conflicting && (
        <p className="text-xs text-muted-foreground">
          Selección rápida deshabilitada por diferencias. Revisá los datos
          manualmente.
        </p>
      )}
    </div>
  );
}
