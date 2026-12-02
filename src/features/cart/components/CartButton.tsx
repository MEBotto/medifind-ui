import { ShoppingCart, LoaderCircle, AlertCircle } from "lucide-react";

import { useNavigate } from "react-router-dom";

import { IconButton } from "@/components/ui/icon-button";

import { useCart } from "@/features/cart/useCart";

const Cart = () => {
  const navigate = useNavigate();

  const { quantity, isLoading, isSyncing, isError } = useCart();

  const isBusy = isLoading || isSyncing;

  const handleNavigate = () => {
    navigate("/dashboard/cart");
  };

  const buttonTitle = isBusy
    ? "Sincronizando carrito"
    : isError
      ? "Ver carrito: error de sincronización"
      : "Ver carrito";

  const accessibleLabel = isBusy
    ? "Cargando carrito"
    : isError
      ? "Ver carrito. Error al sincronizar"
      : `Ver carrito, ${quantity} ${quantity === 1 ? "unidad" : "unidades"}`;

  return (
    <div className="relative flex shrink-0 items-center" aria-busy={isBusy}>
      <IconButton
        onClick={handleNavigate}
        title={buttonTitle}
        aria-label={accessibleLabel}
      >
        {isBusy ? (
          <LoaderCircle className="animate-spin motion-reduce:animate-none" />
        ) : (
          <ShoppingCart />
        )}
      </IconButton>

      {/* Synchronization error */}
      {!isBusy && isError && (
        <span
          aria-hidden="true"
          className="
            pointer-events-none
            absolute -top-1.5 -right-1.5
            flex size-5 items-center justify-center
            rounded-full bg-red-500 text-white
            ring-2 ring-white
            dark:ring-slate-900
          "
        >
          <AlertCircle className="size-3.5" />
        </span>
      )}

      {/* Cart quantity */}
      {!isBusy && !isError && quantity > 0 && (
        <span
          aria-hidden="true"
          className="
            pointer-events-none
            absolute -top-1.5 -right-1.5
            flex h-5 min-w-5
            items-center justify-center
            rounded-full px-1
            bg-[#1679ae] text-white
            text-[10px] font-bold leading-none
            ring-2 ring-white

            dark:bg-[#2b9ad5]
            dark:text-slate-950
            dark:ring-slate-900

            animate-in fade-in zoom-in-75
            duration-200
          "
        >
          {quantity > 99 ? "99+" : quantity}
        </span>
      )}
    </div>
  );
};

export default Cart;
