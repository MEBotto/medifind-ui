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
  expectRemoteCartQuantity,
  expectRemoteCartTotalQuantity,
  isMergeEndpoint,
} from "../helpers/remote-cart";

interface MergeAttempt {
  idempotencyKey: string | undefined;
  body: string | null;
  status: number;
  replayed: boolean | undefined;
}

test.describe("MediFind - Guest cart merge idempotency", () => {
  test("should recover a committed merge without duplicating products", async ({
    page,
    browser,
  }) => {
    await loginAsCustomer(page);

    await clearRemoteCart(page);

    const guestContext = await browser.newContext({
      baseURL: new URL(page.url()).origin,

      locale: "es-AR",

      timezoneId: "America/Argentina/Buenos_Aires",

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

      const attempts: MergeAttempt[] = [];

      let responseWasLost = false;

      await guestPage.route("**/api/cart/merge", async (route) => {
        const request = route.request();

        if (request.method() !== "POST" || !isMergeEndpoint(request.url())) {
          await route.continue();
          return;
        }

        const response = await route.fetch({
          maxRetries: 0,
        });

        const result = response.ok() ? await response.json() : null;

        attempts.push({
          idempotencyKey: request.headers()["idempotency-key"],

          body: request.postData(),

          status: response.status(),

          replayed: result?.data?.replayed,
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

      await loginAsCustomer(guestPage);

      await expect
        .poll(() => responseWasLost, {
          timeout: 30_000,
        })
        .toBe(true);

      expect(attempts).toHaveLength(1);

      const firstAttempt = attempts[0];

      expect(firstAttempt.idempotencyKey).toBeTruthy();

      expect(firstAttempt.replayed).toBe(false);

      expect(firstAttempt.status).toBeGreaterThanOrEqual(200);

      expect(firstAttempt.status).toBeLessThan(300);

      // Recover the pending merge.
      await openCart(guestPage);

      await guestPage.reload();

      await expect
        .poll(() => attempts.length, {
          timeout: 30_000,

          message: "The pending merge should be retried",
        })
        .toBeGreaterThanOrEqual(2);

      const retryAttempt = attempts[1];

      expect(retryAttempt.idempotencyKey).toBe(firstAttempt.idempotencyKey);

      expect(retryAttempt.body).toBe(firstAttempt.body);

      expect(retryAttempt.replayed).toBe(true);

      expect(retryAttempt.status).toBeGreaterThanOrEqual(200);

      expect(retryAttempt.status).toBeLessThan(300);

      await expectGuestCartQuantity(guestPage, 0);

      await expect(
        guestPage.getByRole("button", {
          name: "Vaciar carrito",
          exact: true,
        }),
      ).toBeEnabled();

      // Verify the cart in the recovered session.
      await expectRemoteCartQuantity(
        guestPage,
        guestItem.listingId,
        guestItem.quantity,
      );

      await expectRemoteCartTotalQuantity(guestPage, guestItem.quantity);

      // Verify the same persisted cart from
      // another authenticated browser context.
      await expectRemoteCartQuantity(
        page,
        guestItem.listingId,
        guestItem.quantity,
      );

      await expectRemoteCartTotalQuantity(page, guestItem.quantity);

      const attemptsBeforeReload = attempts.length;

      await guestPage.reload();

      await expect(
        guestPage.getByRole("button", {
          name: "Vaciar carrito",
          exact: true,
        }),
      ).toBeEnabled();

      await expectRemoteCartQuantity(
        guestPage,
        guestItem.listingId,
        guestItem.quantity,
      );

      expect(attempts.length).toBe(attemptsBeforeReload);
    } finally {
      await guestContext.close();

      await clearRemoteCart(page);
    }
  });
});
