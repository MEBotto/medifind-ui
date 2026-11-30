import type {
  CatalogProduct,
  NamedReference,
  ProductAvailability,
} from "./catalogApi";

import { demoPharmacies } from "@/features/pharmacies/demoPharmacies";

export interface DemoProduct {
  id: string;
  listingId: string;
  pharmacyId: string;
  name: string;
  description: string;
  dosage: number;
  magnitude: string;
  format: string;
  presentation: string;
  laboratory: string;
  laboratoryId: string;
  pharmacy: string;
  category: string;
  categoryId: string;
  quantity: number;
  price: number;
  img: string;
}

export interface ProductListing {
  product: CatalogProduct;
  availability: ProductAvailability;
}

// Categories
export const demoCatalogCategories: NamedReference[] = [
  { id: "CAT-001", name: "Medicamentos" },
  { id: "CAT-002", name: "Cuidado personal" },
  { id: "CAT-003", name: "Vitaminas" },
  { id: "CAT-004", name: "Dermocosmética" },
  { id: "CAT-005", name: "Primeros auxilios" },
];

// Laboratories
export const demoCatalogLaboratories: NamedReference[] = [
  { id: "LAB-001", name: "Sanofi" },
  { id: "LAB-002", name: "Bayer" },
  { id: "LAB-003", name: "Natura" },
  { id: "LAB-004", name: "Pfizer" },
  { id: "LAB-005", name: "Bagó" },
  { id: "LAB-006", name: "Roche" },
];

// General products
const products = [
  {
    id: "PROD-001",
    name: "Paracetamol",
    description: "Paracetamol en comprimidos recubiertos.",
    dosage: 500,
    magnitude: "mg",
    format: "Comprimidos",
    presentation: "8 comprimidos recubiertos",
    laboratory: "Sanofi",
    laboratoryId: "LAB-001",
    category: "Medicamento",
    categoryId: "CAT-001",
    img: "",
  },
  {
    id: "PROD-002",
    name: "Ibuprofeno",
    description: "Ibuprofeno en comprimidos recubiertos.",
    dosage: 400,
    magnitude: "mg",
    format: "Comprimidos",
    presentation: "10 comprimidos recubiertos",
    laboratory: "Bayer",
    laboratoryId: "LAB-002",
    category: "Medicamento",
    categoryId: "CAT-001",
    img: "",
  },
  {
    id: "PROD-003",
    name: "Crema Hidratante",
    description: "Crema hidratante para el cuidado de la piel.",
    dosage: 250,
    magnitude: "ml",
    format: "Crema",
    presentation: "Envase de 250 ml",
    laboratory: "Natura",
    laboratoryId: "LAB-003",
    category: "Cosmético",
    categoryId: "CAT-004",
    img: "",
  },
  {
    id: "PROD-004",
    name: "Vitamina D3",
    description: "Suplemento de vitamina D3.",
    dosage: 1000,
    magnitude: "UI",
    format: "Cápsulas",
    presentation: "30 cápsulas",
    laboratory: "Pfizer",
    laboratoryId: "LAB-004",
    category: "Vitaminas",
    categoryId: "CAT-003",
    img: "",
  },
  {
    id: "PROD-005",
    name: "Vitamina C",
    description: "Suplemento de vitamina C.",
    dosage: 1000,
    magnitude: "mg",
    format: "Comprimidos",
    presentation: "10 comprimidos efervescentes",
    laboratory: "Bayer",
    laboratoryId: "LAB-002",
    category: "Vitaminas",
    categoryId: "CAT-003",
    img: "",
  },
  {
    id: "PROD-006",
    name: "Protector Solar FPS 50",
    description: "Protector solar para el cuidado de la piel.",
    dosage: 100,
    magnitude: "ml",
    format: "Crema",
    presentation: "Envase de 100 ml",
    laboratory: "Natura",
    laboratoryId: "LAB-003",
    category: "Cosmético",
    categoryId: "CAT-004",
    img: "",
  },
  {
    id: "PROD-007",
    name: "Alcohol en Gel",
    description: "Gel para la higiene de manos.",
    dosage: 250,
    magnitude: "ml",
    format: "Gel",
    presentation: "Envase de 250 ml",
    laboratory: "Bagó",
    laboratoryId: "LAB-005",
    category: "Cuidado personal",
    categoryId: "CAT-002",
    img: "",
  },
  {
    id: "PROD-008",
    name: "Agua Oxigenada",
    description: "Solución de uso externo.",
    dosage: 100,
    magnitude: "ml",
    format: "Solución",
    presentation: "Envase de 100 ml",
    laboratory: "Roche",
    laboratoryId: "LAB-006",
    category: "Primeros auxilios",
    categoryId: "CAT-005",
    img: "",
  },
];

interface DemoListing {
  listingId: string;
  productId: string;
  pharmacyId: string;
  quantity: number;
  price: number;
}

