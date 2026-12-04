import { Eye, UserRound, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

import { OrderStatusBadge } from "@/features/orders/components/OrderStatusBadge";

import {
  formatOrderDate,
  getOrderEstimate,
} from "@/features/orders/orderPresentation";

import type {
  PharmacyOrder,
  PharmacyOrderQuickAction,
} from "../types/pharmacyOrder.types";

import { PharmacyOrderQuickActions } from "./PharmacyOrderQuickActions";

interface Props {
  orders: PharmacyOrder[];

  onDetail: (id: string, action?: PharmacyOrderQuickAction) => void;
}

function CustomerInformation({ order }: { order: PharmacyOrder }) {
  const customer = order.customer;

  const fullName = [customer?.firstName, customer?.lastName]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div
        className="
          flex size-10 shrink-0
          items-center justify-center

          rounded-xl bg-brand-soft
          text-brand-text
        "
      >
        <UserRound className="size-5" />
      </div>

      <div className="min-w-0 space-y-1">
        <p className="wrap-anywhere text-sm font-medium">
          {fullName || customer?.username || "Cliente no informado"}
        </p>

        {fullName && customer?.username && (
          <p className="wrap-anywhere text-xs text-muted-foreground">
            @{customer.username}
          </p>
        )}
      </div>
    </div>
  );
}

const headerClassName = `
  px-4 py-4 text-left

  text-xs font-semibold
  tracking-wide text-muted-foreground
`;

export function PharmacyOrdersTable({ orders, onDetail }: Props) {
  return (
    <>
      {/* Desktop table */}

      <div
        className="
          hidden min-w-0 overflow-hidden

          rounded-2xl border border-slate-200
          bg-white shadow-sm

          xl:block

          dark:border-slate-800
          dark:bg-slate-900
        "
      >
        <div className="catalog-scrollbar overflow-x-auto">
          <table className="w-full min-w-165 border-collapse">
            <thead
              className="
                border-b border-slate-200
                bg-slate-50/80

                dark:border-slate-800
                dark:bg-slate-800/50
              "
            >
              <tr>
                <th scope="col" className={headerClassName}>
                  Pedido
                </th>

                <th scope="col" className={headerClassName}>
                  Cliente
                </th>

                <th scope="col" className={headerClassName}>
                  Estado
                </th>

                <th scope="col" className={headerClassName}>
                  Importe
                </th>

                <th scope="col" className={headerClassName}>
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody
              className="
                divide-y divide-slate-100
                dark:divide-slate-800
              "
            >
              {orders.map((order) => {
                const estimate = getOrderEstimate(order);

                return (
                  <tr
                    key={order.id}
                    className="
                      transition-colors duration-200

                      hover:bg-sky-50/40
                      dark:hover:bg-sky-950/20
                    "
                  >
                    {/* Order */}

                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        <p className="text-sm font-semibold">#{order.number}</p>

                        <p className="whitespace-nowrap text-xs text-muted-foreground">
                          {formatOrderDate(order.date)}
                        </p>
                      </div>
                    </td>

                    {/* Customer */}

                    <td className="max-w-64 px-4 py-4">
                      <CustomerInformation order={order} />
                    </td>

                    {/* Status */}

                    <td className="px-4 py-4">
                      <OrderStatusBadge state={order.state} />
                    </td>

                    {/* Estimated price */}

                    <td className="px-4 py-4">
                      <p className="whitespace-nowrap text-sm font-semibold tabular-nums">
                        {estimate.amount}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {estimate.label}
                      </p>
                    </td>

                    {/* Actions */}

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onDetail(order.id)}
                          aria-label={`Ver pedido ${order.number}`}
                          className="
                            h-9 cursor-pointer gap-2

                            rounded-xl border-sky-200
                            text-brand-text

                            hover:border-brand/30
                            hover:bg-brand-soft
                            hover:text-brand-text

                            dark:border-sky-900
                          "
                        >
                          <Eye className="size-4" />
                          Ver detalle
                        </Button>

                        <PharmacyOrderQuickActions
                          order={order}
                          onAction={(action) => onDetail(order.id, action)}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile and tablet cards */}

      <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:hidden">
        {orders.map((order) => {
          const estimate = getOrderEstimate(order);

          return (
            <article
              key={order.id}
              className="
                min-w-0 overflow-hidden

                rounded-2xl border border-slate-200
                bg-white shadow-sm

                dark:border-slate-800
                dark:bg-slate-900
              "
            >
              {/* Header */}

              <div
                className="
                  flex flex-wrap items-start
                  justify-between gap-3

                  border-b border-slate-100
                  p-4

                  dark:border-slate-800
                "
              >
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold">
                    Pedido #{order.number}
                  </h3>

                  <p className="text-xs text-muted-foreground">
                    {formatOrderDate(order.date)}
                  </p>
                </div>

                <OrderStatusBadge state={order.state} />
              </div>

              {/* Customer and price */}

              <div className="space-y-4 p-4">
                <CustomerInformation order={order} />

                <div
                  className="
                    flex flex-wrap items-center
                    justify-between gap-2

                    rounded-xl bg-slate-50 p-3

                    dark:bg-slate-800/50
                  "
                >
                  <span className="text-xs text-muted-foreground">
                    {estimate.label}
                  </span>

                  <span className="text-base font-semibold text-brand-text">
                    {estimate.amount}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onDetail(order.id)}
                    className="
                      h-10 min-w-0 flex-1
                      cursor-pointer gap-2

                      rounded-xl border-sky-200
                      text-brand-text

                      hover:bg-brand-soft
                      hover:text-brand-text

                      dark:border-sky-900
                    "
                  >
                    <Eye className="size-4" />
                    Ver detalle
                    <ChevronRight className="ml-auto size-4" />
                  </Button>

                  <PharmacyOrderQuickActions
                    order={order}
                    onAction={(action) => onDetail(order.id, action)}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
