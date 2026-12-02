import { expect, test } from "@playwright/test";

import { loginAsCustomer } from "../helpers/auth";

import { createAdminSession, type AdminSession } from "../helpers/admin";

import {
  clearRemoteCart,
  expectRemoteCartTotalQuantity,
} from "../helpers/remote-cart";

import {
  cancelTestOrders,
  getConfirmButton,
  getRemoteOrder,
  isCheckoutEndpoint,
  prepareReservation,
  type CheckoutResponse,
  type CheckoutSession,
} from "../helpers/checkout";

import { expectInventoryStock, readInventoryStock } from "../helpers/inventory";

interface CheckoutAttempt {
  idempotencyKey: string | undefined;
  mode: string | undefined;
  body: unknown;
  status: number;
  orderIds: string[];
}

interface InventorySnapshot {
  pharmacyId: string;
  listingId: string;
  initialStock: number;
  quantity: number;
}

test.describe("MediFind - Checkout idempotency", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsCustomer(page);

    await clearRemoteCart(page);
  });

  test("should recover a lost checkout response without creating duplicate reservations", async ({
    page,
    playwright,
  }) => {
    test.setTimeout(120_000);

    const adminRequest = await playwright.request.newContext();

    const attempts: CheckoutAttempt[] = [];

    const createdOrderIds = new Set<string>();

    let customerSession: CheckoutSession | undefined;

    let adminSession: AdminSession | undefined;

    let inventory: InventorySnapshot | undefined;

    let responseWasLost = false;

    try {
      // Prepare a real checkout.
      const prepared = await prepareReservation(page);

      customerSession = prepared.session;

      const item = prepared.item;

      // Authenticate the administrator using
      // an independent API context.
      adminSession = await createAdminSession(
        adminRequest,
        customerSession.apiBaseUrl,
      );

      const initialStock = await readInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
      );

      expect(initialStock).toBeGreaterThanOrEqual(item.quantity);

      inventory = {
        pharmacyId: item.pharmacyId,
        listingId: item.listingId,
        initialStock,
        quantity: item.quantity,
      };

      console.log(`[E2E] Initial stock: ${initialStock}`);

      // Intercept checkout requests.
      await page.route("**/api/orders/checkout", async (route) => {
        const request = route.request();

        if (request.method() !== "POST" || !isCheckoutEndpoint(request.url())) {
          await route.continue();
          return;
        }

        // Execute the real request against
        // the backend.
        const response = await route.fetch({
          maxRetries: 0,
        });

        try {
          const attempt: CheckoutAttempt = {
            idempotencyKey: request.headers()["idempotency-key"],

            mode: request.headers()["checkout-mode"],

            body: request.postDataJSON(),

            status: response.status(),

            orderIds: [],
          };

          if (response.ok()) {
            const result: CheckoutResponse = await response.json();

            attempt.orderIds = result.data.map((order) => order.id);

            for (const orderId of attempt.orderIds) {
              createdOrderIds.add(orderId);
            }
          }

          attempts.push(attempt);

          // The backend successfully creates
          // the reservation, but the browser
          // never receives the response.
          if (attempts.length === 1 && response.ok()) {
            await route.abort("failed");

            responseWasLost = true;

            return;
          }

          // Subsequent attempts receive
          // the actual backend response.
          await route.fulfill({
            response,
          });
        } finally {
          await response.dispose();
        }
      });

      // First checkout attempt.
      await getConfirmButton(page).click();

      await expect
        .poll(() => responseWasLost, {
          timeout: 30_000,

          message: "The first checkout response should be lost",
        })
        .toBe(true);

      expect(attempts).toHaveLength(1);

      const firstAttempt = attempts[0];

      expect(firstAttempt.status).toBe(201);

      expect(firstAttempt.mode).toBe("cart");

      expect(firstAttempt.idempotencyKey).toBeTruthy();

      expect(firstAttempt.orderIds).toHaveLength(1);

      expect(firstAttempt.body).toEqual([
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

      const originalOrderId = firstAttempt.orderIds[0];

      const expectedReservedStock = initialStock - item.quantity;

      // The reservation exists even though
      // the frontend did not receive the response.
      const originalOrder = await getRemoteOrder(
        page,
        customerSession,
        originalOrderId,
      );

      expect(originalOrder.id).toBe(originalOrderId);

      expect(originalOrder.state).toBe("pending");

      await expectInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
        expectedReservedStock,
      );

      console.log(`[E2E] Stock after lost response: ${expectedReservedStock}`);

      // The application should expose a recovery
      // action instead of creating a new checkout.
      const recoverButton = page.getByRole("button", {
        name: "Recuperar reserva",
        exact: true,
      });

      await expect(recoverButton).toBeVisible({
        timeout: 30_000,
      });

      await expect(recoverButton).toBeEnabled();

      // Reload to verify that the pending checkout
      // survives a complete application restart.
      await page.reload();

      await expect(recoverButton).toBeVisible({
        timeout: 30_000,
      });

      await expect(recoverButton).toBeEnabled();

      expect(attempts).toHaveLength(1);

      // Recover the original reservation.
      await recoverButton.click();

      await expect
        .poll(() => attempts.length, {
          timeout: 30_000,
        })
        .toBe(2);

      const retryAttempt = attempts[1];

      expect(retryAttempt.status).toBe(201);

      // The recovery must reuse the original
      // idempotency key and checkout payload.
      expect(retryAttempt.idempotencyKey).toBe(firstAttempt.idempotencyKey);

      expect(retryAttempt.mode).toBe(firstAttempt.mode);

      expect(retryAttempt.body).toEqual(firstAttempt.body);

      // The backend must return the original order.
      expect(retryAttempt.orderIds).toEqual(firstAttempt.orderIds);

      expect(createdOrderIds.size).toBe(1);

      // Stock must not decrease a second time.
      await expectInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
        expectedReservedStock,
      );

      console.log(`[E2E] Stock after recovery: ${expectedReservedStock}`);

      // Wait for the application to finish
      // recovering the checkout.
      await expect(recoverButton).not.toBeVisible({
        timeout: 30_000,
      });

      await expect(getConfirmButton(page)).not.toBeVisible();

      // The remote cart must remain empty.
      await expectRemoteCartTotalQuantity(page, 0);

      // Reopening checkout must not replay
      // an already recovered reservation.
      await page.goto("/dashboard/checkout");

      await expect(
        page.getByRole("heading", {
          name: "Tu carrito está vacío",
          exact: true,
        }),
      ).toBeVisible();

      await expect(recoverButton).not.toBeVisible();

      expect(attempts).toHaveLength(2);

      await expectInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
        expectedReservedStock,
      );

      console.log("[E2E] Checkout recovered successfully");

      console.log("[E2E] Unique reservations created: 1");
    } finally {
      try {
        await page.unrouteAll({
          behavior: "wait",
        });

        if (customerSession) {
          await cancelTestOrders(page, customerSession, createdOrderIds);
        }

        if (adminSession && inventory) {
          await expectInventoryStock(
            adminRequest,
            adminSession,
            inventory.pharmacyId,
            inventory.listingId,
            inventory.initialStock,
          );

          console.log(
            `[E2E] Final stock after cleanup: ${inventory.initialStock}`,
          );
        }
      } finally {
        try {
          await clearRemoteCart(page);
        } finally {
          await adminRequest.dispose();
        }
      }
    }
  });
});
