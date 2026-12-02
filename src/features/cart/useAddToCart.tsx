import { toast } from "sonner";

import { useCart } from "./useCart";

import { getProductName } from "@/features/catalog/utils/getProductName";

import type {
  CatalogProduct,
  ProductAvailability,
} from "@/features/catalog/catalogApi";

export function useAddToCart() {
  const {
    addProduct,
    getItemQuantity,

    canModify,
    isSyncing,
    isLoading,
    isMutating,
    isError,
  } = useCart();

  async function addToCart(
    product: CatalogProduct,
    availability: ProductAvailability,
    quantity = 1,
    stock?: number | null,
  ): Promise<boolean> {
    if (!canModify) {
      toast.error(
        isSyncing
          ? "Estamos sincronizando tu carrito"
          : "El carrito no está disponible",
        {
          description: "Esperá unos segundos o intentá nuevamente.",
        },
      );

      return false;
    }

    const currentQuantity = getItemQuantity(availability.listingId);

    if (stock != null && currentQuantity + quantity > stock) {
      toast.error("Stock insuficiente", {
        description: "No hay suficientes unidades disponibles.",
      });

      return false;
    }

    const added = await addProduct(product, availability, quantity, stock);

    if (!added) {
      toast.error("No se pudo agregar el producto", {
        description:
          "Verificá la disponibilidad y la cantidad seleccionada, o intentá nuevamente.",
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

    canModify,
    isSyncing,
    isLoading,
    isMutating,
    isError,
  };
}
