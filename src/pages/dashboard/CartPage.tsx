import { useState } from "react";

import { toast } from "sonner";

import { useCart } from "@/features/cart/useCart";

import { CartHeader } from "@/features/cart/components/CartHeader";
import { CartEmptyState } from "@/features/cart/components/CartEmptyState";
import { CartPharmacyGroup } from "@/features/cart/components/CartPharmacyGroup";
import { CartSummary } from "@/features/cart/components/CartSummary";
import { CartClearDialog } from "@/features/cart/components/CartClearDialog";

export default function CartPage() {
  const {
    items,
    quantity,
    totalCents,
    groups,

    productsCount,
    pharmaciesCount,
    canCheckout,

    changeQuantity,
    remove,
    clear,
  } = useCart();

  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  const isEmpty = items.length === 0;

  const pharmacySubtotals = groups.map((group) => ({
    pharmacyId: group.pharmacyId,

    pharmacyName: group.items[0]?.pharmacyName ?? "Farmacia",

    totalCents: group.totalCents,
  }));

  const handleQuantityChange = (listingId: string, newQuantity: number) => {
    const changed = changeQuantity(listingId, newQuantity);

    if (!changed) {
      toast.error("No se pudo modificar la cantidad", {
        description: "Verificá la disponibilidad del producto.",
      });
    }
  };

  const handleRemove = (listingId: string) => {
    const item = items.find((item) => item.listingId === listingId);

    if (!item) return;

    remove(listingId);

    toast.success("Producto eliminado", {
      description: item.name,
    });
  };

  const handleClearCart = () => {
    if (isEmpty) return;

    clear();

    toast.success("Carrito vacío", {
      description: "Se eliminaron todos los productos.",
    });
  };

  return (
    <div
      className="
        mx-auto w-full max-w-7xl
        min-w-0 space-y-6 pb-8
      "
    >
      <CartHeader
        productsCount={productsCount}
        quantity={quantity}
        pharmaciesCount={pharmaciesCount}
        onClearCart={() => setClearDialogOpen(true)}
      />

      {isEmpty ? (
        <CartEmptyState />
      ) : (
        <div
          className="
            grid min-w-0 items-start gap-6
            lg:grid-cols-[minmax(0,1fr)_320px]
            xl:grid-cols-[minmax(0,1fr)_360px]
          "
        >
          {/* Pharmacy groups */}
          <section
            aria-label="Productos del carrito"
            className="min-w-0 space-y-5"
          >
            {groups.map((group) => (
              <CartPharmacyGroup
                key={group.pharmacyId}
                pharmacyId={group.pharmacyId}
                items={group.items}
                totalCents={group.totalCents}
                onQuantityChange={handleQuantityChange}
                onRemove={handleRemove}
              />
            ))}
          </section>

          {/* Purchase summary */}
          <aside className="min-w-0 lg:sticky lg:top-24">
            <CartSummary
              quantity={quantity}
              totalCents={totalCents}
              pharmacies={pharmacySubtotals}
              canCheckout={canCheckout}
            />
          </aside>
        </div>
      )}

      <CartClearDialog
        open={clearDialogOpen}
        onOpenChange={setClearDialogOpen}
        onConfirm={handleClearCart}
      />
    </div>
  );
}
