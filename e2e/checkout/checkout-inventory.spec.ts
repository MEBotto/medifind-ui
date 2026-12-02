import { expect, test } from "@playwright/test";

import { loginAsCustomer } from "../helpers/auth";

import { createAdminSession, type AdminSession } from "../helpers/admin";

import {
  clearRemoteCart,
  expectRemoteCartTotalQuantity,
} from "../helpers/remote-cart";

import {
  cancelRemoteOrder,
  cancelTestOrders,
  getConfirmButton,
  isCheckoutEndpoint,
  prepareReservation,
  type CheckoutResponse,
  type CheckoutSession,
} from "../helpers/checkout";

import { expectInventoryStock, readInventoryItem } from "../helpers/inventory";

interface InventorySnapshot {
  pharmacyId: string;
  listingId: string;
  initialStock: number;
  reservedQuantity: number;
}

test.describe("MediFind - Checkout inventory consistency", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsCustomer(page);

    await clearRemoteCart(page);
  });

  test("should decrement stock once and restore it only once after cancellation", async ({
    page,
    playwright,
  }) => {
    const adminRequest = await playwright.request.newContext();

    const createdOrderIds = new Set<string>();

    let customerSession: CheckoutSession | undefined;

    let adminSession: AdminSession | undefined;

    let inventorySnapshot: InventorySnapshot | undefined;

    let checkoutResult: CheckoutResponse | undefined;

    let checkoutStatus: number | undefined;

    try {
      // Prepare a real customer checkout.
      const prepared = await prepareReservation(page);

      customerSession = prepared.session;

      const item = prepared.item;

      // Authenticate the administrator independently.
      adminSession = await createAdminSession(
        adminRequest,
        customerSession.apiBaseUrl,
      );

      // Read the real inventory before confirming.
      const initialInventory = await readInventoryItem(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
      );

      expect(initialInventory.active).toBe(true);

      expect(initialInventory.quantity).toBeGreaterThanOrEqual(item.quantity);

      inventorySnapshot = {
        pharmacyId: item.pharmacyId,
        listingId: item.listingId,
        initialStock: initialInventory.quantity,
        reservedQuantity: item.quantity,
      };

      const { pharmacyId, listingId, initialStock, reservedQuantity } =
        inventorySnapshot;

      console.log(`[E2E] Initial stock: ${initialStock}`);

      // Capture the real checkout response before
      // the application performs any navigation.
      await page.route("**/api/orders/checkout", async (route) => {
        const request = route.request();

        if (request.method() !== "POST" || !isCheckoutEndpoint(request.url())) {
          await route.continue();
          return;
        }

        const response = await route.fetch({
          maxRetries: 0,
        });

        try {
          checkoutStatus = response.status();

          if (response.ok()) {
            const result: CheckoutResponse = await response.json();

            for (const order of result.data) {
              createdOrderIds.add(order.id);
            }

            checkoutResult = result;
          }

          await route.fulfill({
            response,
          });
        } finally {
          await response.dispose();
        }
      });

      await getConfirmButton(page).click();

      await expect
        .poll(() => checkoutStatus, {
          timeout: 30_000,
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

      expect(result.status).toBe("success");

      expect(result.data).toHaveLength(1);

      const order = result.data[0];

      expect(order.state).toBe("pending");

      // Stock must decrease by the reserved quantity.
      const expectedReservedStock = initialStock - reservedQuantity;

      await expectInventoryStock(
        adminRequest,
        adminSession,
        pharmacyId,
        listingId,
        expectedReservedStock,
      );

      console.log(`[E2E] Stock after reservation: ${expectedReservedStock}`);

      // Wait until checkout finishes in the UI.
      await expect(getConfirmButton(page)).not.toBeVisible({
        timeout: 30_000,
      });

      await expectRemoteCartTotalQuantity(page, 0);

      // First cancellation must restore stock.
      await cancelRemoteOrder(page, customerSession, order.id);

      await expectInventoryStock(
        adminRequest,
        adminSession,
        pharmacyId,
        listingId,
        initialStock,
      );

      console.log(`[E2E] Stock after cancellation: ${initialStock}`);

      // Repeated cancellation must not restore
      // the same stock again.
      await cancelRemoteOrder(page, customerSession, order.id);

      await expectInventoryStock(
        adminRequest,
        adminSession,
        pharmacyId,
        listingId,
        initialStock,
      );

      console.log(`[E2E] Stock after repeated cancellation: ${initialStock}`);

      // Cancellation must not repopulate the cart.
      await expectRemoteCartTotalQuantity(page, 0);
    } finally {
      try {
        await page.unrouteAll({
          behavior: "wait",
        });

        if (customerSession) {
          await cancelTestOrders(page, customerSession, createdOrderIds);
        }

        // Verify that cleanup restored the inventory.
        if (adminSession && inventorySnapshot) {
          await expectInventoryStock(
            adminRequest,
            adminSession,
            inventorySnapshot.pharmacyId,
            inventorySnapshot.listingId,
            inventorySnapshot.initialStock,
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
