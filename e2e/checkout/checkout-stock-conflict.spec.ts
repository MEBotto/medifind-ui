import { expect, test } from "@playwright/test";

import { loginAsCustomer } from "../helpers/auth";

import { createAdminSession, type AdminSession } from "../helpers/admin";

import {
  clearRemoteCart,
  readRemoteCart,
  expectRemoteCartTotalQuantity,
} from "../helpers/remote-cart";

import {
  cancelTestOrders,
  getConfirmButton,
  getPriceAcceptanceCheckbox,
  isCheckoutEndpoint,
  prepareReservation,
  type CheckoutResponse,
  type CheckoutSession,
} from "../helpers/checkout";

import {
  expectInventoryStock,
  readInventoryItem,
  updateInventoryStock,
} from "../helpers/inventory";

interface InventorySnapshot {
  pharmacyId: string;
  listingId: string;
  initialStock: number;
}

interface CheckoutAttempt {
  idempotencyKey: string | undefined;
  mode: string | undefined;
  body: unknown;
  status: number;
  code?: string;
}

test.describe("MediFind - Checkout stock conflicts", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsCustomer(page);

    await clearRemoteCart(page);
  });

  test("should reject unavailable stock and allow a new checkout after inventory recovery", async ({
    page,
    playwright,
  }) => {
    test.setTimeout(120_000);

    const adminRequest = await playwright.request.newContext();

    const createdOrderIds = new Set<string>();

    const attempts: CheckoutAttempt[] = [];

    let customerSession: CheckoutSession | undefined;

    let adminSession: AdminSession | undefined;

    let inventory: InventorySnapshot | undefined;

    let inventoryNeedsRestore = false;

    try {
      const prepared = await prepareReservation(page);

      customerSession = prepared.session;

      const session = prepared.session;

      const item = prepared.item;

      const administrator = await createAdminSession(
        adminRequest,
        session.apiBaseUrl,
      );

      adminSession = administrator;

      const initialInventory = await readInventoryItem(
        adminRequest,
        administrator,
        item.pharmacyId,
        item.listingId,
      );

      expect(initialInventory.active).toBe(true);

      expect(initialInventory.quantity).toBeGreaterThanOrEqual(item.quantity);

      const initialStock = initialInventory.quantity;

      inventory = {
        pharmacyId: item.pharmacyId,
        listingId: item.listingId,
        initialStock,
      };

      console.log(`[E2E] Initial stock: ${initialStock}`);

      await page.route("**/api/orders/checkout", async (route) => {
        const request = route.request();

        if (request.method() !== "POST" || !isCheckoutEndpoint(request.url())) {
          await route.continue();
          return;
        }

        // Exhaust inventory immediately before
        // the first checkout reaches the backend.
        if (attempts.length === 0) {
          inventoryNeedsRestore = true;

          await updateInventoryStock(
            adminRequest,
            administrator,
            item.listingId,
            0,
          );

          console.log("[E2E] Stock changed to 0 before checkout");
        }

        const response = await route.fetch({
          maxRetries: 0,
        });

        try {
          const result = await response.json();

          const attempt: CheckoutAttempt = {
            idempotencyKey: request.headers()["idempotency-key"],

            mode: request.headers()["checkout-mode"],

            body: request.postDataJSON(),

            status: response.status(),

            code: result.code,
          };

          if (response.ok()) {
            const checkoutResult = result as CheckoutResponse;

            for (const order of checkoutResult.data) {
              createdOrderIds.add(order.id);
            }
          }

          attempts.push(attempt);

          await route.fulfill({
            response,
          });
        } finally {
          await response.dispose();
        }
      });

      // First checkout: inventory becomes unavailable.
      await getConfirmButton(page).click();

      await expect
        .poll(() => attempts.length, {
          timeout: 30_000,
        })
        .toBe(1);

      const rejectedAttempt = attempts[0];

      expect(rejectedAttempt.status).toBe(409);

      expect(rejectedAttempt.code).toBe("CHECKOUT_LISTING_UNAVAILABLE");

      expect(rejectedAttempt.mode).toBe("cart");

      expect(rejectedAttempt.idempotencyKey).toBeTruthy();

      expect(createdOrderIds.size).toBe(0);

      console.log("[E2E] Checkout rejected: CHECKOUT_LISTING_UNAVAILABLE");

      await expectInventoryStock(
        adminRequest,
        administrator,
        item.pharmacyId,
        item.listingId,
        0,
      );

      // The rejected reservation must not consume
      // or remove the customer's cart.
      const unavailableCart = await readRemoteCart(page);

      expect(unavailableCart).toHaveLength(1);

      expect(unavailableCart[0].listingId).toBe(item.listingId);

      expect(unavailableCart[0].quantity).toBe(item.quantity);

      expect(unavailableCart[0].available).toBe(false);

      expect(unavailableCart[0].sufficientStock).toBe(false);

      console.log("[E2E] Cart preserved after stock conflict");

      // Restore the original inventory.
      await updateInventoryStock(
        adminRequest,
        administrator,
        item.listingId,
        initialStock,
      );

      await expectInventoryStock(
        adminRequest,
        administrator,
        item.pharmacyId,
        item.listingId,
        initialStock,
      );

      inventoryNeedsRestore = false;

      console.log(`[E2E] Inventory restored: ${initialStock}`);

      const rejectedKey = rejectedAttempt.idempotencyKey;

      if (!rejectedKey) {
        throw new Error("Rejected checkout has no idempotency key");
      }

      // A previously rejected checkout must remain
      // rejected when replayed with the same key.
      const replayResponse = await page.request.post(
        `${session.apiBaseUrl}/orders/checkout`,
        {
          headers: {
            Authorization: session.authorization,

            "Checkout-Mode": "cart",

            "Idempotency-Key": rejectedKey,
          },

          data: rejectedAttempt.body,
        },
      );

      try {
        const replayResult = await replayResponse.json();

        if (replayResponse.ok()) {
          const unexpectedResult = replayResult as CheckoutResponse;

          for (const order of unexpectedResult.data) {
            createdOrderIds.add(order.id);
          }
        }

        expect(replayResponse.status()).toBe(409);

        expect(replayResult.code).toBe("CHECKOUT_LISTING_UNAVAILABLE");
      } finally {
        await replayResponse.dispose();
      }

      await expectInventoryStock(
        adminRequest,
        administrator,
        item.pharmacyId,
        item.listingId,
        initialStock,
      );

      console.log("[E2E] Original rejection remains idempotent");

      // Reload checkout with the restored inventory.
      await page.goto("/dashboard/checkout");

      await expect(
        page.getByRole("heading", {
          name: "Confirmar reserva",
          exact: true,
        }),
      ).toBeVisible();

      // A definitive rejection must not leave
      // an unresolved recovery operation.
      await expect(
        page.getByRole("button", {
          name: "Recuperar reserva",
          exact: true,
        }),
      ).not.toBeVisible();

      const checkbox = getPriceAcceptanceCheckbox(page);

      await expect(checkbox).not.toBeChecked();

      await expect(getConfirmButton(page)).toBeDisabled();

      await checkbox.check();

      await expect(getConfirmButton(page)).toBeEnabled();

      // The customer starts a completely new checkout.
      await getConfirmButton(page).click();

      await expect
        .poll(() => attempts.length, {
          timeout: 30_000,
        })
        .toBe(2);

      const successfulAttempt = attempts[1];

      expect(successfulAttempt.status).toBe(201);

      expect(successfulAttempt.idempotencyKey).toBeTruthy();

      // The new checkout must use a different key.
      expect(successfulAttempt.idempotencyKey).not.toBe(rejectedKey);

      expect(successfulAttempt.mode).toBe("cart");

      expect(successfulAttempt.body).toEqual(rejectedAttempt.body);

      expect(createdOrderIds.size).toBe(1);

      const expectedReservedStock = initialStock - item.quantity;

      await expectInventoryStock(
        adminRequest,
        administrator,
        item.pharmacyId,
        item.listingId,
        expectedReservedStock,
      );

      await expect(getConfirmButton(page)).not.toBeVisible({
        timeout: 30_000,
      });

      await expectRemoteCartTotalQuantity(page, 0);

      console.log(
        "[E2E] New checkout completed with a different idempotency key",
      );

      console.log(
        `[E2E] Stock after successful checkout: ${expectedReservedStock}`,
      );
    } finally {
      try {
        await page.unrouteAll({
          behavior: "wait",
        });

        // Cancel only reservations created by
        // this test before restoring inventory.
        try {
          if (customerSession) {
            await cancelTestOrders(page, customerSession, createdOrderIds);
          }
        } finally {
          // Restore stock even when the test fails
          // before reaching the recovery stage.
          if (adminSession && inventory && inventoryNeedsRestore) {
            await updateInventoryStock(
              adminRequest,
              adminSession,
              inventory.listingId,
              inventory.initialStock,
            );

            inventoryNeedsRestore = false;
          }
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
