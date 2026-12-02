import { randomUUID } from "node:crypto";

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
  isCheckoutEndpoint,
  prepareReservation,
  type CheckoutResponse,
  type CheckoutSession,
} from "../helpers/checkout";

import { expectInventoryStock, readInventoryStock } from "../helpers/inventory";

interface CheckoutGroup {
  pharmacyId: string;
  items: {
    listingId: string;
    quantity: number;
  }[];
}

interface InventorySnapshot {
  pharmacyId: string;
  listingId: string;
  initialStock: number;
}

interface CheckoutErrorResponse {
  status: string;
  code?: string;
  message?: string;
}

test.describe("MediFind - Checkout conflicts", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsCustomer(page);

    await clearRemoteCart(page);
  });

  test("should reject checkout when the remote cart changes before confirmation", async ({
    page,
    playwright,
  }) => {
    test.setTimeout(120_000);

    const adminRequest = await playwright.request.newContext();

    const createdOrderIds = new Set<string>();

    let customerSession: CheckoutSession | undefined;

    let adminSession: AdminSession | undefined;

    let inventory: InventorySnapshot | undefined;

    let checkoutStatus: number | undefined;

    let checkoutError: CheckoutErrorResponse | undefined;

    let checkoutAttempts = 0;

    try {
      const prepared = await prepareReservation(page);

      customerSession = prepared.session;

      const session = prepared.session;

      const item = prepared.item;

      adminSession = await createAdminSession(adminRequest, session.apiBaseUrl);

      const initialStock = await readInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
      );

      expect(initialStock).toBeGreaterThanOrEqual(item.quantity + 1);

      inventory = {
        pharmacyId: item.pharmacyId,
        listingId: item.listingId,
        initialStock,
      };

      await page.route("**/api/orders/checkout", async (route) => {
        const request = route.request();

        if (request.method() !== "POST" || !isCheckoutEndpoint(request.url())) {
          await route.continue();
          return;
        }

        checkoutAttempts += 1;

        // Simulate an external cart modification
        // immediately before checkout reaches
        // the backend.
        if (checkoutAttempts === 1) {
          const mutationResponse = await page.request.post(
            `${session.apiBaseUrl}/cart/items/${item.listingId}/increment`,
            {
              headers: {
                Authorization: session.authorization,

                "Idempotency-Key": randomUUID(),
              },

              data: {
                quantity: 1,
              },
            },
          );

          try {
            expect(
              mutationResponse.ok(),
              "External cart mutation should succeed",
            ).toBe(true);
          } finally {
            await mutationResponse.dispose();
          }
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
          } else {
            checkoutError = await response.json();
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
        .toBe(409);

      await expect
        .poll(() => checkoutError?.code, {
          timeout: 30_000,
        })
        .toBe("CHECKOUT_CART_CHANGED");

      expect(checkoutAttempts).toBe(1);

      expect(createdOrderIds.size).toBe(0);

      // Rejected checkout must not consume stock.
      await expectInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
        initialStock,
      );

      // The original cart and its external
      // modification must remain intact.
      await expectRemoteCartTotalQuantity(page, item.quantity + 1);

      // A definitive rejection must not leave
      // an unresolved checkout operation.
      await page.goto("/dashboard/checkout");

      await expect(
        page.getByRole("heading", {
          name: "Confirmar reserva",
          exact: true,
        }),
      ).toBeVisible();

      await expect(
        page.getByRole("button", {
          name: "Recuperar reserva",
          exact: true,
        }),
      ).not.toBeVisible();

      const checkbox = page.getByRole("checkbox", {
        name: /entiendo que los precios son estimados/i,
      });

      await expect(checkbox).not.toBeChecked();

      await expect(getConfirmButton(page)).toBeDisabled();

      await checkbox.check();

      await expect(getConfirmButton(page)).toBeEnabled();

      // The user can review the updated cart
      // and initiate a new checkout.
      expect(checkoutAttempts).toBe(1);

      console.log("[E2E] Checkout rejected: CHECKOUT_CART_CHANGED");

      console.log(`[E2E] Stock preserved: ${initialStock}`);

      console.log(`[E2E] Cart quantity preserved: ${item.quantity + 1}`);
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

  test("should reject an idempotency key reused with a different checkout payload", async ({
    page,
    playwright,
  }) => {
    test.setTimeout(120_000);

    const adminRequest = await playwright.request.newContext();

    const createdOrderIds = new Set<string>();

    let customerSession: CheckoutSession | undefined;

    let adminSession: AdminSession | undefined;

    let inventory: InventorySnapshot | undefined;

    let checkoutStatus: number | undefined;

    let checkoutResult: CheckoutResponse | undefined;

    let originalKey: string | undefined;

    let originalBody: CheckoutGroup[] | undefined;

    try {
      const prepared = await prepareReservation(page);

      customerSession = prepared.session;

      const session = prepared.session;

      const item = prepared.item;

      adminSession = await createAdminSession(adminRequest, session.apiBaseUrl);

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
      };

      await page.route("**/api/orders/checkout", async (route) => {
        const request = route.request();

        if (request.method() !== "POST" || !isCheckoutEndpoint(request.url())) {
          await route.continue();
          return;
        }

        originalKey = request.headers()["idempotency-key"];

        originalBody = request.postDataJSON() as CheckoutGroup[];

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

      if (!checkoutResult || !originalKey || !originalBody) {
        throw new Error("Original checkout was not captured");
      }

      const result = checkoutResult as CheckoutResponse;

      const key = originalKey as string;

      const body = originalBody as CheckoutGroup[];

      expect(result.data).toHaveLength(1);

      expect(createdOrderIds.size).toBe(1);

      const expectedStock = initialStock - item.quantity;

      await expectInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
        expectedStock,
      );

      // Change the original checkout payload
      // while preserving its idempotency key.
      const modifiedBody = body.map((group) => ({
        ...group,

        items: group.items.map((line) => ({
          ...line,
          quantity: line.quantity + 1,
        })),
      }));

      expect(modifiedBody).not.toEqual(body);

      const conflictResponse = await page.request.post(
        `${session.apiBaseUrl}/orders/checkout`,
        {
          headers: {
            Authorization: session.authorization,

            "Checkout-Mode": "cart",

            "Idempotency-Key": key,
          },

          data: modifiedBody,
        },
      );

      try {
        if (conflictResponse.ok()) {
          const unexpectedResult: CheckoutResponse =
            await conflictResponse.json();

          for (const order of unexpectedResult.data) {
            createdOrderIds.add(order.id);
          }
        }

        expect(conflictResponse.status()).toBe(409);

        const error: CheckoutErrorResponse = await conflictResponse.json();

        expect(error.code).toBe("CHECKOUT_IDEMPOTENCY_CONFLICT");
      } finally {
        await conflictResponse.dispose();
      }

      // The conflicting request must not
      // consume any additional stock.
      await expectInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
        expectedStock,
      );

      // Replaying the original payload must
      // still return the original reservation.
      const replayResponse = await page.request.post(
        `${session.apiBaseUrl}/orders/checkout`,
        {
          headers: {
            Authorization: session.authorization,

            "Checkout-Mode": "cart",

            "Idempotency-Key": key,
          },

          data: body,
        },
      );

      try {
        expect(replayResponse.status()).toBe(201);

        const replayResult: CheckoutResponse = await replayResponse.json();

        for (const order of replayResult.data) {
          createdOrderIds.add(order.id);
        }

        expect(replayResult.data).toEqual(result.data);

        expect(createdOrderIds.size).toBe(1);
      } finally {
        await replayResponse.dispose();
      }

      await expectInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
        expectedStock,
      );

      await expect(getConfirmButton(page)).not.toBeVisible({
        timeout: 30_000,
      });

      await expectRemoteCartTotalQuantity(page, 0);

      console.log("[E2E] Conflicting idempotency key rejected");

      console.log("[E2E] Original reservation remains recoverable");

      console.log(`[E2E] Stock preserved: ${expectedStock}`);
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
