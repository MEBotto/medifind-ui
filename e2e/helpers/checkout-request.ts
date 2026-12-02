import { type APIRequestContext } from "@playwright/test";

import type { CheckoutOrder, CheckoutSession } from "./checkout";

export interface CheckoutGroup {
  pharmacyId: string;

  items: {
    listingId: string;
    quantity: number;
  }[];
}

export interface CheckoutRequestResult {
  status: number;
  code?: string;
  message?: string;
  orders: CheckoutOrder[];
}

export async function requestCheckout(
  request: APIRequestContext,
  session: CheckoutSession,
  groups: CheckoutGroup[],
  idempotencyKey: string,
  mode: "cart" | "direct" = "cart",
): Promise<CheckoutRequestResult> {
  const response = await request.post(`${session.apiBaseUrl}/orders/checkout`, {
    headers: {
      Authorization: session.authorization,

      "Checkout-Mode": mode,

      "Idempotency-Key": idempotencyKey,
    },

    data: groups,

    timeout: 30_000,

    maxRetries: 0,
  });

  try {
    const result = await response.json();

    return {
      status: response.status(),

      code: result.code,

      message: result.message,

      orders: response.ok() && Array.isArray(result.data) ? result.data : [],
    };
  } finally {
    await response.dispose();
  }
}
