import { CatalogSuggestions } from "@/features/catalog/components/CatalogSuggestions";
import { suggestionInput } from "@/features/catalog/suggestionInput";
import type { CatalogSuggestion } from "@/features/catalog/catalogSuggestionsApi";
import { adminCatalogApi } from "./adminCatalogApi";
import { useId, useRef, useState, type FormEvent } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { CheckCircle2, Link2, XCircle, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ReviewImageGallery } from "./ReviewImageGallery";
import {
  initialImageDraft,
  prepareReviewImages,
  type ReviewImageDraft,
} from "./reviewImageDraft";
import { useStageReviewImageMutation } from "./reviewImageApi";
import { CatalogReviewDetails } from "@/features/catalog/components/CatalogReviewDetails";
import type { CatalogRequest } from "@/features/catalog/catalogRequestsApi";
import { control, outline, primary } from "@/features/admin/AdminShared";
import type { AdminOwner } from "@/features/admin/adminApi";
import { cn } from "@/lib/utils";
import { ReferencePicker } from "./ReferencePicker";
import { ExistingProductPicker } from "./RequestPickers";
import { CatalogThumbnail } from "./CatalogThumbnail";
import {
  useAdminCatalogProductQuery,
  type CatalogProduct,
  type CatalogReference,
} from "./adminCatalogApi";
import {
  useAdminRequestImagesQuery,
  useAdminReviewRequestMutation,
} from "./adminRequestsApi";
import { catalogUnits } from "./catalogForm";
import {
  initialReviewDraft,
  makeReview,
  reviewError,
  requestTypeLabel,
  type Decision,
  type ReviewDraft,
} from "./requestReviewForm";

const statusLabels = {
  PENDING: "Pendiente",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
};

