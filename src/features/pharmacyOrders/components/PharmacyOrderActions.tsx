import { useState } from "react";

import {
  ArrowRight,
  LoaderCircle,
  XCircle,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import type { OrderState } from "@/features/orders/orderTypes";

import type { PharmacyOrderTargetState } from "../types/pharmacyOrder.types";

import {
  canPharmacyCancelOrder,
  getPharmacyOrderAction,
} from "../utils/pharmacyOrderPresentation";

interface Props {
  state: OrderState;

  busy: boolean;

  disabled: boolean;

  onClose: () => void;

  onTransition: (state: PharmacyOrderTargetState) => Promise<void>;

  onCancel: (reason: string) => Promise<void>;

  initialConfirmation?: "transition" | "cancel" | null;
}

export function PharmacyOrderActions({
  state,
  busy,
  disabled,
  onClose,
  onTransition,
  onCancel,
  initialConfirmation = null,
}: Props) {
  const [confirmation, setConfirmation] = useState<
    "transition" | "cancel" | null
  >(initialConfirmation);

  const [reason, setReason] = useState("");

  const action = getPharmacyOrderAction(state);

  const canCancel = canPharmacyCancelOrder(state);

  const validReason = reason.trim().length > 0 && reason.trim().length <= 500;

  function resetConfirmation() {
    setConfirmation(null);
    setReason("");
  }

  async function confirmAction() {
    if (busy || disabled) return;

    if (confirmation === "cancel") {
      if (!canCancel || !validReason) return;

      await onCancel(reason.trim());
    } else if (confirmation === "transition" && action) {
      await onTransition(action.state);
    }
  }

  return (
    <div className="space-y-4">
      {/* Confirmation panel */}

      {confirmation && (
        <section
          className={`
            space-y-3 rounded-xl border p-4

            ${
              confirmation === "cancel"
                ? `
                    border-red-200 bg-red-50/60

                    dark:border-red-900
                    dark:bg-red-950/20
                  `
                : `
                    border-sky-200 bg-sky-50/60

                    dark:border-sky-900
                    dark:bg-sky-950/20
                  `
            }
          `}
        >
          <div className="flex items-start gap-3">
            {confirmation === "cancel" ? (
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
            ) : (
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-text" />
            )}

            <div className="min-w-0 space-y-1">
              <h3 className="text-sm font-semibold">
                {confirmation === "cancel"
                  ? "¿Cancelar este pedido?"
                  : action?.title}
              </h3>

              <p className="text-xs leading-relaxed text-muted-foreground">
                {confirmation === "cancel"
                  ? "El pedido quedará cancelado y las unidades reservadas volverán al stock disponible."
                  : action?.description}
              </p>
            </div>
          </div>

          {/* Cancellation reason */}

          {confirmation === "cancel" && (
            <div className="space-y-2">
              <label
                htmlFor="pharmacy-cancel-reason"
                className="text-xs font-medium"
              >
                Motivo de cancelación
              </label>

              <textarea
                id="pharmacy-cancel-reason"
                value={reason}
                disabled={busy || disabled}
                onChange={(event) => setReason(event.target.value)}
                maxLength={500}
                rows={3}
                placeholder="Explicá el motivo de la cancelación..."
                className="
                  catalog-scrollbar

                  min-h-20 w-full resize-y

                  rounded-xl border border-slate-200
                  bg-white px-3 py-2

                  text-sm placeholder:text-muted-foreground

                  focus:border-brand
                  focus:outline-none
                  focus:ring-2 focus:ring-brand/20

                  disabled:opacity-60

                  dark:border-slate-700
                  dark:bg-slate-900
                "
              />

              <p className="text-right text-xs tabular-nums text-muted-foreground">
                {reason.length}/500
              </p>
            </div>
          )}

          {/* Confirmation buttons */}

          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={resetConfirmation}
              className="cursor-pointer rounded-xl"
            >
              Volver
            </Button>

            <Button
              type="button"
              variant={confirmation === "cancel" ? "destructive" : "default"}
              disabled={
                busy ||
                disabled ||
                (confirmation === "cancel" && (!validReason || !canCancel)) ||
                (confirmation === "transition" && !action)
              }
              onClick={() => void confirmAction()}
              className="
                cursor-pointer gap-2 rounded-xl
                disabled:cursor-not-allowed
              "
            >
              {busy && <LoaderCircle className="size-4 animate-spin" />}

              {busy
                ? "Procesando..."
                : confirmation === "cancel"
                  ? "Confirmar cancelación"
                  : "Confirmar"}
            </Button>
          </div>
        </section>
      )}

      {/* Default action buttons */}

      {!confirmation && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {canCancel && (
            <Button
              type="button"
              variant="outline"
              disabled={busy || disabled}
              onClick={() => setConfirmation("cancel")}
              className="
                mr-auto cursor-pointer gap-2

                rounded-xl border-red-200
                text-destructive

                hover:border-red-300
                hover:bg-red-50
                hover:text-destructive

                disabled:cursor-not-allowed

                dark:border-red-900
                dark:hover:bg-red-950/30
              "
            >
              <XCircle className="size-4" />
              Cancelar pedido
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onClose}
            className="cursor-pointer rounded-xl"
          >
            Cerrar
          </Button>

          {action && (
            <Button
              type="button"
              disabled={busy || disabled}
              onClick={() => setConfirmation("transition")}
              className="
                cursor-pointer gap-2 rounded-xl

                bg-brand text-brand-foreground
                hover:bg-brand-hover

                disabled:cursor-not-allowed
              "
            >
              {action.label}

              <ArrowRight className="size-4" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
