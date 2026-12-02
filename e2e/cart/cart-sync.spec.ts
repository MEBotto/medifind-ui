import { expect, test } from "@playwright/test";

import { loginAsCustomer } from "../helpers/auth";

import {
  addTestListingToCart,
  expectGuestCartQuantity,
  getGuestCartItems,
  openCart,
} from "../helpers/cart";

import {
  clearRemoteCart,
  expectRemoteCartProduct,
  isIncrementEndpoint,
} from "../helpers/remote-cart";

interface MergedCartItem {
  listingId: string;
  productId: string;
  pharmacyId: string;
  name: string;
  quantity: number;
  available: boolean;
  sufficientStock: boolean;
}

interface MergeResponse {
  status: string;
  data: {
    items: MergedCartItem[];
    adjustments: unknown[];
    replayed: boolean;
  };
}

test.describe("MediFind - Remote cart synchronization", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsCustomer(page);
    await clearRemoteCart(page);
  });

  test.afterEach(async ({ page }) => {
    await clearRemoteCart(page);
  });

  test("should add a product to the authenticated cart", async ({ page }) => {
    const incrementResponse = page.waitForResponse(
      (response) =>
        isIncrementEndpoint(response.url()) &&
        response.request().method() === "POST",
    );

    await addTestListingToCart(page);

    const response = await incrementResponse;

    expect(response.ok()).toBe(true);

    await openCart(page);

    await expect(
      page.getByRole("button", {
        name: /vaciar carrito/i,
      }),
    ).toBeVisible();
  });

  test("should preserve the remote cart after reload", async ({ page }) => {
    const incrementResponse = page.waitForResponse(
      (response) =>
        isIncrementEndpoint(response.url()) &&
        response.request().method() === "POST",
    );

    await addTestListingToCart(page);

    const response = await incrementResponse;

    expect(response.ok()).toBe(true);

    await openCart(page);

    const clearButton = page.getByRole("button", {
      name: /vaciar carrito/i,
    });

    await expect(clearButton).toBeVisible();

    await page.reload();

    await expect(clearButton).toBeVisible();
  });
});

test.describe("MediFind - Guest cart transfer", () => {
  test("should transfer the guest cart after login", async ({
    page,
    browser,
  }) => {
    await loginAsCustomer(page);
    await clearRemoteCart(page);

    const guestContext = await browser.newContext({
      baseURL: new URL(page.url()).origin,

      geolocation: {
        latitude: -33.3346,
        longitude: -60.2108,
      },

      permissions: ["geolocation"],

      serviceWorkers: "block",
    });

    try {
      const guestPage = await guestContext.newPage();

      await addTestListingToCart(guestPage);

      await expectGuestCartQuantity(guestPage, 1);

      const guestItems = await getGuestCartItems(guestPage);

      expect(guestItems).toHaveLength(1);

      const guestItem = guestItems[0];

      const mergeResponse = guestPage.waitForResponse(
        (response) =>
          /\/api\/cart\/merge\/?$/.test(new URL(response.url()).pathname) &&
          response.request().method() === "POST",
      );

      await loginAsCustomer(guestPage);

      const response = await mergeResponse;

      expect(response.ok()).toBe(true);

      const result: MergeResponse = await response.json();

      expect(result.status).toBe("success");

      expect(result.data.adjustments).toHaveLength(0);

      expect(result.data.replayed).toBe(false);

      expect(result.data.items).toHaveLength(1);

      const transferredItem = result.data.items.find(
        (item) => item.listingId === guestItem.listingId,
      );

      expect(transferredItem).toBeDefined();

      if (!transferredItem) {
        throw new Error("Guest cart item was not transferred");
      }

      expect(transferredItem.productId).toBe(guestItem.productId);

      expect(transferredItem.pharmacyId).toBe(guestItem.pharmacyId);

      expect(transferredItem.quantity).toBe(guestItem.quantity);

      expect(transferredItem.available).toBe(true);

      expect(transferredItem.sufficientStock).toBe(true);

      // Verify that the local guest cart was cleared.
      await expectGuestCartQuantity(guestPage, 0);

      // Use the canonical product name returned by the API.
      await expectRemoteCartProduct(guestPage, transferredItem.name);

      // Verify persistence from another browser context.
      await expectRemoteCartProduct(page, transferredItem.name);
    } finally {
      await guestContext.close();
      await clearRemoteCart(page);
    }
  });
});