function Field({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="wrap-anywhere whitespace-pre-wrap text-sm">
        {value ?? "No informado"}
      </dd>
    </div>
  );
}
export function RequestReviewDialog({
  owner,
  request,
  close,
}: {
  owner: AdminOwner;
  request: CatalogRequest;
  close: () => void;
}) {
  const id = useId();
  const lock = useRef(false);
  const pending = request.status === "PENDING";
  const imageRequest =
    request.type === "PRODUCT" || request.type === "PRODUCT_IMAGES";
  const imageQuery = useAdminRequestImagesQuery(
    pending && imageRequest ? { owner, id: request.id } : skipToken,
    { refetchOnMountOrArgChange: true },
  );
  const [imageDraft, setImageDraft] = useState<ReviewImageDraft | null>(null);
  const [savingImages, setSavingImages] = useState(false);
  const [stageReviewImage] = useStageReviewImageMutation();
  const originalImages = imageQuery.currentData
    ? initialImageDraft(imageQuery.currentData)
    : null;
  const currentImages = imageDraft ?? originalImages;
  const imageDraftReady = Boolean(
    currentImages && !imageQuery.isError && !imageQuery.isFetching,
  );
  const productPayload = request.type === "PRODUCT" ? request.payload : null;
  const hasParent = Boolean(productPayload?.parentRequestId);
  const [draft, setDraft] = useState(() => initialReviewDraft(request));
  const [category, setCategory] = useState<CatalogReference | null>(
    productPayload?.categoryId
      ? {
          id: productPayload.categoryId,
          name: request.categoryName ?? "Referencia original",
        }
      : null,
  );
  const [laboratory, setLaboratory] = useState<CatalogReference | null>(
    productPayload?.laboratoryId
      ? {
          id: productPayload.laboratoryId,
          name: request.laboratoryName ?? "Referencia original",
        }
      : null,
  );
  const [useParent, setUseParent] = useState(hasParent);
  const [decision, setDecision] = useState<Decision>("APPROVE");
  const [existingProduct, setExistingProduct] = useState<CatalogProduct | null>(
    null,
  );
  const [existingReference, setExistingReference] =
    useState<CatalogReference | null>(null);
  const [notes, setNotes] = useState("");
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [review, state] = useAdminReviewRequestMutation();
  const targetId =
    request.type === "PRODUCT_IMAGES"
      ? request.payload.productId
      : request.status === "APPROVED" && request.type === "PRODUCT"
        ? request.resolvedEntityId
        : pending && decision === "LINK" && request.type === "PRODUCT"
          ? existingProduct?.id
          : null;
  const target = useAdminCatalogProductQuery(
    targetId ? { owner, id: targetId } : skipToken,
  );
  const [loadSuggestedProduct, loadingSuggestion] =
    adminCatalogApi.useLazyAdminCatalogProductQuery();
  const busy = state.isLoading || loadingSuggestion.isFetching || savingImages;
  const update = (key: keyof ReviewDraft, value: string) =>
    setDraft((d) => ({ ...d, [key]: value }));
  const needsConfirmation = decision === "REJECT" || decision === "LINK";
  async function chooseSuggestedRecord(candidate: CatalogSuggestion) {
    if (
      busy ||
      lock.current ||
      candidate.conflicts.length ||
      request.type === "PRODUCT_IMAGES"
    )
      return;
    setError("");
    setConfirmed(false);
    lock.current = true;
    try {
      if (request.type === "PRODUCT") {
        const selected = await loadSuggestedProduct(
          { owner, id: candidate.id },
          false,
        ).unwrap();
        setExistingProduct(selected);
      } else {
        setExistingReference({ id: candidate.id, name: candidate.name });
      }
      setDecision("LINK");
    } catch (e) {
      setError(reviewError(e));
    } finally {
      lock.current = false;
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pending || busy || lock.current) return;
    setError("");
    if (needsConfirmation && !confirmed) {
      setError("Confirmá que querés realizar esta acción.");
      return;
    }
    try {
      const body = makeReview({
        request,
        decision,
        draft,
        categoryId: category?.id ?? null,
        laboratoryId: laboratory?.id ?? null,
        useParent,
        entityId:
          request.type === "PRODUCT"
            ? existingProduct?.id
            : existingReference?.id,
        reason,
        notes,
      });
      lock.current = true;
      let reviewBody:
        | typeof body
        | (Extract<typeof body, { decision: "APPROVE" }> & {
            imageSelection: import("./reviewImageDraft").ReviewImageSelection;
          }) = body;
      if (body.decision === "APPROVE" && imageRequest) {
        if (!imageDraftReady || !currentImages)
          throw new Error(
            "Esperá a que se carguen las imágenes originales o reintentá la consulta.",
          );
        if (request.type === "PRODUCT_IMAGES") {
          if (!currentImages.entries.length)
            throw new Error("Seleccioná al menos una imagen para aprobar.");
          if (!target.currentData || target.isError || target.isFetching)
            throw new Error("Esperá a que se cargue la galería oficial.");
          if (
            target.currentData.images.length + currentImages.entries.length >
            8
          )
            throw new Error(
              "La galería oficial no tiene espacio. Quitá imágenes del borrador.",
            );
        }
        setSavingImages(true);
        const imageSelection = await prepareReviewImages(
          currentImages,
          async (file) =>
            (await stageReviewImage({ owner, id: request.id, file }).unwrap())
              .id,
        );
        reviewBody = { ...body, imageSelection };
      }
      await review({ owner, id: request.id, body: reviewBody }).unwrap();
      toast.success(
        decision === "REJECT"
          ? "Solicitud rechazada"
          : decision === "LINK"
            ? "Solicitud vinculada"
            : "Solicitud aprobada",
      );
      close();
    } catch (e) {
      setError(e instanceof Error ? e.message : reviewError(e));
    } finally {
      lock.current = false;
      setSavingImages(false);
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy && !lock.current) close();
      }}
    >
      <DialogContent
        showCloseButton={!busy}
        onEscapeKeyDown={(e) => {
          if (busy) e.preventDefault();
        }}
        onPointerDownOutside={(e) => {
          if (busy) e.preventDefault();
        }}
        className="flex max-h-[90dvh] min-h-0 flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-3xl"
      >
        <DialogHeader className="shrink-0 border-b border-border p-5 pr-12">
          <DialogTitle>
            {pending ? "Revisar solicitud" : "Detalle de solicitud"}
          </DialogTitle>
          <DialogDescription>
            {requestTypeLabel[request.type]} ·{" "}
            {request.pharmacy?.name ?? "Farmacia no disponible"} ·{" "}
            {statusLabels[request.status]}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
          <div className="catalog-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
            <section className="space-y-3 rounded-xl border border-border bg-card p-4">
              <h3 className="font-semibold">Datos originales</h3>
              <dl className="grid gap-3 sm:grid-cols-2">
                <Field label="Nombre" value={request.payload.name} />
                <Field label="Farmacia" value={request.pharmacy?.name} />
                {productPayload && (
                  <>
                    <Field
                      label="Código de barras"
                      value={productPayload.barcode}
                    />
                    <Field
                      label="Presentación"
                      value={productPayload.presentation}
                    />
                    <Field
                      label="Dosis / unidad"
                      value={
                        [productPayload.dose, productPayload.unit]
                          .filter((v) => v != null && v !== "")
                          .join(" ") || null
                      }
                    />
                    <Field label="Categoría" value={request.categoryName} />
                    <Field
                      label="Laboratorio"
                      value={
                        request.laboratoryName ??
                        (hasParent
                          ? "Solicitud de laboratorio relacionada"
                          : null)
                      }
                    />
                    <div className="sm:col-span-2">
                      <Field
                        label="Descripción"
                        value={productPayload.description}
                      />
                    </div>
                  </>
                )}
                {hasParent && (
                  <Field
                    label="Estado del laboratorio relacionado"
                    value={
                      request.parentRequest
                        ? statusLabels[request.parentRequest.status]
                        : "No disponible"
                    }
                  />
                )}
              </dl>
            </section>
            {pending &&
              (request.type === "PRODUCT" ||
                request.type === "PRODUCT_IMAGES") && (
                <div className="space-y-2">
                  {imageQuery.isError ? (
                    <p role="alert" className="text-sm text-destructive">
                      No se pudieron consultar las imágenes.{" "}
                      <button
                        type="button"
                        className="underline"
                        disabled={busy}
                        onClick={() => void imageQuery.refetch()}
                      >
                        Reintentar
                      </button>
                    </p>
                  ) : !currentImages || !originalImages ? (
                    <p className="text-sm text-muted-foreground">
                      Consultando imágenes…
                    </p>
                  ) : (
                    <ReviewImageGallery
                      entries={
                        decision === "APPROVE"
                          ? currentImages.entries
                          : originalImages.entries
                      }
                      onChange={(entries) =>
                        setImageDraft({
                          originalIds: currentImages.originalIds,
                          entries,
                        })
                      }
                      onReset={() => setImageDraft(null)}
                      changed={decision === "APPROVE" && imageDraft !== null}
                      disabled={
                        busy || decision !== "APPROVE" || imageQuery.isFetching
                      }
                      append={request.type === "PRODUCT_IMAGES"}
                      limit={
                        request.type === "PRODUCT_IMAGES" && target.currentData
                          ? Math.max(
                              0,
                              Math.min(5, 8 - target.currentData.images.length),
                            )
                          : 5
                      }
                    />
                  )}
                </div>
              )}
            {targetId && (
              <section className="space-y-2 rounded-xl border border-border p-3">
                <h3 className="text-sm font-semibold">
                  Galería oficial actual
                </h3>
                {target.isError ? (
                  <p className="text-sm text-destructive">
                    No se pudo consultar el producto oficial.
                  </p>
                ) : target.currentData ? (
                  <>
                    <p className="text-sm">
                      {target.currentData.name} ·{" "}
                      {target.currentData.images.length}/8 imágenes
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {target.currentData.images.map((image) => (
                        <CatalogThumbnail
                          key={image.id}
                          path={image.imageUrl}
                          className="size-20"
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Consultando producto…
                  </p>
                )}
              </section>
            )}
            {!pending && (
              <>
                <CatalogReviewDetails request={request} />
                {request.rejectionReason && (
                  <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
                    Motivo de rechazo: {request.rejectionReason}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Las imágenes propuestas ya revisadas no se conservan como
                  galería privada: se incorporan al catálogo o se descartan.
                </p>
              </>
            )}
            {pending && (
              <>
                {request.type !== "PRODUCT_IMAGES" && (
                  <CatalogSuggestions
                    owner={owner}
                    input={suggestionInput(request.type, {
                      name: draft.name,
                      barcode: draft.barcode,
                      dose: draft.dose,
                      unit: draft.unit,
                      presentation: draft.presentation,
                      laboratoryId: laboratory?.id,
                    })}
                    disabled={busy}
                    onSelect={(candidate) =>
                      void chooseSuggestedRecord(candidate)
                    }
                    actionLabel="Vincular existente"
                  />
                )}
                <fieldset className="space-y-2" disabled={busy}>
                  <legend className="text-sm font-semibold">Decisión</legend>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {(
                      [
                        {
                          value: "APPROVE",
                          label: "Aprobar",
                          icon: CheckCircle2,
                        },
                        {
                          value: "LINK",
                          label: "Vincular existente",
                          icon: Link2,
                        },
                        { value: "REJECT", label: "Rechazar", icon: XCircle },
                      ] as const
                    )
                      .filter(
                        (d) =>
                          request.type !== "PRODUCT_IMAGES" ||
                          d.value !== "LINK",
                      )
                      .map((d) => (
                        <label
                          key={d.value}
                          className={cn(
                            "flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm",
                            decision === d.value
                              ? "border-brand bg-brand-soft text-brand-text"
                              : "border-border",
                          )}
                        >
                          <input
                            type="radio"
                            name={`${id}-decision`}
                            checked={decision === d.value}
                            onChange={() => {
                              setDecision(d.value);
                              setConfirmed(false);
                              setError("");
                            }}
                          />
                          <d.icon className="size-4 shrink-0" />
                          {d.label}
                        </label>
                      ))}
                  </div>
                </fieldset>
                {decision === "APPROVE" &&
                  (request.type === "PRODUCT_IMAGES" ? (
                    <p className="rounded-xl bg-brand-soft p-3 text-sm text-brand-text">
                      Las imágenes se agregarán a la galería oficial sin
                      reemplazar las existentes ni cambiar la principal. El
                      máximo es 8.
                    </p>
                  ) : (
                    <section className="space-y-3">
                      <h3 className="text-sm font-semibold">
                        Datos definitivos a aprobar
                      </h3>
                      <label className="grid gap-1 text-sm font-medium">
                        Nombre *
                        <Input
                          className={control}
                          required
                          minLength={2}
                          maxLength={255}
                          disabled={busy}
                          value={draft.name}
                          onChange={(e) => update("name", e.target.value)}
                        />
                      </label>
                      {request.type === "PRODUCT" && (
                        <>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="grid gap-1 text-sm font-medium">
                              Código de barras
                              <Input
                                className={control}
                                maxLength={100}
                                disabled={busy}
                                value={draft.barcode}
                                onChange={(e) =>
                                  update("barcode", e.target.value)
                                }
                              />
                            </label>
                            <label className="grid gap-1 text-sm font-medium">
                              Presentación
                              <Input
                                className={control}
                                maxLength={100}
                                disabled={busy}
                                value={draft.presentation}
                                onChange={(e) =>
                                  update("presentation", e.target.value)
                                }
                              />
                            </label>
                            <label className="grid gap-1 text-sm font-medium">
                              Dosis
                              <Input
                                className={control}
                                type="number"
                                min={0}
                                max={2147483647}
                                step={1}
                                disabled={busy}
                                value={draft.dose}
                                onChange={(e) => update("dose", e.target.value)}
                              />
                            </label>
                            <label className="grid gap-1 text-sm font-medium">
                              Unidad
                              <select
                                className={cn(control, "w-full")}
                                disabled={busy}
                                value={draft.unit}
                                onChange={(e) => update("unit", e.target.value)}
                              >
                                <option value="">Sin unidad</option>
                                {draft.unit &&
                                  !catalogUnits.includes(draft.unit) && (
                                    <option value={draft.unit}>
                                      {draft.unit} (revisar)
                                    </option>
                                  )}
                                {catalogUnits.map((unit) => (
                                  <option key={unit}>{unit}</option>
                                ))}
                              </select>
                            </label>
                            <ReferencePicker
                              owner={owner}
                              kind="categories"
                              value={category}
                              onChange={setCategory}
                              disabled={busy}
                            />
                            <ReferencePicker
                              owner={owner}
                              kind="laboratories"
                              value={laboratory}
                              onChange={(v) => {
                                setLaboratory(v);
                                if (v) setUseParent(false);
                              }}
                              disabled={busy || useParent}
                            />
                          </div>
                          {hasParent && (
                            <label className="flex items-start gap-2 text-sm">
                              <input
                                type="checkbox"
                                checked={useParent}
                                disabled={busy}
                                onChange={(e) => {
                                  setUseParent(e.target.checked);
                                  if (e.target.checked) setLaboratory(null);
                                }}
                              />{" "}
                              Utilizar el laboratorio de la solicitud
                              relacionada (debe estar aprobada primero).
                            </label>
                          )}
                          <label className="grid gap-1 text-sm font-medium">
                            Descripción
                            <textarea
                              className={cn(control, "min-h-24 py-2")}
                              maxLength={2000}
                              disabled={busy}
                              value={draft.description}
                              onChange={(e) =>
                                update("description", e.target.value)
                              }
                            />
                          </label>
                          <p className="text-xs text-muted-foreground">
                            Se creará el producto oficial y una publicación
                            inactiva para la farmacia solicitante. No se asigna
                            precio ni stock.
                          </p>
                        </>
                      )}
                    </section>
                  ))}
                {decision === "LINK" && (
                  <section className="space-y-3">
                    {request.type === "PRODUCT" ? (
                      <ExistingProductPicker
                        owner={owner}
                        value={existingProduct}
                        onChange={(v) => {
                          setExistingProduct(v);
                          setConfirmed(false);
                        }}
                        disabled={busy}
                      />
                    ) : (
                      <ReferencePicker
                        owner={owner}
                        kind={
                          request.type === "CATEGORY"
                            ? "categories"
                            : "laboratories"
                        }
                        value={existingReference}
                        onChange={(v) => {
                          setExistingReference(v);
                          setConfirmed(false);
                        }}
                        disabled={busy}
                      />
                    )}
                    {existingProduct && (
                      <div className="flex items-center gap-3 rounded-xl border border-border p-3">
                        <CatalogThumbnail path={existingProduct.imageUrl} />
                        <div className="min-w-0 text-sm">
                          <p className="font-semibold">
                            {existingProduct.name}
                          </p>
                          <p>
                            {existingProduct.presentation ?? "Sin presentación"}{" "}
                            ·{" "}
                            {existingProduct.laboratory?.name ??
                              "Sin laboratorio"}
                          </p>
                          <p>
                            Código: {existingProduct.barcode ?? "Sin código"}
                          </p>
                        </div>
                      </div>
                    )}
                    <p className="text-sm text-muted-foreground">
                      No se creará un duplicado.{" "}
                      {request.type === "PRODUCT" &&
                        "Se conserva el stock, precio y galería del producto existente; las imágenes propuestas se descartan."}
                    </p>
                  </section>
                )}
                {decision === "REJECT" && (
                  <label className="grid gap-1 text-sm font-medium">
                    Motivo de rechazo *
                    <textarea
                      required
                      minLength={3}
                      maxLength={2000}
                      className={cn(control, "min-h-24 py-2")}
                      disabled={busy}
                      value={reason}
                      onChange={(e) => {
                        setReason(e.target.value);
                        setConfirmed(false);
                      }}
                      placeholder="Explicá al farmacéutico por qué no se aprueba."
                    />
                  </label>
                )}
                <label className="grid gap-1 text-sm font-medium">
                  Observaciones de revisión (opcional)
                  <textarea
                    className={cn(control, "min-h-20 py-2")}
                    maxLength={2000}
                    disabled={busy}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </label>
                {needsConfirmation && (
                  <label className="flex items-start gap-2 rounded-xl border border-amber-500/40 p-3 text-sm">
                    <input
                      type="checkbox"
                      checked={confirmed}
                      disabled={busy}
                      onChange={(e) => setConfirmed(e.target.checked)}
                    />
                    <span>
                      <AlertTriangle className="mr-1 inline size-4 text-amber-500" />
                      Confirmo la decisión. No se podrá volver a revisar esta
                      solicitud y se notificará al farmacéutico.
                    </span>
                  </label>
                )}
                {error && (
                  <p
                    role="alert"
                    className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive"
                  >
                    {error}
                  </p>
                )}
              </>
            )}
          </div>
          <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-border bg-background p-4">
            <Button
              type="button"
              variant="outline"
              className={outline}
              disabled={busy}
              onClick={close}
            >
              {pending ? "Cancelar" : "Cerrar"}
            </Button>
            {pending && (
              <Button
                type="submit"
                variant={decision === "REJECT" ? "destructive" : "default"}
                className={
                  decision === "REJECT"
                    ? "h-10 rounded-xl cursor-pointer"
                    : cn(primary, "h-10")
                }
                disabled={busy || (needsConfirmation && !confirmed)}
              >
                {busy
                  ? "Guardando…"
                  : decision === "REJECT"
                    ? "Rechazar solicitud"
                    : decision === "LINK"
                      ? "Vincular solicitud"
                      : "Aprobar solicitud"}
              </Button>
            )}
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}
