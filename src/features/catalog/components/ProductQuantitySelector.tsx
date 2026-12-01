import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ProductQuantitySelectorProps {
  quantity: number;
  onChange: (quantity: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  className?: string;
}

export function ProductQuantitySelector({
  quantity,
  onChange,
  min = 1,
  max = 999,
  disabled = false,
  className,
}: ProductQuantitySelectorProps) {
  return (
    <div
      role="group"
      aria-label="Cantidad del producto"
      className={cn(
        `
          inline-flex h-11 items-center
          overflow-hidden rounded-xl border
          border-slate-200 bg-slate-50

          dark:border-slate-700
          dark:bg-slate-800/60
        `,
        className,
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Disminuir cantidad"
        disabled={disabled || quantity <= min}
        onClick={() => onChange(Math.max(min, quantity - 1))}
        className="
          size-10 cursor-pointer rounded-none
          text-slate-600 hover:bg-brand-soft
          hover:text-brand-text

          dark:text-slate-300
          disabled:cursor-not-allowed
        "
      >
        <Minus className="size-4" />
      </Button>

      <span
        aria-live="polite"
        className="
          min-w-12 px-2 text-center
          text-sm font-semibold tabular-nums
        "
      >
        {quantity}
      </span>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Aumentar cantidad"
        disabled={disabled || quantity >= max}
        onClick={() => onChange(Math.min(max, quantity + 1))}
        className="
          size-10 cursor-pointer rounded-none
          text-slate-600 hover:bg-brand-soft
          hover:text-brand-text

          dark:text-slate-300
          disabled:cursor-not-allowed
        "
      >
        <Plus className="size-4" />
      </Button>
    </div>
  );
}
