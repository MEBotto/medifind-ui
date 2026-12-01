const DASHBOARD_PATH = "/dashboard";

export const catalogRoutes = {
  products: `${DASHBOARD_PATH}/products`,

  pharmacies: `${DASHBOARD_PATH}/pharmacies`,

  product: (productId: string) =>
    `${DASHBOARD_PATH}/products/${encodeURIComponent(productId)}`,

  pharmacy: (pharmacyId: string) =>
    `${DASHBOARD_PATH}/pharmacies/${encodeURIComponent(pharmacyId)}`,

  pharmacyProduct: (productId: string, pharmacyId: string) =>
    `${DASHBOARD_PATH}/products/${encodeURIComponent(productId)}/pharmacies/${encodeURIComponent(pharmacyId)}`,
};
