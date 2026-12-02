import { expect, type Page } from "@playwright/test";

import { getTestListingPath } from "../config/env";

const GUEST_CART_STORAGE_KEY = "medifind:cart:guest:v1";

export interface GuestCartItem {
  listingId: string;
  productId: string;
  pharmacyId: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
}

export interface GuestCartSnapshot {
  batchId: string | null;
  revision: number;
  items: GuestCartItem[];
}

export async function openCart(page: Page): Promise<void> {
  await page.goto("/dashboard/cart");

  await expect(
    page.getByRole("heading", {
      name: "Mi carrito",
      exact: true,
    }),
  ).toBeVisible();
}

export async function openTestListing(page: Page): Promise<void> {
  await page.goto(getTestListingPath());
}

export async function addTestListingToCart(page: Page): Promise<void> {
  await openTestListing(page);

  const addButton = page.getByRole("button", {
    name: /agregar al carrito|añadir al carrito/i,
  });

  await expect(addButton).toBeVisible();
  await expect(addButton).toBeEnabled();

  await addButton.click();
}

export async function readGuestCart(
  page: Page,
): Promise<GuestCartSnapshot | null> {
  return page.evaluate((storageKey) => {
    const raw = window.localStorage.getItem(storageKey);

    if (!raw) {
      return null;
    }

    return JSON.parse(raw);
  }, GUEST_CART_STORAGE_KEY);
}

export async function getGuestCartQuantity(page: Page): Promise<number> {
  const cart = await readGuestCart(page);

  return cart?.items.reduce((total, item) => total + item.quantity, 0) ?? 0;
}

export async function expectGuestCartQuantity(
  page: Page,
  quantity: number,
): Promise<void> {
  await expect
    .poll(() => getGuestCartQuantity(page), {
      message: `Expected guest cart quantity to be ${quantity}`,
    })
    .toBe(quantity);
}

export async function getGuestCartItems(page: Page): Promise<GuestCartItem[]> {
  const cart = await readGuestCart(page);

  return cart?.items ?? [];
}
