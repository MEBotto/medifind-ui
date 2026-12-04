import type { OrderState } from "@/features/orders/orderTypes";

import type {
  PharmacyOrderTargetState,
  PharmacyOrderCustomer,
} from "../types/pharmacyOrder.types";

interface PharmacyOrderAction {
  state: PharmacyOrderTargetState;
  label: string;
  title: string;
  description: string;
  successMessage: string;
}

const actions: Partial<Record<OrderState, PharmacyOrderAction>> = {
  pending: {
    state: "preparing",
    label: "Comenzar preparación",
    title: "¿Comenzar a preparar el pedido?",
    description: "El pedido pasará a estar en preparación.",
    successMessage: "Pedido en preparación",
  },

  preparing: {
    state: "ready",
    label: "Marcar como listo",
    title: "¿El pedido está listo para retirar?",
    description:
      "Confirmá que todos los productos reservados estén preparados para su retiro.",
    successMessage: "Pedido listo para retirar",
  },

  ready: {
    state: "delivered",
    label: "Confirmar entrega",
    title: "¿Confirmar la entrega del pedido?",
    description:
      "Confirmá que el cliente recibió sus productos. Una vez entregado, el pedido no podrá cancelarse.",
    successMessage: "Entrega confirmada correctamente",
  },
};

export function getPharmacyOrderAction(state: OrderState) {
  return actions[state] ?? null;
}

export function canPharmacyCancelOrder(state: OrderState) {
  return state === "pending" || state === "preparing" || state === "ready";
}

export function getCustomerName(customer: PharmacyOrderCustomer | null) {
  const fullName = [customer?.firstName, customer?.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return fullName || customer?.username || "Cliente no informado";
}

export const pharmacyOrderDescriptions: Record<OrderState, string> = {
  pending: "El cliente está esperando que comiences a preparar su reserva.",

  preparing:
    "Prepará todos los productos reservados antes de marcar el pedido como listo.",

  ready: "El pedido está preparado y esperando que el cliente lo retire.",

  delivered: "La entrega del pedido fue confirmada correctamente.",

  cancelled: "El pedido fue cancelado.",
};

export function getPharmacyOrderError(error: unknown) {
  if (typeof error === "object" && error !== null && "status" in error) {
    switch (error.status) {
      case 409:
        return "El estado del pedido cambió o la operación ya no está disponible. Actualizá el detalle.";

      case 404:
        return "El pedido ya no está disponible.";

      case 401:
      case 403:
        return "No tenés autorización para realizar esta operación.";

      case "FETCH_ERROR":
      case "TIMEOUT_ERROR":
        return "No se pudo confirmar la operación. Actualizá el pedido antes de reintentar.";
    }
  }

  return "No se pudo completar la operación. Actualizá el detalle antes de reintentar.";
}
