import { CheckCircle2, Link2 } from "lucide-react";
import type { CatalogRequest } from "../catalogRequestsApi";

function ReviewField({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="wrap-anywhere whitespace-pre-wrap">
        {value ?? "No informado"}
      </dd>
    </div>
  );
}

export function CatalogReviewDetails({ request }: { request: CatalogRequest }) {
  const reviewed = request.reviewedPayload;
  if (!reviewed && !request.reviewNotes) return null;
  return (
    <div className="min-w-0 space-y-3 rounded-xl border border-border bg-slate-50/70 p-4 dark:bg-slate-800/40">
      {reviewed && (
        <>
          <div className="flex items-center gap-2 font-semibold text-brand-text">
            {request.resolution === "LINKED" ? (
              <Link2 className="size-4" />
            ) : (
              <CheckCircle2 className="size-4" />
            )}
            {request.resolution === "LINKED"
              ? "Vinculada con un registro existente"
              : "Datos definitivos aprobados"}
          </div>
          <dl className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
            <ReviewField
              label="Nombre solicitado"
              value={request.payload.name}
            />
            <ReviewField label="Nombre definitivo" value={reviewed.name} />
            {request.type === "PRODUCT" && (
              <>
                <ReviewField
                  label="Laboratorio aprobado"
                  value={
                    request.reviewedLaboratoryName ??
                    (reviewed.laboratoryId ? "Referencia no disponible" : null)
                  }
                />
                <ReviewField
                  label="Categoría aprobada"
                  value={
                    request.reviewedCategoryName ??
                    (reviewed.categoryId ? "Referencia no disponible" : null)
                  }
                />
                <ReviewField
                  label="Presentación aprobada"
                  value={reviewed.presentation}
                />
                <ReviewField
                  label="Dosis / contenido aprobado"
                  value={
                    [reviewed.dose, reviewed.unit]
                      .filter((v) => v != null && v !== "")
                      .join(" ") || null
                  }
                />
                <ReviewField
                  label="Código de barras aprobado"
                  value={reviewed.barcode}
                />
                {reviewed.description && (
                  <div className="sm:col-span-2">
                    <ReviewField
                      label="Descripción aprobada"
                      value={reviewed.description}
                    />
                  </div>
                )}
              </>
            )}
          </dl>
        </>
      )}
      {request.reviewNotes && (
        <div className="border-t border-border/60 pt-3">
          <p className="text-xs font-medium text-muted-foreground">
            Observaciones de la revisión
          </p>
          <p className="mt-1 wrap-anywhere whitespace-pre-wrap">
            {request.reviewNotes}
          </p>
        </div>
      )}
    </div>
  );
}
