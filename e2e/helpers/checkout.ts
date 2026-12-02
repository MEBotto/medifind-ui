import { expect, type Page } from "@playwright/test";

import { addTestListingToCart, openCart } from "./cart";

import { isIncrementEndpoint, readRemoteCart } from "./remote-cart";

export interface CheckoutOrder {
  id: string;
  number: number;
  date: string;
  estimatedTotal: string | null;
  estimatedKnownSubtotal: string;
  hasUnknownPrice: boolean;
  totalPrice: string | null;
  state: string;
  voidedAt: string | null;
  voidReason: string | null;
}

export interface CheckoutResponse {
  status: string;
  data: CheckoutOrder[];
}

export interface CheckoutSession {
  apiBaseUrl: string;
  authorization: string;
}

export function isCheckoutEndpoint(url: string): boolean {
  return /\/api\/orders\/checkout\/?$/.test(new URL(url).pathname);
}

export function getConfirmButton(page: Page) {
  return page.getByRole("button", {
    name: "Confirmar reserva",
    exact: true,
  });
}

export function getPriceAcceptanceCheckbox(page: Page) {
  return page.getByRole("checkbox", {
    name: /entiendo que los precios son estimados/i,
  });
}

export async function prepareReservation(page: Page) {
  const incrementResponsePromise = page.waitForResponse(
    (response) =>
      isIncrementEndpoint(response.url()) &&
      response.request().method() === "POST",
  );

  await addTestListingToCart(page);

  const response = await incrementResponsePromise;

  expect(response.ok()).toBe(true);

  const request = response.request();

  const authorization = await request.headerValue("authorization");

  if (!authorization) {
    throw new Error("Authenticated request has no authorization header");
  }

  const apiBaseUrl = request
    .url()
    .replace(/\/cart\/items\/[^/]+\/increment\/?$/, "");

  const session: CheckoutSession = {
    apiBaseUrl,
    authorization,
  };

  const items = await readRemoteCart(page);

  expect(items).toHaveLength(1);

  const item = items[0];

  expect(item.quantity).toBe(1);
  expect(item.available).toBe(true);
  expect(item.sufficientStock).toBe(true);

  await openCart(page);

  const checkoutLink = page.getByRole("link", {
    name: /continuar|checkout|reserva/i,
  });

  await expect(checkoutLink).toBeVisible();

  await checkoutLink.click();

  await expect(page).toHaveURL(/\/dashboard\/checkout\/?$/);

  await expect(
    page.getByRole("heading", {
      name: "Confirmar reserva",
      exact: true,
    }),
  ).toBeVisible();

  const checkbox = getPriceAcceptanceCheckbox(page);

  await expect(checkbox).toBeVisible();

  await checkbox.check();

  await expect(getConfirmButton(page)).toBeEnabled();

  return {
    item,
    session,
  };
}

export async function getRemoteOrder(
  page: Page,
  session: CheckoutSession,
  orderId: string,
) {
  const response = await page.request.get(
    `${session.apiBaseUrl}/orders/me/${orderId}`,
    {
      headers: {
        Authorization: session.authorization,
        "Cache-Control": "no-cache",
      },
    },
  );

  try {
    expect(response.ok()).toBe(true);

    const result = await response.json();

    expect(result.status).toBe("success");

    return result.data;
  } finally {
    await response.dispose();
  }
}

export async function cancelRemoteOrder(
  page: Page,
  session: CheckoutSession,
  orderId: string,
): Promise<void> {
  const response = await page.request.post(
    `${session.apiBaseUrl}/orders/me/${orderId}/cancel`,
    {
      headers: {
        Authorization: session.authorization,
      },

      data: {
        reason: "Cancelación automática de prueba E2E",
      },
    },
  );

  try {
    expect(response.ok(), `Unable to cancel test order ${orderId}`).toBe(true);

    const result = await response.json();

    expect(result.status).toBe("success");

    expect(result.data.id).toBe(orderId);

    expect(result.data.state).toBe("cancelled");

    expect(result.data.voidedAt).toBeTruthy();
  } finally {
    await response.dispose();
  }
}

export async function cancelTestOrders(
  page: Page,
  session: CheckoutSession,
  orderIds: Iterable<string>,
): Promise<void> {
  const errors: unknown[] = [];

  for (const orderId of new Set(orderIds)) {
    try {
      await cancelRemoteOrder(page, session, orderId);
    } catch (error) {
      errors.push(error);
    }
  }

  if (errors.length > 0) {
    throw new AggregateError(
      errors,
      "Unable to cancel one or more test orders",
    );
  }
}