// Pharmacy listings
const listings: DemoListing[] = [
  {
    listingId: "LIST-001",
    productId: "PROD-001",
    pharmacyId: "PHARM-001",
    quantity: 10,
    price: 4500,
  },
  {
    listingId: "LIST-002",
    productId: "PROD-002",
    pharmacyId: "PHARM-002",
    quantity: 5,
    price: 6000,
  },
  {
    listingId: "LIST-003",
    productId: "PROD-003",
    pharmacyId: "PHARM-003",
    quantity: 15,
    price: 36000,
  },
  {
    listingId: "LIST-004",
    productId: "PROD-004",
    pharmacyId: "PHARM-004",
    quantity: 20,
    price: 16000,
  },
  {
    listingId: "LIST-005",
    productId: "PROD-001",
    pharmacyId: "PHARM-002",
    quantity: 12,
    price: 4200,
  },
  {
    listingId: "LIST-006",
    productId: "PROD-001",
    pharmacyId: "PHARM-003",
    quantity: 8,
    price: 4800,
  },
  {
    listingId: "LIST-007",
    productId: "PROD-002",
    pharmacyId: "PHARM-001",
    quantity: 14,
    price: 5800,
  },
  {
    listingId: "LIST-008",
    productId: "PROD-005",
    pharmacyId: "PHARM-001",
    quantity: 18,
    price: 8500,
  },
  {
    listingId: "LIST-009",
    productId: "PROD-005",
    pharmacyId: "PHARM-004",
    quantity: 0,
    price: 7900,
  },
  {
    listingId: "LIST-010",
    productId: "PROD-006",
    pharmacyId: "PHARM-005",
    quantity: 9,
    price: 18500,
  },
  {
    listingId: "LIST-011",
    productId: "PROD-007",
    pharmacyId: "PHARM-006",
    quantity: 25,
    price: 3500,
  },
  {
    listingId: "LIST-012",
    productId: "PROD-008",
    pharmacyId: "PHARM-007",
    quantity: 15,
    price: 2800,
  },
  {
    listingId: "LIST-013",
    productId: "PROD-006",
    pharmacyId: "PHARM-008",
    quantity: 6,
    price: 17900,
  },
  {
    listingId: "LIST-014",
    productId: "PROD-004",
    pharmacyId: "PHARM-009",
    quantity: 10,
    price: 14900,
  },
  {
    listingId: "LIST-015",
    productId: "PROD-007",
    pharmacyId: "PHARM-001",
    quantity: 20,
    price: 3200,
  },
  {
    listingId: "LIST-016",
    productId: "PROD-008",
    pharmacyId: "PHARM-002",
    quantity: 0,
    price: 2600,
  },
];

// Legacy compatibility
export const demoProducts: DemoProduct[] = listings.flatMap((listing) => {
  const product = products.find((item) => item.id === listing.productId);

  const pharmacy = demoPharmacies.find(
    (item) => item.id === listing.pharmacyId,
  );

  if (!product || !pharmacy) {
    return [];
  }

  return [
    {
      ...product,
      listingId: listing.listingId,
      pharmacyId: listing.pharmacyId,
      pharmacy: pharmacy.name.replace(/^Farmacia\s+/i, ""),
      quantity: listing.quantity,
      price: listing.price,
    },
  ];
});

// Product adapter
export function toCatalogProduct(product: DemoProduct): CatalogProduct {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    barcode: null,
    image: product.img || null,
    presentation: product.presentation,
    dose: product.dosage,
    unit: product.magnitude,
    laboratory: {
      id: product.laboratoryId,
      name: product.laboratory,
    },
    category:
      demoCatalogCategories.find(
        (category) => category.id === product.categoryId,
      ) ?? null,
  };
}

// Availability adapter
export function toProductAvailability(
  product: DemoProduct,
): ProductAvailability {
  const pharmacy = demoPharmacies.find(
    (item) => item.id === product.pharmacyId,
  );

  return {
    listingId: product.listingId,
    pharmacy: {
      id: product.pharmacyId,
      name: pharmacy?.name ?? `Farmacia ${product.pharmacy}`,
      address: pharmacy?.address ?? null,
      phone: pharmacy?.phone ?? null,
      lat: pharmacy?.lat ?? null,
      lng: pharmacy?.lng ?? null,
    },
    price: product.price.toFixed(2),
    available: product.quantity > 0,
    updatedAt: "2026-11-30T00:00:00.000Z",
    distanceKm: pharmacy?.distanceKm ?? null,
  };
}

// Listing adapter
export function toProductListing(product: DemoProduct): ProductListing {
  return {
    product: toCatalogProduct(product),
    availability: toProductAvailability(product),
  };
}

// Unique catalog products
export const demoCatalogProducts: CatalogProduct[] = [
  ...new Map(
    demoProducts.map((product) => [product.id, toCatalogProduct(product)]),
  ).values(),
];

// All pharmacy listings
export const demoProductListings: ProductListing[] =
  demoProducts.map(toProductListing);
