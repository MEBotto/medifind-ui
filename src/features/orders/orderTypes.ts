export type OrderState =
  | "pending"
  | "preparing"
  | "cancelled"
  | "ready"
  | "delivered";

export interface Order {
  id: string;
  number: number;
  date: string;
  totalPrice: string | number | null;
  estimatedTotal?: string | null;
  estimatedKnownSubtotal?: string | null;
  hasUnknownPrice?: boolean;
  state: OrderState;
  voidedAt: string | null;
  voidReason: string | null;
}

export interface OrderItem {
  id: string;
  amount: number | null;
  price: string | number | null;
}

export interface OrderOwner {
  userId: string;
  generation: number;
}

export interface OrderDetailInput extends OrderOwner {
  orderId: string;
}

export interface CheckoutRequestItem {
  listingId: string;
  quantity: number;
}

export interface CheckoutRequest {
  pharmacyId: string;
  items: CheckoutRequestItem[];
}

export type CheckoutMode = "direct" | "cart";

export interface CheckoutInput extends OrderOwner {
  groups: CheckoutRequest[];
  idempotencyKey: string;
  mode: CheckoutMode;
}

export interface CheckoutOrder extends Order {
  estimatedTotal: string | null;
  estimatedKnownSubtotal: string;
  hasUnknownPrice: boolean;
}

export interface CheckoutPendingOperation {
  userId: string;
  idempotencyKey: string;
  mode: CheckoutMode;
  groups: CheckoutRequest[];
}

export interface CheckoutResponse {
  data: CheckoutOrder[];
}
