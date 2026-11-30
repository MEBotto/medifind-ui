import type { HomeCategory } from "../types/home.types";

export { demoPharmacies } from "@/features/pharmacies/demoPharmacies";

export const demoCategories: HomeCategory[] = [
  {
    id: "medicamentos",
    name: "Medicamentos",
    icon: "pill",
    color: "sky",
  },
  {
    id: "cuidado-personal",
    name: "Cuidado personal",
    icon: "droplets",
    color: "purple",
  },
  {
    id: "vitaminas",
    name: "Vitaminas",
    icon: "leaf",
    color: "green",
  },
  {
    id: "dermocosmetica",
    name: "Dermocosmética",
    icon: "sparkles",
    color: "pink",
  },
  {
    id: "primeros-auxilios",
    name: "Primeros auxilios",
    icon: "medical",
    color: "red",
  },
];
