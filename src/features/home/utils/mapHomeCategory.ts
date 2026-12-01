import type {
  HomeCategory,
  CategoryIcon,
  CategoryColor,
} from "../types/home.types";

import type { PublicCatalogFilterOption } from "@/features/catalog/catalogApi";

import { normalizeText } from "@/lib/normalizeText";

interface CategoryAppearance {
  icon: CategoryIcon;
  color: CategoryColor;
}

const CATEGORY_APPEARANCE: Record<string, CategoryAppearance> = {
  medicamento: {
    icon: "pill",
    color: "sky",
  },

  medicamentos: {
    icon: "pill",
    color: "sky",
  },

  "cuidado personal": {
    icon: "droplets",
    color: "purple",
  },

  vitaminas: {
    icon: "leaf",
    color: "green",
  },

  suplementos: {
    icon: "leaf",
    color: "green",
  },

  dermocosmetica: {
    icon: "sparkles",
    color: "pink",
  },

  cosmetico: {
    icon: "sparkles",
    color: "pink",
  },

  cosmeticos: {
    icon: "sparkles",
    color: "pink",
  },

  "primeros auxilios": {
    icon: "medical",
    color: "red",
  },
};

const DEFAULT_APPEARANCE: CategoryAppearance = {
  icon: "grid",
  color: "slate",
};

export function mapHomeCategory(
  category: PublicCatalogFilterOption,
): HomeCategory {
  const normalizedName = normalizeText(category.name);

  const appearance = CATEGORY_APPEARANCE[normalizedName] ?? DEFAULT_APPEARANCE;

  return {
    id: category.id,
    name: category.name,
    icon: appearance.icon,
    color: appearance.color,
  };
}
