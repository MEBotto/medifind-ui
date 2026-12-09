import type { SuggestionInput, SuggestionKind } from "./catalogSuggestionsApi";

export function suggestionInput(
  type: SuggestionKind,
  fields: {
    name: string;
    barcode?: string;
    dose?: string;
    unit?: string;
    presentation?: string;
    laboratoryId?: string | null;
  },
): SuggestionInput | null {
  const name = fields.name.trim();
  if (name.length < 2 || name.length > 255 || !/[\p{L}\p{N}]/u.test(name))
    return null;
  if (type !== "PRODUCT") return { type, name };
  const barcode = fields.barcode?.trim();
  const dose = fields.dose?.trim();
  const unit = fields.unit?.trim();
  const presentation = fields.presentation?.trim();
  return {
    type,
    name,
    ...(barcode && barcode.length >= 4 && barcode.length <= 100
      ? { barcode }
      : {}),
    ...(dose && /^\d+$/.test(dose) && Number(dose) <= 2147483647
      ? { dose: String(Number(dose)) }
      : {}),
    ...(unit && unit.length <= 20 ? { unit } : {}),
    ...(presentation && presentation.length <= 100 ? { presentation } : {}),
    ...(fields.laboratoryId ? { laboratoryId: fields.laboratoryId } : {}),
  };
}
