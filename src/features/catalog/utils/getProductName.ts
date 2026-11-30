import type { CatalogProduct } from "../catalogApi";

export function getProductName(product: CatalogProduct): string {
  const name = product.name.trim();

  if (product.dose === null) {
    return name;
  }

  const dose = [product.dose, product.unit]
    .filter((value) => value !== null && value !== "")
    .join(" ");

  return [name, dose].filter(Boolean).join(" ");
}
