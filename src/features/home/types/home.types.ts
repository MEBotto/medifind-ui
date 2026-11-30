export type CategoryColor =
  | "sky"
  | "purple"
  | "green"
  | "pink"
  | "red"
  | "slate";

export type CategoryIcon =
  | "pill"
  | "droplets"
  | "leaf"
  | "sparkles"
  | "medical"
  | "grid";

export interface HomeCategory {
  id: string;
  name: string;
  icon: CategoryIcon;
  color: CategoryColor;
}

export type HomeFilterType = "search" | "category" | "pharmacy";

export interface HomeActiveFilter {
  id: HomeFilterType;
  label: string;
}
