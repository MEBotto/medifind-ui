import type {
  Order,
  OrderDetail,
  OrderPage,
  OrderListInput,
  OrderOwner,
  CancelOrderResult,
  OrderState,
} from "@/features/orders/orderTypes";

export interface PharmacyOrderCustomer {
  id: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
}

export interface PharmacyOrder extends Order {
  customer: PharmacyOrderCustomer | null;
}

export interface PharmacyOrderDetail extends OrderDetail {
  customer: PharmacyOrderCustomer | null;

  activity: PharmacyOrderActivity[];
}

export interface PharmacyOrderOwner extends OrderOwner {
  pharmacyId: string;
}

export interface PharmacyOrderListInput extends OrderListInput {
  pharmacyId: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface PharmacyOrderDetailInput extends PharmacyOrderOwner {
  orderId: string;
}

export interface PharmacyOrderPage extends Omit<OrderPage, "orders"> {
  orders: PharmacyOrder[];
}

// Available state transitions

export type PharmacyOrderTargetState = "preparing" | "ready" | "delivered";

export interface UpdatePharmacyOrderStateInput extends PharmacyOrderDetailInput {
  state: PharmacyOrderTargetState;
}

export interface UpdatePharmacyOrderStateResult {
  id: string;
  state: PharmacyOrderTargetState;
}

// Cancellation

export interface CancelPharmacyOrderInput extends PharmacyOrderDetailInput {
  reason: string;
}

export type CancelPharmacyOrderResult = CancelOrderResult;

export type PharmacyOrderDatePeriod =
  | "all"
  | "today"
  | "week"
  | "month"
  | "custom";

export interface PharmacyOrderDateFilter {
  period: PharmacyOrderDatePeriod;
  dateFrom?: string;
  dateTo?: string;
}

export interface PharmacyOrderActivity {
  id: string;

  kind: "registered" | "state_changed" | "cancelled";

  state: OrderState | null;

  occurredAt: string | null;

  actor: {
    kind: "staff" | "customer" | "unknown";

    username: string | null;
  };
}

export interface PharmacyOrderQuickAction {
  kind: "transition" | "cancel";

  expectedState: OrderState;
}
