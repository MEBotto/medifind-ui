import { expect, test } from "@playwright/test";

import { loginAsCustomer } from "../helpers/auth";

import { addTestListingToCart, openCart } from "../helpers/cart";

import {
  clearRemoteCart,
  expectRemoteCartQuantity,
  expectRemoteCartTotalQuantity,
  isIncrementEndpoint,
} from "../helpers/remote-cart";

interface IncrementAttempt {
  listingId: string;
  idempotencyKey: string | undefined;
  body: string | null;
  status: number;
}

test.describe("MediFind - Cart increment idempotency", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsCustomer(page);
    await clearRemoteCart(page);
  });

  test.afterEach(async ({ page }) => {
    await page.unrouteAll({
      behavior: "wait",
    });

    await clearRemoteCart(page);
  });

  test("should recover a committed increment without duplicating quantities", async ({
    page,
  }) => {
    const attempts: IncrementAttempt[] = [];

    let responseWasLost = false;

    await page.route("**/api/cart/items/*/increment", async (route) => {
      const request = route.request();

      if (request.method() !== "POST" || !isIncrementEndpoint(request.url())) {
        await route.continue();
        return;
      }

      const pathname = new URL(request.url()).pathname;

      const listingId = pathname.match(/\/items\/([^/]+)\/increment\/?$/)?.[1];

      if (!listingId) {
        await route.abort();

        throw new Error("Unable to extract listing ID");
      }

      const response = await route.fetch({
        maxRetries: 0,
      });

      attempts.push({
        listingId,

        idempotencyKey: request.headers()["idempotency-key"],

        body: request.postData(),

        status: response.status(),
      });

      if (!responseWasLost && response.ok()) {
        await route.abort("failed");

        responseWasLost = true;

        return;
      }

      await route.fulfill({
        response,
      });
    });

    await addTestListingToCart(page);

    await expect.poll(() => responseWasLost).toBe(true);

    expect(attempts).toHaveLength(1);

    const firstAttempt = attempts[0];

    expect(firstAttempt.idempotencyKey).toBeTruthy();

    expect(firstAttempt.status).toBeGreaterThanOrEqual(200);

    expect(firstAttempt.status).toBeLessThan(300);

    expect(JSON.parse(firstAttempt.body ?? "{}")).toEqual({
      quantity: 1,
    });

    // Recover the pending operation.
    await openCart(page);

    await page.reload();

    await expect
      .poll(() => attempts.length, {
        timeout: 30_000,

        message: "The pending increment should be retried",
      })
      .toBeGreaterThanOrEqual(2);

    const retryAttempt = attempts[1];

    expect(retryAttempt.listingId).toBe(firstAttempt.listingId);

    expect(retryAttempt.idempotencyKey).toBe(firstAttempt.idempotencyKey);

    expect(retryAttempt.body).toBe(firstAttempt.body);

    expect(retryAttempt.status).toBeGreaterThanOrEqual(200);

    expect(retryAttempt.status).toBeLessThan(300);

    // Wait until the cart becomes operational again.
    await expect(
      page.getByRole("button", {
        name: "Vaciar carrito",
        exact: true,
      }),
    ).toBeEnabled();

    // Verify the actual persisted quantity.
    await expectRemoteCartQuantity(page, firstAttempt.listingId, 1);

    await expectRemoteCartTotalQuantity(page, 1);

    await expect(
      page.getByRole("button", {
        name: "Vaciar carrito",
        exact: true,
      }),
    ).toBeEnabled();

    const attemptsBeforeReload = attempts.length;

    // Reload again and verify that the operation
    // is not executed after successful recovery.
    await page.reload();

    await expect(
      page.getByRole("button", {
        name: "Vaciar carrito",
        exact: true,
      }),
    ).toBeEnabled();

    await expectRemoteCartQuantity(page, firstAttempt.listingId, 1);

    expect(attempts.length).toBe(attemptsBeforeReload);
  });
});
