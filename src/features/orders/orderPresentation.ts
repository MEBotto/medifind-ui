import type { Order, OrderState } from "./orderTypes";

export const orderStates: readonly OrderState[] = [
  "pending",
  "preparing",
  "ready",
  "delivered",
  "cancelled",
];
export const orderLabels: Record<OrderState, string> = {
  pending: "Pendiente",
  preparing: "En preparación",
  ready: "Listo para retirar",
  delivered: "Entregado",
  cancelled: "Cancelado",
};
export const orderDescriptions: Record<OrderState, string> = {
  pending: "Tu pedido fue registrado y está pendiente de preparación.",
  preparing: "La farmacia está preparando los productos solicitados.",
  ready: "Tu pedido está listo para retirar en la farmacia.",
  delivered: "La farmacia marcó tu pedido como entregado.",
  cancelled: "Este pedido fue cancelado.",
};
export function formatOrderDate(value: string | null) {
  if (!value) return "No disponible";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "No disponible"
    : new Intl.DateTimeFormat("es-AR", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}
export function formatOrderMoney(
  value: string | number | null | undefined,
): string | null {
  if (value == null || (typeof value === "string" && !value.trim()))
    return null;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0
    ? new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
      }).format(amount)
    : null;
}
export function getOrderEstimate(order: Order) {
  if (order.hasUnknownPrice) {
    return {
      label: "Subtotal conocido",
      amount: formatOrderMoney(order.estimatedKnownSubtotal) ?? "A confirmar",
      note: "Hay productos con precio pendiente de confirmación.",
    };
  }
  // A null estimate is deliberately different from an absent legacy field.
  const amount = formatOrderMoney(
    order.estimatedTotal !== undefined
      ? order.estimatedTotal
      : order.totalPrice,
  );
  return {
    label: "Total estimado",
    amount: amount ?? "A confirmar",
    note: "El precio definitivo se confirma en la farmacia.",
  };
}
export function canCancelOrder(order: Order) {
  return order.state === "pending" && Boolean(order.pharmacy?.id);
}
export function getOrderError(error: unknown) {
  if (typeof error === "object" && error !== null && "status" in error) {
    if (error.status === 409)
      return "El estado del pedido cambió o no se puede cancelar automáticamente. Actualizá el detalle.";
    if (error.status === 404) return "El pedido ya no está disponible.";
    if (error.status === 401 || error.status === 403)
      return "No tenés acceso a esta operación. Volvé a iniciar sesión.";
    if (error.status === "FETCH_ERROR" || error.status === "TIMEOUT_ERROR")
      return "No se pudo confirmar la operación. Actualizá el historial antes de reintentar.";
  }
  return "No se pudo completar la operación. Intentá nuevamente.";
}
