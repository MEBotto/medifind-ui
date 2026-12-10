import type {
  CatalogRequest,
  ProductPayload,
  Review,
} from "@/features/catalog/catalogRequestsApi";
import { productBody } from "./catalogForm";

export type ReviewDraft = {
  name: string;
  description: string;
  barcode: string;
  presentation: string;
  dose: string;
  unit: string;
};
export type Decision = Review["decision"];
export function initialReviewDraft(request: CatalogRequest): ReviewDraft {
  const p = request.type === "PRODUCT" ? request.payload : null;
  return {
    name: request.payload.name,
    description: p?.description ?? "",
    barcode: p?.barcode ?? "",
    presentation: p?.presentation ?? "",
    dose: p?.dose == null ? "" : String(p.dose),
    unit: p?.unit ?? "",
  };
}
export function makeReview(input: {
  request: CatalogRequest;
  decision: Decision;
  draft: ReviewDraft;
  categoryId: string | null;
  laboratoryId: string | null;
  useParent: boolean;
  entityId?: string;
  reason: string;
  notes: string;
}): Review {
  const {
    request,
    decision,
    draft,
    categoryId,
    laboratoryId,
    useParent,
    entityId,
  } = input;
  if (request.status !== "PENDING")
    throw new Error("La solicitud ya fue revisada.");
  const notes = input.notes.trim();
  if (notes.length > 2000)
    throw new Error("Las observaciones superan los 2000 caracteres.");
  const optional = notes ? { notes } : {};
  if (decision === "REJECT") {
    const reason = input.reason.trim();
    if (reason.length < 3 || reason.length > 2000)
      throw new Error(
        "Ingresá un motivo de rechazo de entre 3 y 2000 caracteres.",
      );
    return { decision, reason, ...optional };
  }
  if (decision === "LINK") {
    if (request.type === "PRODUCT_IMAGES")
      throw new Error(
        "No se puede cambiar el producto de una solicitud de imágenes.",
      );
    if (!entityId) throw new Error("Seleccioná un registro existente.");
    return { decision, entityId, ...optional };
  }
  if (request.type === "PRODUCT_IMAGES") return { decision, ...optional };
  if (request.type !== "PRODUCT") {
    const name = draft.name.trim().normalize("NFC").replace(/\s+/gu, " ");
    if (name.length < 2 || name.length > 255)
      throw new Error("Ingresá un nombre de entre 2 y 255 caracteres.");
    return { decision, payload: { name }, ...optional };
  }
  const body = productBody(draft, categoryId, laboratoryId);
  const payload: ProductPayload = { name: body.name };
  if (body.description != null) payload.description = body.description;
  if (body.barcode != null) payload.barcode = body.barcode;
  if (body.presentation != null) payload.presentation = body.presentation;
  if (body.dose != null) payload.dose = body.dose;
  if (body.unit != null) payload.unit = body.unit;
  if (body.categoryId) payload.categoryId = body.categoryId;
  if (body.laboratoryId) payload.laboratoryId = body.laboratoryId;
  else if (useParent && request.payload.parentRequestId) {
    if (request.parentRequest?.status !== "APPROVED")
      throw new Error(
        "Primero aprobá la solicitud de laboratorio relacionada o seleccioná un laboratorio existente.",
      );
    payload.parentRequestId = request.payload.parentRequestId;
  }
  return { decision, payload, ...optional };
}
export function reviewError(error: unknown): string {
  const e = error as {
    status?: number | string;
    data?: { message?: string; code?: string };
  };
  const m = e?.data?.message;
  if (
    m === "Proposal images changed" ||
    e?.data?.code === "CATALOG_IMAGES_CHANGED"
  )
    return "Las imágenes originales cambiaron. Cerrá la revisión y volvé a abrirla.";
  if (e?.data?.code === "CATALOG_IMAGE_UNAVAILABLE")
    return "Una carga temporal ya no está disponible. Volvé a aprobar para subir las imágenes de nuevo.";
  if (m === "Request already reviewed")
    return "Otro administrador ya revisó esta solicitud. Cerrá el detalle y actualizá el listado.";
  if (
    m === "Official gallery is full" ||
    e?.data?.code === "CATALOG_GALLERY_FULL"
  )
    return "La galería oficial no tiene espacio para todas las imágenes propuestas. Revisá sus imágenes antes de aprobar.";
  if (m === "Related laboratory request must be approved first")
    return "Primero aprobá el laboratorio relacionado o elegí uno existente.";
  if (
    m &&
    [
      "Laboratory already exists",
      "Category already exists",
      "Barcode already exists",
      "Catalog product already exists",
    ].includes(m)
  )
    return "Ya existe un registro equivalente. Usá Vincular con existente o corregí los datos.";
  if (e?.status === 409)
    return "La solicitud o el catálogo cambiaron. Actualizá los datos antes de reintentar.";
  if (e?.status === 401 || e?.status === "CUSTOM_ERROR")
    return "La sesión cambió. Volvé a iniciar sesión.";
  if (e?.status === 403) return "No tenés permiso para esta operación.";
  if (e?.status === 400)
    return "Revisá los datos y las referencias seleccionadas.";
  if (e?.status === 404)
    return "No se encontró la solicitud o el registro seleccionado.";
  return "No pudimos completar la revisión. Intentá nuevamente.";
}

export const requestTypeLabel = {
  PRODUCT: "Nuevo producto",
  CATEGORY: "Nueva categoría",
  LABORATORY: "Nuevo laboratorio",
  PRODUCT_IMAGES: "Imágenes de producto",
};
