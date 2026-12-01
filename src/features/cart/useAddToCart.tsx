import { toast } from "sonner";

import { useCart } from "./useCart";

import { getProductName } from "@/features/catalog/utils/getProductName";

import type {
  CatalogProduct,
  ProductAvailability,
} from "@/features/catalog/catalogApi";

export function useAddToCart() {
  const { addProduct, getItemQuantity } = useCart();

  function addToCart(
    product: CatalogProduct,
    availability: ProductAvailability,
    quantity = 1,
    stock?: number,
  ): boolean {
    const currentQuantity = getItemQuantity(availability.listingId);

    if (typeof stock === "number" && currentQuantity + quantity > stock) {
      toast.error("Stock insuficiente", {
        description:
          "No hay suficientes unidades disponibles para agregar al carrito.",
      });

      return false;
    }

    const added = addProduct(product, availability, quantity);

    if (!added) {
      toast.error("No se pudo agregar el producto", {
        description: "Verificá la disponibilidad y la cantidad seleccionada.",
      });

      return false;
    }

    toast.success("Producto agregado al carrito", {
      description: `${quantity} × ${getProductName(product)}`,
    });

    return true;
  }

  return {
    addToCart,
    getItemQuantity,
  };
}
