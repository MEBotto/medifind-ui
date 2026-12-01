import { Heart, LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";

interface PharmacyFavoriteButtonProps {
  pharmacyName: string;

  isFavorite: boolean;

  isLoading?: boolean;

  onClick: () => void;

  variant?: "icon" | "button";

  className?: string;
}

export function PharmacyFavoriteButton({
  pharmacyName,
  isFavorite,
  isLoading = false,
  onClick,
  variant = "icon",
  className,
}: PharmacyFavoriteButtonProps) {
  const label = isFavorite
    ? `Quitar ${pharmacyName} de favoritos`
    : `Agregar ${pharmacyName} a favoritos`;

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isFavorite}
      aria-busy={isLoading}
      title={label}
      disabled={isLoading}
      onClick={onClick}
      className={cn(
        `
          relative z-10 inline-flex shrink-0
          cursor-pointer items-center
          justify-center gap-2 rounded-xl

          transition-all duration-200
          active:scale-95

          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-brand/50

          disabled:cursor-wait
          disabled:opacity-60

          motion-reduce:transition-none
        `,

        variant === "icon" ? "size-9" : "h-11 border px-5 text-sm font-medium",

        isFavorite
          ? `
            border-rose-200 bg-rose-50
            text-rose-500 hover:bg-rose-100

            dark:border-rose-900
            dark:bg-rose-950/40
            dark:hover:bg-rose-950/70
          `
          : `
            border-border text-slate-400
            hover:bg-rose-50
            hover:text-rose-500

            dark:hover:bg-rose-950/40
          `,

        className,
      )}
    >
      {isLoading ? (
        <LoaderCircle
          className="
            size-5 animate-spin
            motion-reduce:animate-none
          "
          aria-hidden="true"
        />
      ) : (
        <Heart
          className={cn("size-5", isFavorite && "fill-current")}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      )}

      {variant === "button" && (
        <span>
          {isFavorite ? "Guardada en favoritos" : "Agregar a favoritos"}
        </span>
      )}
    </button>
  );
}
