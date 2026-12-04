import { useRef } from "react";

import { EllipsisVertical, ArrowRight, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

import {
  canPharmacyCancelOrder,
  getPharmacyOrderAction,
} from "../utils/pharmacyOrderPresentation";

import type {
  PharmacyOrder,
  PharmacyOrderQuickAction,
} from "../types/pharmacyOrder.types";

interface Props {
  order: PharmacyOrder;

  onAction: (action: PharmacyOrderQuickAction) => void;
}

export function PharmacyOrderQuickActions({ order, onAction }: Props) {
  const openingDetail = useRef(false);

  const action = getPharmacyOrderAction(order.state);

  const canCancel = canPharmacyCancelOrder(order.state);

  if (!action && !canCancel) return null;

  function selectAction(kind: PharmacyOrderQuickAction["kind"]) {
    openingDetail.current = true;

    onAction({
      kind,
      expectedState: order.state,
    });
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={`Acciones del pedido ${order.number}`}
          className="
            size-9 shrink-0 cursor-pointer
            rounded-xl

            hover:border-brand/30
            hover:bg-brand-soft
            hover:text-brand-text
          "
        >
          <EllipsisVertical className="size-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={6}
        onCloseAutoFocus={(event) => {
          if (openingDetail.current) {
            event.preventDefault();

            openingDetail.current = false;
          }
        }}
        className="
          w-60 rounded-xl
          border-slate-200 p-1.5

          shadow-lg

          dark:border-slate-700
        "
      >
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Gestionar pedido #{order.number}
        </DropdownMenuLabel>

        {action && (
          <DropdownMenuItem
            onSelect={() => selectAction("transition")}
            className="
              cursor-pointer gap-2
              rounded-lg py-2.5

              focus:bg-brand-soft
              focus:text-brand-text
            "
          >
            <ArrowRight className="size-4 text-brand-text" />

            {action.label}
          </DropdownMenuItem>
        )}

        {action && canCancel && <DropdownMenuSeparator />}

        {canCancel && (
          <DropdownMenuItem
            onSelect={() => selectAction("cancel")}
            className="
              cursor-pointer gap-2
              rounded-lg py-2.5

              text-destructive

              focus:bg-destructive/10
              focus:text-destructive
            "
          >
            <XCircle className="size-4 text-destructive" />
            Cancelar pedido
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
