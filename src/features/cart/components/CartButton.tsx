import { ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { IconButton } from "@/components/ui/icon-button";

type CartProps = {
  cartItemsCount: number;
};

const Cart = ({ cartItemsCount }: CartProps) => {
  const navigate = useNavigate();

  const handleNavigate = () => {
    navigate("/dashboard/cart");
  };

  return (
    <div className="relative flex shrink-0 items-center">
      <IconButton
        onClick={handleNavigate}
        title="Ver carrito"
        aria-label={`Ver carrito, ${cartItemsCount} productos`}
      >
        <ShoppingCart />
      </IconButton>

      {cartItemsCount > 0 && (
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
          {cartItemsCount > 99 ? "99+" : cartItemsCount}
        </span>
      )}
    </div>
  );
};

export default Cart;
