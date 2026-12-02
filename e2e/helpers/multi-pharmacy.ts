import { expect, type Page } from "@playwright/test";

import { addTestListingToCart, openCart } from "./cart";

import {
  isIncrementEndpoint,
  readRemoteCart,
  type RemoteCartItem,
} from "./remote-cart";

import {
  getConfirmButton,
  getPriceAcceptanceCheckbox,
  type CheckoutSession,
} from "./checkout";

import type { CheckoutGroup } from "./checkout-request";

function getSecondListingPath(): string {
  const path = process.env.E2E_SECOND_LISTING_PATH?.trim();

  if (
    !path ||
    !(
      path.startsWith("/dashboard/products/") ||
      path.startsWith("/dashboard/listings/")
    )
  ) {
    throw new Error("Invalid E2E_SECOND_LISTING_PATH");
  }

  return path;
}

export function buildCheckoutGroups(items: RemoteCartItem[]): CheckoutGroup[] {
  const groups = new Map<string, CheckoutGroup>();

  for (const item of items) {
    let group = groups.get(item.pharmacyId);

    if (!group) {
      group = {
        pharmacyId: item.pharmacyId,
        items: [],
      };

      groups.set(item.pharmacyId, group);
    }

    group.items.push({
      listingId: item.listingId,
      quantity: item.quantity,
    });
  }

  return Array.from(groups.values());
}

export function calculateExpectedEstimate(items: RemoteCartItem[]) {
  let cents = BigInt(0);

  let hasUnknownPrice = false;

  for (const item of items) {
    if (item.price === null) {
      hasUnknownPrice = true;
      continue;
    }

    expect(item.price).toMatch(/^\d+\.\d{2}$/);

    cents += BigInt(item.price.replace(".", "")) * BigInt(item.quantity);
  }

  const subtotal =
    `${cents / BigInt(100)}.` +
    (cents % BigInt(100)).toString().padStart(2, "0");

  return {
    estimatedTotal: hasUnknownPrice ? null : subtotal,

    estimatedKnownSubtotal: subtotal,

    hasUnknownPrice,
  };
}

export async function prepareMultiPharmacyReservation(page: Page): Promise<{
  items: RemoteCartItem[];
  groups: CheckoutGroup[];
  session: CheckoutSession;
}> {
  const firstIncrementPromise = page.waitForResponse(
    (response) =>
      isIncrementEndpoint(response.url()) &&
      response.request().method() === "POST",
  );

  await addTestListingToCart(page);

  const firstIncrement = await firstIncrementPromise;

  expect(firstIncrement.ok()).toBe(true);

  const request = firstIncrement.request();

  const authorization = await request.headerValue("authorization");

  if (!authorization) {
    throw new Error("Customer authorization header is missing");
  }

  const apiBaseUrl = request
    .url()
    .replace(/\/cart\/items\/[^/]+\/increment\/?$/, "");

  const session: CheckoutSession = {
    apiBaseUrl,
    authorization,
  };

  const firstCart = await readRemoteCart(page);

  expect(firstCart).toHaveLength(1);

  const firstItem = firstCart[0];

  expect(firstItem.quantity).toBe(1);

  expect(firstItem.price).not.toBeNull();

  // Add the second listing from another pharmacy.
  await page.goto(getSecondListingPath());

  const addButton = page.getByRole("button", {
    name: /agregar al carrito|añadir al carrito/i,
  });

  await expect(addButton).toBeVisible();

  await expect(addButton).toBeEnabled();

  const [secondIncrement] = await Promise.all([
    page.waitForResponse(
      (response) =>
        isIncrementEndpoint(response.url()) &&
        response.request().method() === "POST",
    ),

    addButton.click(),
  ]);

  expect(secondIncrement.ok()).toBe(true);

  const items = await readRemoteCart(page);

  expect(items).toHaveLength(2);

  const pharmacyIds = new Set(items.map((item) => item.pharmacyId));

  expect(pharmacyIds.size).toBe(2);

  for (const item of items) {
    expect(item.quantity).toBe(1);

    expect(item.available).toBe(true);

    expect(item.sufficientStock).toBe(true);
  }

  const unknownPriceItems = items.filter((item) => item.price === null);

  expect(unknownPriceItems).toHaveLength(1);

  const groups = buildCheckoutGroups(items);

  expect(groups).toHaveLength(2);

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
    items,
    groups,
    session,
  };
}
