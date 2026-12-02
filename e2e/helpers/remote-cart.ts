import { expect, type Page } from "@playwright/test";

import { openCart } from "./cart";

export interface RemoteCartItem {
  listingId: string;
  productId: string;
  pharmacyId: string;
  name: string;
  pharmacyName: string;
  presentation: string | null;
  quantity: number;
  price: string | null;
  available: boolean;
  sufficientStock: boolean;
  updatedAt: string;
}

export interface RemoteCartResponse {
  status: string;
  data: {
    items: RemoteCartItem[];
  };
}

export function isCartEndpoint(url: string): boolean {
  const pathname = new URL(url).pathname;

  return /\/api\/cart\/?$/.test(pathname);
}

export function isIncrementEndpoint(url: string): boolean {
  const pathname = new URL(url).pathname;

  return /\/api\/cart\/items\/[^/]+\/increment\/?$/.test(pathname);
}

export function isMergeEndpoint(url: string): boolean {
  const pathname = new URL(url).pathname;

  return /\/api\/cart\/merge\/?$/.test(pathname);
}

export async function clearRemoteCart(page: Page): Promise<void> {
  await openCart(page);

  const clearButton = page.getByRole("button", {
    name: "Vaciar carrito",
    exact: true,
  });

  const emptyCart = page.getByText(/tu carrito está vacío/i);

  await expect
    .poll(async () => {
      return (await clearButton.isVisible()) || (await emptyCart.isVisible());
    })
    .toBe(true);

  if (!(await clearButton.isVisible())) {
    return;
  }

  await expect(clearButton).toBeEnabled();

  await clearButton.click();

  const dialog = page.getByRole("dialog", {
    name: "¿Vaciar el carrito?",
    exact: true,
  });

  await expect(dialog).toBeVisible();

  const confirmButton = dialog.getByRole("button", {
    name: "Vaciar carrito",
    exact: true,
  });

  await expect(confirmButton).toBeVisible();
  await expect(confirmButton).toBeEnabled();

  const [response] = await Promise.all([
    page.waitForResponse(
      (response) =>
        isCartEndpoint(response.url()) &&
        response.request().method() === "DELETE",
    ),

    confirmButton.click(),
  ]);

  expect(response.ok()).toBe(true);

  await expect(dialog).not.toBeVisible();
  await expect(clearButton).not.toBeVisible();
  await expect(emptyCart).toBeVisible();
}

export async function expectRemoteCartProduct(
  page: Page,
  productName: string,
): Promise<void> {
  await openCart(page);

  await expect(
    page
      .getByText(productName, {
        exact: true,
      })
      .first(),
  ).toBeVisible();
}

export async function readRemoteCart(page: Page): Promise<RemoteCartItem[]> {
  const [browserResponse] = await Promise.all([
    page.waitForResponse(
      (response) =>
        isCartEndpoint(response.url()) &&
        response.request().method() === "GET" &&
        response.ok(),
      {
        timeout: 30_000,
      },
    ),

    openCart(page),
  ]);

  // Reuse the authenticated request information,
  // without reading the browser response body.
  const request = browserResponse.request();

  const authorization = await request.headerValue("authorization");

  if (!authorization) {
    throw new Error("Authenticated cart request has no authorization header");
  }

  const response = await page.request.get(request.url(), {
    headers: {
      Authorization: authorization,
      "Cache-Control": "no-cache",
    },

    timeout: 15_000,
  });

  try {
    expect(response.ok()).toBe(true);

    const result: RemoteCartResponse = await response.json();

    expect(result.status).toBe("success");

    expect(Array.isArray(result.data.items)).toBe(true);

    return result.data.items;
  } finally {
    await response.dispose();
  }
}

export async function expectRemoteCartQuantity(
  page: Page,
  listingId: string,
  expectedQuantity: number,
): Promise<void> {
  const items = await readRemoteCart(page);

  const matchingItems = items.filter((item) => item.listingId === listingId);

  if (expectedQuantity === 0) {
    expect(matchingItems).toHaveLength(0);
    return;
  }

  expect(matchingItems).toHaveLength(1);

  expect(matchingItems[0].quantity).toBe(expectedQuantity);
}

export async function expectRemoteCartTotalQuantity(
  page: Page,
  expectedQuantity: number,
): Promise<void> {
  const items = await readRemoteCart(page);

  const quantity = items.reduce((total, item) => total + item.quantity, 0);

  expect(quantity).toBe(expectedQuantity);
}
