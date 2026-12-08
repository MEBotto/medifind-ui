import type { CatalogProduct, CatalogProductInput } from "./adminCatalogApi";
export const catalogUnits = [
  "mg",
  "g",
  "µg",
  "ml",
  "l",
  "UI",
  "un",
  "%",
  "mg/ml",
  "mg/g",
  "µg/ml",
  "UI/ml",
  "g/l",
  "mmol",
  "mEq",
];
export function productDraft(product?: CatalogProduct) {
  return {
    name: product?.name ?? "",
    description: product?.description ?? "",
    barcode: product?.barcode ?? "",
    presentation: product?.presentation ?? "",
    dose: product?.dose == null ? "" : String(product.dose),
    unit: product?.unit ?? "",
  };
}
export function productBody(
  draft: ReturnType<typeof productDraft>,
  categoryId: string | null,
  laboratoryId: string | null,
): CatalogProductInput {
  const clean = (v: string) => v.trim().normalize("NFC").replace(/\s+/gu, " ");
  const name = clean(draft.name);
  if (name.length < 2 || name.length > 255)
    throw new Error("El nombre debe tener entre 2 y 255 caracteres.");
  const barcode = draft.barcode.trim();
  if (barcode && (barcode.length < 4 || barcode.length > 100))
    throw new Error("El código de barras debe tener entre 4 y 100 caracteres.");
  const rawDose = draft.dose.trim();
  const dose = rawDose ? Number(rawDose) : null;
  if (
    dose !== null &&
    (!/^\d+$/.test(rawDose) ||
      !Number.isInteger(dose) ||
      dose < 0 ||
      dose > 2147483647)
  )
    throw new Error(
      "La dosis debe ser un número entero válido mayor o igual a cero.",
    );
  if (draft.unit && !catalogUnits.includes(draft.unit))
    throw new Error("Seleccioná una unidad válida.");
  if (
    draft.description.trim().length > 2000 ||
    clean(draft.presentation).length > 100
  )
    throw new Error(
      "La descripción o presentación supera el límite permitido.",
    );
  return {
    name,
    barcode: barcode || null,
    description: draft.description.trim() || null,
    presentation: clean(draft.presentation) || null,
    dose,
    unit: draft.unit || null,
    categoryId,
    laboratoryId,
  };
}
export function changedProduct(
  before: CatalogProductInput,
  after: CatalogProductInput,
): Partial<CatalogProductInput> {
  return Object.fromEntries(
    Object.entries(after).filter(
      ([key, value]) => before[key as keyof CatalogProductInput] !== value,
    ),
  ) as Partial<CatalogProductInput>;
}
export function catalogError(error: unknown): string {
  const e = error as { status?: number | string; data?: { message?: string } };
  const message = e?.data?.message;
  if (message === "Barcode already exists")
    return "Ya existe un producto con ese código de barras.";
  if (message === "Matching product already exists")
    return "Ya existe un producto con el mismo nombre, presentación, dosis, unidad y laboratorio.";
  if (message === "Catalog reference already exists")
    return "Ya existe una referencia con ese nombre.";
  if (e?.status === 401 || e?.status === "CUSTOM_ERROR")
    return "La sesión cambió. Volvé a iniciar sesión.";
  if (e?.status === 403) return "No tenés permiso para esta operación.";
  if (e?.status === 404)
    return "No se encontró el recurso. Actualizá la página.";
  if (e?.status === 400)
    return "Revisá los datos ingresados y las referencias seleccionadas.";
  return "No pudimos guardar los cambios. Intentá nuevamente.";
}
