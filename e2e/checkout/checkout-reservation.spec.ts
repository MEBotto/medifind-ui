import { expect, test } from "@playwright/test";

import { loginAsCustomer } from "../helpers/auth";

import {
  clearRemoteCart,
  expectRemoteCartTotalQuantity,
} from "../helpers/remote-cart";

import {
  cancelRemoteOrder,
  cancelTestOrders,
  getConfirmButton,
  getRemoteOrder,
  isCheckoutEndpoint,
  prepareReservation,
  type CheckoutResponse,
  type CheckoutSession,
} from "../helpers/checkout";

test.describe("MediFind - Checkout reservations", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsCustomer(page);

    await clearRemoteCart(page);
  });

  test("should create a reservation, consume the cart and allow cancellation", async ({
    page,
  }) => {
    const createdOrderIds = new Set<string>();

    let session: CheckoutSession | undefined;

    let checkoutResult: CheckoutResponse | undefined;

    let checkoutStatus: number | undefined;

    let checkoutMode: string | undefined;

    let idempotencyKey: string | undefined;

    let checkoutBody: unknown;

    try {
      const prepared = await prepareReservation(page);

      session = prepared.session;

      const item = prepared.item;

      await page.route("**/api/orders/checkout", async (route) => {
        const request = route.request();

        if (request.method() !== "POST" || !isCheckoutEndpoint(request.url())) {
          await route.continue();
          return;
        }

        checkoutMode = request.headers()["checkout-mode"];

        idempotencyKey = request.headers()["idempotency-key"];

        checkoutBody = request.postDataJSON();

        const response = await route.fetch({
          maxRetries: 0,
        });

        checkoutStatus = response.status();

        if (response.ok()) {
          const result: CheckoutResponse = await response.json();

          // Track created orders before returning
          // the response to the application.
          for (const order of result.data) {
            createdOrderIds.add(order.id);
          }

          checkoutResult = result;
        }

        await route.fulfill({
          response,
        });
      });

      await getConfirmButton(page).click();

      await expect
        .poll(() => checkoutStatus, {
          timeout: 30_000,

          message: "Checkout should create the reservation",
        })
        .toBe(201);

      await expect
        .poll(() => checkoutResult, {
          timeout: 30_000,
        })
        .toBeDefined();

      if (!checkoutResult) {
        throw new Error("Checkout response was not captured");
      }

      const result = checkoutResult as CheckoutResponse;

      expect(checkoutMode).toBe("cart");

      expect(idempotencyKey).toBeTruthy();

      expect(checkoutBody).toEqual([
        {
          pharmacyId: item.pharmacyId,

          items: [
            {
              listingId: item.listingId,
              quantity: item.quantity,
            },
          ],
        },
      ]);

      expect(result.status).toBe("success");

      expect(result.data).toHaveLength(1);

      const order = result.data[0];

      expect(order.id).toBeTruthy();

      expect(order.state).toBe("pending");

      expect(order.voidedAt).toBeNull();

      expect(order.voidReason).toBeNull();

      expect(order.hasUnknownPrice).toBe(item.price === null);

      if (item.price !== null) {
        const expectedTotal = Number(item.price) * item.quantity;

        expect(Number(order.estimatedTotal)).toBeCloseTo(expectedTotal, 2);

        expect(Number(order.estimatedKnownSubtotal)).toBeCloseTo(
          expectedTotal,
          2,
        );
      } else {
        expect(order.estimatedTotal).toBeNull();
      }

      // Verify that the reservation exists
      // in the backend.
      const persistedOrder = await getRemoteOrder(page, session, order.id);

      expect(persistedOrder.id).toBe(order.id);

      expect(persistedOrder.state).toBe("pending");

      // Wait for the application to finish
      // processing the successful checkout.
      await expect(getConfirmButton(page)).not.toBeVisible({
        timeout: 30_000,
      });

      // Checkout must consume the purchased cart.
      await expectRemoteCartTotalQuantity(page, 0);

      // Cancel the reservation using the real API.
      await cancelRemoteOrder(page, session, order.id);

      const cancelledOrder = await getRemoteOrder(page, session, order.id);

      expect(cancelledOrder.state).toBe("cancelled");

      expect(cancelledOrder.voidedAt).toBeTruthy();

      // Cancelling an order must not restore
      // the purchased items to the cart.
      await expectRemoteCartTotalQuantity(page, 0);
    } finally {
      await page.unrouteAll({
        behavior: "wait",
      });

      try {
        if (session) {
          await cancelTestOrders(page, session, createdOrderIds);
        }
      } finally {
        await clearRemoteCart(page);
      }
    }
  });
});
