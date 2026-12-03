export type OrderState =
  | "pending"
  | "preparing"
  | "cancelled"
  | "ready"
  | "delivered";

export interface OrderPharmacy {
  id: string;
  name: string | null;
  address: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
}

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
  pharmacy?: OrderPharmacy | null;
}

export interface OrderItem {
  id: string;
  amount: number | null;
  price: string | number | null;
  estimatedUnitPrice: string | number | null;
  productName: string | null;
  listingId: string | null;
  imageUrl: string | null;
}

export interface OrderDetail extends Order {
  items: OrderItem[];
}

export interface OrderPage {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  historyTotal: number;
  stateCounts: OrderStateCounts;
}

export type OrderStateCounts = Record<OrderState, number>;

export interface OrderOwner {
  userId: string;
  generation: number;
}
export interface OrderListInput extends OrderOwner {
  page: number;
  limit: number;
  search?: string;
  state?: OrderState;
  sort?: "newest" | "oldest";
}
export interface OrderDetailInput extends OrderOwner {
  orderId: string;
}
export interface CancelOrderInput extends OrderDetailInput {
  reason: string;
}
export type CancelOrderResult = Pick<
  Order,
  "id" | "state" | "voidedAt" | "voidReason"
>;
export interface OrderResponse<T> {
  data: T;
}

// Existing checkout contracts: do not change the checkout flow.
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
