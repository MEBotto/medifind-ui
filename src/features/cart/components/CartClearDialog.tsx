import { useEffect, useRef } from "react";

import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

interface CartClearDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function CartClearDialog({
  open,
  onOpenChange,
  onConfirm,
}: CartClearDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Prevent background scrolling while the dialog is open.
  useEffect(() => {
    if (!open) return;

    const previousBodyOverflow = document.body.style.overflow;

    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;

      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [open]);

  const handleConfirm = () => {
    onConfirm();
    onOpenChange(false);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="clear-cart-title"
      aria-describedby="clear-cart-description"
      aria-modal="true"
      onClose={() => onOpenChange(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onOpenChange(false);
        }
      }}
      className="
        fixed inset-0 m-auto
        w-[calc(100%-2rem)] max-w-md
        max-h-[calc(100dvh-2rem)]
        overflow-y-auto overscroll-contain
        rounded-2xl border border-slate-200
        bg-white p-0 text-foreground shadow-2xl
        backdrop:bg-slate-950/50
        backdrop:backdrop-blur-sm
        dark:border-slate-800 dark:bg-slate-900
      "
    >
      <div className="space-y-5 p-6">
        <div className="flex size-12 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
          <Trash2 className="size-6" />
        </div>

        <div className="space-y-2">
          <h2 id="clear-cart-title" className="text-xl font-semibold">
            ¿Vaciar el carrito?
          </h2>

          <p
            id="clear-cart-description"
            className="text-sm leading-relaxed text-muted-foreground"
          >
            Se eliminarán todos los productos que agregaste al carrito. Esta
            acción no se puede deshacer.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            autoFocus
            onClick={() => onOpenChange(false)}
            className="cursor-pointer rounded-xl"
          >
            Cancelar
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            className="cursor-pointer gap-2 rounded-xl"
          >
            <Trash2 className="size-4" />
            Vaciar carrito
          </Button>
        </div>
      </div>
    </dialog>
  );
}
