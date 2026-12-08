import { ResetFiltersButton } from "@/components/common/filters/FilterControls";
import "@/components/common/filters/filter-controls.css";
import { useEffect, type RefObject, type ReactNode } from "react";

import { SlidersHorizontal, X, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

import { OrdersFilters } from "./OrdersFilters";

import type { OrderStateCounts } from "../orderTypes";

import type { OrderStatusFilter } from "../filterOrders";

interface Props {
  dialogRef: RefObject<HTMLDialogElement | null>;

  open: boolean;

  onClose: () => void;

  status: OrderStatusFilter;

  stateCounts?: OrderStateCounts;

  onStatus: (value: OrderStatusFilter) => void;

  total?: number;

  isFetching: boolean;

  hasFilters: boolean;

  onReset: () => void;

  children?: ReactNode;
}

export function OrdersMobileFilters({
  dialogRef,
  open,
  onClose,

  status,
  stateCounts,
  onStatus,

  total,
  isFetching,

  hasFilters,
  onReset,

  children,
}: Props) {
  // Lock background scrolling.

  useEffect(() => {
    if (!open) return;

    const body = document.body;

    const html = document.documentElement;

    const previousBodyOverflow = body.style.overflow;

    const previousHtmlOverflow = html.style.overflow;

    const previousBodyOverscroll = body.style.overscrollBehavior;

    const previousHtmlOverscroll = html.style.overscrollBehavior;

    body.style.overflow = "hidden";

    html.style.overflow = "hidden";

    body.style.overscrollBehavior = "none";

    html.style.overscrollBehavior = "none";

    return () => {
      body.style.overflow = previousBodyOverflow;

      html.style.overflow = previousHtmlOverflow;

      body.style.overscrollBehavior = previousBodyOverscroll;

      html.style.overscrollBehavior = previousHtmlOverscroll;
    };
  }, [open]);

  // Close the mobile dialog on desktop.

  useEffect(() => {
    if (!open) return;

    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    const handleBreakpointChange = () => {
      if (mediaQuery.matches) {
        dialogRef.current?.close();
      }
    };

    mediaQuery.addEventListener("change", handleBreakpointChange);

    handleBreakpointChange();

    return () => {
      mediaQuery.removeEventListener("change", handleBreakpointChange);
    };
  }, [open, dialogRef]);

  function close() {
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      id="order-mobile-filters"
      aria-labelledby="order-mobile-filters-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          close();
        }
      }}
      className="
        fixed inset-y-0 right-0 left-auto

        m-0 h-dvh max-h-none
        w-full max-w-sm

        overflow-hidden
        overscroll-none

        border-0 bg-background p-0
        text-foreground shadow-2xl

        backdrop:bg-slate-950/50
        backdrop:backdrop-blur-sm
      "
    >
      <div
        className="
          flex h-full min-h-0
          flex-col overflow-hidden
        "
      >
        {/* Header */}

        <header
          className="
            flex shrink-0 items-center
            justify-between gap-3

            border-b border-border
            bg-background p-4
          "
        >
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="size-5 text-brand-text" />

            <h2
              id="order-mobile-filters-title"
              className="text-lg font-semibold"
            >
              Filtrar pedidos
            </h2>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={close}
            aria-label="Cerrar filtros"
            className="
              size-10 cursor-pointer rounded-xl

              hover:bg-brand-soft
              hover:text-brand-text
            "
          >
            <X className="size-5" />
          </Button>
        </header>

        {/* Scrollable filters */}

        <div
          className="
            catalog-scrollbar

            min-h-0 flex-1
            overflow-y-auto
            overscroll-contain px-4
          "
        >
          {open && (
            <>
              <OrdersFilters
                status={status}
                stateCounts={stateCounts}
                onStatus={onStatus}
                isFetching={isFetching}
                showHeader={false}
              />

              {children}
            </>
          )}
        </div>

        {/* Fixed footer */}

        <footer
          className="mf-filter-bar 
            shrink-0 space-y-2

            border-t border-border
            bg-background p-4

            pb-[max(1rem,env(safe-area-inset-bottom))]
          "
        >
          <Button
            type="button"
            onClick={close}
            disabled={isFetching}
            className="
              h-12 w-full cursor-pointer
              gap-2 rounded-xl

              bg-brand text-brand-foreground

              hover:bg-brand-hover

              disabled:cursor-not-allowed
            "
          >
            {isFetching ? (
              <>
                <LoaderCircle className="size-4 animate-spin" />
                Buscando pedidos...
              </>
            ) : total === undefined ? (
              "Ver resultados"
            ) : (
              <>
                Ver {total} {total === 1 ? "pedido" : "pedidos"}
              </>
            )}
          </Button>

          {hasFilters && (
            <ResetFiltersButton
              type="button"
              variant="ghost"
              onClick={onReset}
              className="
                h-10 w-full cursor-pointer
                rounded-xl text-muted-foreground

                hover:bg-brand-soft
                hover:text-brand-text
              "
            >
              Limpiar todos los filtros
            </ResetFiltersButton>
          )}
        </footer>
      </div>
    </dialog>
  );
}
