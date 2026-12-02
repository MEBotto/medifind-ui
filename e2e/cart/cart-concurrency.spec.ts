import { expect, test } from "@playwright/test";

import { loginAsCustomer } from "../helpers/auth";

import {
  addTestListingToCart,
  openCart,
  openTestListing,
} from "../helpers/cart";

import {
  clearRemoteCart,
  isIncrementEndpoint,
  readRemoteCart,
} from "../helpers/remote-cart";

test.describe("MediFind - Cart concurrency", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsCustomer(page);
    await clearRemoteCart(page);
  });

  test.afterEach(async ({ page }) => {
    await clearRemoteCart(page);
  });

  test("should preserve concurrent increments from multiple tabs", async ({
    page,
    context,
  }) => {
    const secondPage = await context.newPage();

    try {
      await Promise.all([openTestListing(page), openTestListing(secondPage)]);

      const firstAddButton = page.getByRole("button", {
        name: /agregar al carrito|añadir al carrito/i,
      });

      const secondAddButton = secondPage.getByRole("button", {
        name: /agregar al carrito|añadir al carrito/i,
      });

      await expect(firstAddButton).toBeVisible();
      await expect(secondAddButton).toBeVisible();

      await expect(firstAddButton).toBeEnabled();
      await expect(secondAddButton).toBeEnabled();

      const firstResponsePromise = page.waitForResponse(
        (response) =>
          isIncrementEndpoint(response.url()) &&
          response.request().method() === "POST",
      );

      const secondResponsePromise = secondPage.waitForResponse(
        (response) =>
          isIncrementEndpoint(response.url()) &&
          response.request().method() === "POST",
      );

      // Submit both increments concurrently.
      await Promise.all([firstAddButton.click(), secondAddButton.click()]);

      const [firstResponse, secondResponse] = await Promise.all([
        firstResponsePromise,
        secondResponsePromise,
      ]);

      expect(firstResponse.ok()).toBe(true);
      expect(secondResponse.ok()).toBe(true);

      const firstRequest = firstResponse.request();
      const secondRequest = secondResponse.request();

      const firstKey = await firstRequest.headerValue("idempotency-key");

      const secondKey = await secondRequest.headerValue("idempotency-key");

      expect(firstKey).toBeTruthy();
      expect(secondKey).toBeTruthy();

      // Independent operations must use different keys.
      expect(firstKey).not.toBe(secondKey);

      expect(firstRequest.postDataJSON()).toEqual({
        quantity: 1,
      });

      expect(secondRequest.postDataJSON()).toEqual({
        quantity: 1,
      });

      expect(firstRequest.url()).toBe(secondRequest.url());

      const listingId = new URL(firstRequest.url()).pathname.match(
        /\/items\/([^/]+)\/increment\/?$/,
      )?.[1];

      expect(listingId).toBeTruthy();

      // Verify the final persisted cart.
      const items = await readRemoteCart(page);

      expect(items).toHaveLength(1);

      expect(items[0].listingId).toBe(listingId);

      expect(items[0].quantity).toBe(2);

      // Verify the same state from the second tab.
      const secondTabItems = await readRemoteCart(secondPage);

      expect(secondTabItems).toHaveLength(1);

      expect(secondTabItems[0].listingId).toBe(listingId);

      expect(secondTabItems[0].quantity).toBe(2);
    } finally {
      await secondPage.close();
    }
  });

  test("should synchronize remote cart changes across tabs without reload", async ({
    page,
    context,
  }) => {
    const secondPage = await context.newPage();

    try {
      await openCart(secondPage);

      const emptyCart = secondPage.getByText(/tu carrito está vacío/i);

      const clearButton = secondPage.getByRole("button", {
        name: "Vaciar carrito",
        exact: true,
      });

      await expect(emptyCart).toBeVisible();

      await expect(clearButton).not.toBeVisible();

      // Detect unexpected document navigations.
      let documentNavigations = 0;

      secondPage.on("framenavigated", (frame) => {
        if (frame === secondPage.mainFrame()) {
          documentNavigations++;
        }
      });

      const incrementResponsePromise = page.waitForResponse(
        (response) =>
          isIncrementEndpoint(response.url()) &&
          response.request().method() === "POST",
      );

      // Add a product from the first tab.
      await addTestListingToCart(page);

      const incrementResponse = await incrementResponsePromise;

      expect(incrementResponse.ok()).toBe(true);

      // The second tab should update automatically.
      await expect(clearButton).toBeVisible({
        timeout: 30_000,
      });

      await expect(clearButton).toBeEnabled();

      await expect(emptyCart).not.toBeVisible();

      const result = await incrementResponse.json();

      expect(result.data.items).toHaveLength(1);

      const product = result.data.items[0];

      expect(product.quantity).toBe(1);

      await expect(
        secondPage
          .getByText(product.name, {
            exact: true,
          })
          .first(),
      ).toBeVisible();

      // Clear the cart from the first tab.
      await clearRemoteCart(page);

      // The second tab should become empty automatically.
      await expect(emptyCart).toBeVisible({
        timeout: 30_000,
      });

      await expect(clearButton).not.toBeVisible();

      // No manual reload or document navigation
      // should have been necessary.
      expect(documentNavigations).toBe(0);
    } finally {
      await secondPage.close();
    }
  });
});
