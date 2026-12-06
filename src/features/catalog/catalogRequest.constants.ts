import type { CatalogRequestType } from "./catalogRequestsApi";

export const requestTypeLabels: Record<CatalogRequestType, string> = {
  PRODUCT: "Producto",
  PRODUCT_IMAGES: "Imágenes de producto",
  LABORATORY: "Laboratorio",
  CATEGORY: "Categoría",
};

export const catalogUnitOptions = [
  { value: "mg", label: "Miligramos (mg)" },
  { value: "g", label: "Gramos (g)" },
  { value: "µg", label: "Microgramos (µg)" },
  { value: "ml", label: "Mililitros (ml)" },
  { value: "l", label: "Litros (l)" },
  { value: "UI", label: "Unidades internacionales (UI)" },
  { value: "un", label: "Unidades (un)" },
  { value: "%", label: "Porcentaje (%)" },
  { value: "mg/ml", label: "mg/ml" },
  { value: "mg/g", label: "mg/g" },
  { value: "µg/ml", label: "µg/ml" },
  { value: "UI/ml", label: "UI/ml" },
  { value: "g/l", label: "g/l" },
  { value: "mmol", label: "Milimoles (mmol)" },
  { value: "mEq", label: "Miliequivalentes (mEq)" },
] as const;
