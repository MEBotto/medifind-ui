import { randomUUID } from "node:crypto";

import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";

import { loginAsCustomer } from "../helpers/auth";

import { createAdminSession, type AdminSession } from "../helpers/admin";

import {
  clearRemoteCart,
  readRemoteCart,
  expectRemoteCartTotalQuantity,
} from "../helpers/remote-cart";

import {
  cancelRemoteOrder,
  cancelTestOrders,
  getRemoteOrder,
  getConfirmButton,
  getPriceAcceptanceCheckbox,
  isCheckoutEndpoint,
  type CheckoutOrder,
  type CheckoutSession,
  type CheckoutResponse,
} from "../helpers/checkout";

import {
  expectInventoryStock,
  readInventoryItem,
  updateInventoryStock,
} from "../helpers/inventory";

import {
  requestCheckout,
  type CheckoutGroup,
} from "../helpers/checkout-request";

import {
  prepareMultiPharmacyReservation,
  calculateExpectedEstimate,
} from "../helpers/multi-pharmacy";

interface InventorySnapshot {
  pharmacyId: string;
  listingId: string;
  initialStock: number;
  reservedQuantity: number;
}

interface CheckoutAttempt {
  status: number;
  code?: string;
  idempotencyKey?: string;
  mode?: string;
  body: CheckoutGroup[];
  orders: CheckoutOrder[];
}

interface CleanupContext {
  customerSession?: CheckoutSession;
  adminSession?: AdminSession;
  inventory: InventorySnapshot[];
  orderIds: Set<string>;
  modifiedStock: Set<string>;
}

async function captureInventory(
  request: APIRequestContext,
  session: AdminSession,
  groups: CheckoutGroup[],
): Promise<InventorySnapshot[]> {
  const snapshots: InventorySnapshot[] = [];

  for (const group of groups) {
    for (const line of group.items) {
      const inventory = await readInventoryItem(
        request,
        session,
        group.pharmacyId,
        line.listingId,
      );

      expect(inventory.active).toBe(true);

      expect(inventory.quantity).toBeGreaterThanOrEqual(line.quantity);

      snapshots.push({
        pharmacyId: group.pharmacyId,

        listingId: line.listingId,

        initialStock: inventory.quantity,

        reservedQuantity: line.quantity,
      });
    }
  }

  return snapshots;
}

async function expectStocks(
  request: APIRequestContext,
  session: AdminSession,
  snapshots: InventorySnapshot[],
  reserved: boolean,
): Promise<void> {
  for (const snapshot of snapshots) {
    const expectedStock = reserved
      ? snapshot.initialStock - snapshot.reservedQuantity
      : snapshot.initialStock;

    await expectInventoryStock(
      request,
      session,
      snapshot.pharmacyId,
      snapshot.listingId,
      expectedStock,
    );
  }
}

async function cleanup(
  page: Page,
  adminRequest: APIRequestContext,
  context: CleanupContext,
): Promise<void> {
  try {
    await page.unrouteAll({
      behavior: "wait",
    });

    try {
      if (context.customerSession) {
        await cancelTestOrders(page, context.customerSession, context.orderIds);
      }
    } finally {
      if (context.adminSession) {
        for (const snapshot of context.inventory) {
          if (context.modifiedStock.has(snapshot.listingId)) {
            await updateInventoryStock(
              adminRequest,
              context.adminSession,
              snapshot.listingId,
              snapshot.initialStock,
            );

            context.modifiedStock.delete(snapshot.listingId);
          }
        }
      }
    }

    if (context.adminSession) {
      await expectStocks(
        adminRequest,
        context.adminSession,
        context.inventory,
        false,
      );

      console.log("[E2E] All original inventory restored");
    }
  } finally {
    try {
      await clearRemoteCart(page);
    } finally {
      await adminRequest.dispose();
    }
  }
}

test.describe("MediFind - Multi-pharmacy checkout", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsCustomer(page);

    await clearRemoteCart(page);
  });

  test("should create independent reservations for multiple pharmacies and preserve estimated pricing", async ({
    page,
    playwright,
  }) => {
    test.setTimeout(120_000);

    const adminRequest = await playwright.request.newContext();

    const context: CleanupContext = {
      inventory: [],
      orderIds: new Set<string>(),
      modifiedStock: new Set<string>(),
    };

    const attempts: CheckoutAttempt[] = [];

    try {
      const { items, groups, session } =
        await prepareMultiPharmacyReservation(page);

      context.customerSession = session;

      const adminSession = await createAdminSession(
        adminRequest,
        session.apiBaseUrl,
      );

      context.adminSession = adminSession;

      context.inventory = await captureInventory(
        adminRequest,
        adminSession,
        groups,
      );

      expect(context.inventory).toHaveLength(2);

      console.log("[E2E] Cart contains two independent pharmacies");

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
          const result = await response.json();

          const orders: CheckoutOrder[] = response.ok()
            ? (result as CheckoutResponse).data
            : [];

          for (const order of orders) {
            context.orderIds.add(order.id);
          }

          attempts.push({
            status: response.status(),

            code: result.code,

            idempotencyKey: request.headers()["idempotency-key"],

            mode: request.headers()["checkout-mode"],

            body: request.postDataJSON() as CheckoutGroup[],

            orders,
          });

          await route.fulfill({
            response,
          });
        } finally {
          await response.dispose();
        }
      });

      await getConfirmButton(page).click();

      await expect
        .poll(() => attempts.length, {
          timeout: 30_000,
        })
        .toBe(1);

      const attempt = attempts[0];

      expect(attempt.status).toBe(201);

      expect(attempt.mode).toBe("cart");

      expect(attempt.idempotencyKey).toBeTruthy();

      expect(attempt.body).toHaveLength(2);

      expect(attempt.orders).toHaveLength(2);

      expect(context.orderIds.size).toBe(2);

      expect(attempt.body.map((group) => group.pharmacyId).sort()).toEqual(
        groups.map((group) => group.pharmacyId).sort(),
      );

      // CheckoutService returns reservations in
      // the same order as the requested groups.
      for (let index = 0; index < attempt.body.length; index += 1) {
        const group = attempt.body[index];

        const order = attempt.orders[index];

        const pharmacyItems = items.filter(
          (item) => item.pharmacyId === group.pharmacyId,
        );

        expect(pharmacyItems).toHaveLength(1);

        const expectedEstimate = calculateExpectedEstimate(pharmacyItems);

        expect(order.state).toBe("pending");

        expect(order.voidedAt).toBeNull();

        expect(order.voidReason).toBeNull();

        expect(order.estimatedTotal).toBe(expectedEstimate.estimatedTotal);

        expect(order.estimatedKnownSubtotal).toBe(
          expectedEstimate.estimatedKnownSubtotal,
        );

        expect(order.hasUnknownPrice).toBe(expectedEstimate.hasUnknownPrice);

        expect(order.totalPrice).toBe(expectedEstimate.estimatedTotal);

        const persistedOrder = await getRemoteOrder(page, session, order.id);

        expect(persistedOrder.id).toBe(order.id);

        expect(persistedOrder.state).toBe("pending");

        console.log(`[E2E] Pharmacy: ${group.pharmacyId}`);

        console.log(`[E2E] Estimated total: ${order.estimatedTotal}`);

        console.log(`[E2E] Known subtotal: ${order.estimatedKnownSubtotal}`);

        console.log(`[E2E] Unknown price: ${order.hasUnknownPrice}`);
      }

      const knownPriceOrders = attempt.orders.filter(
        (order) => !order.hasUnknownPrice,
      );

      const unknownPriceOrders = attempt.orders.filter(
        (order) => order.hasUnknownPrice,
      );

      expect(knownPriceOrders).toHaveLength(1);

      expect(unknownPriceOrders).toHaveLength(1);

      expect(unknownPriceOrders[0].estimatedTotal).toBeNull();

      expect(unknownPriceOrders[0].estimatedKnownSubtotal).toBe("0.00");

      await expectStocks(adminRequest, adminSession, context.inventory, true);

      await expect(getConfirmButton(page)).not.toBeVisible({
        timeout: 30_000,
      });

      await expectRemoteCartTotalQuantity(page, 0);

      // Replaying the entire checkout must
      // return both original reservations.
      const key = attempt.idempotencyKey;

      if (!key) {
        throw new Error("Checkout idempotency key is missing");
      }

      const replay = await requestCheckout(
        page.request,
        session,
        attempt.body,
        key,
        "cart",
      );

      for (const order of replay.orders) {
        context.orderIds.add(order.id);
      }

      expect(replay.status).toBe(201);

      expect(replay.orders).toEqual(attempt.orders);

      expect(context.orderIds.size).toBe(2);

      await expectStocks(adminRequest, adminSession, context.inventory, true);

      console.log(
        "[E2E] Multi-pharmacy checkout replayed without duplicate reservations",
      );

      // Cancel only the first pharmacy order.
      const firstOrder = attempt.orders[0];

      const secondOrder = attempt.orders[1];

      await cancelRemoteOrder(page, session, firstOrder.id);

      const firstPharmacyId = attempt.body[0].pharmacyId;

      for (const snapshot of context.inventory) {
        const expectedStock =
          snapshot.pharmacyId === firstPharmacyId
            ? snapshot.initialStock
            : snapshot.initialStock - snapshot.reservedQuantity;

        await expectInventoryStock(
          adminRequest,
          adminSession,
          snapshot.pharmacyId,
          snapshot.listingId,
          expectedStock,
        );
      }

      const cancelledOrder = await getRemoteOrder(page, session, firstOrder.id);

      const remainingOrder = await getRemoteOrder(
        page,
        session,
        secondOrder.id,
      );

      expect(cancelledOrder.state).toBe("cancelled");

      expect(remainingOrder.state).toBe("pending");

      console.log("[E2E] First pharmacy cancelled independently");

      // Cancel the remaining pharmacy order.
      await cancelRemoteOrder(page, session, secondOrder.id);

      await expectStocks(adminRequest, adminSession, context.inventory, false);

      await expectRemoteCartTotalQuantity(page, 0);

      console.log("[E2E] Two independent reservations validated");
    } finally {
      await cleanup(page, adminRequest, context);
    }
  });

  test("should rollback the entire checkout when the last pharmacy has insufficient stock", async ({
    page,
    playwright,
  }) => {
    test.setTimeout(120_000);

    const adminRequest = await playwright.request.newContext();

    const context: CleanupContext = {
      inventory: [],
      orderIds: new Set<string>(),
      modifiedStock: new Set<string>(),
    };

    const attempts: CheckoutAttempt[] = [];

    try {
      const { items, groups, session } =
        await prepareMultiPharmacyReservation(page);

      context.customerSession = session;

      const adminSession = await createAdminSession(
        adminRequest,
        session.apiBaseUrl,
      );

      context.adminSession = adminSession;

      context.inventory = await captureInventory(
        adminRequest,
        adminSession,
        groups,
      );

      await page.route("**/api/orders/checkout", async (route) => {
        const request = route.request();

        if (request.method() !== "POST" || !isCheckoutEndpoint(request.url())) {
          await route.continue();
          return;
        }

        const body = request.postDataJSON() as CheckoutGroup[];

        expect(body).toHaveLength(2);

        if (attempts.length === 0) {
          // Exhaust the last group, so the
          // backend processes the valid group
          // before encountering the conflict.
          const lastGroup = body[body.length - 1];

          const unavailableLine = lastGroup.items[0];

          context.modifiedStock.add(unavailableLine.listingId);

          await updateInventoryStock(
            adminRequest,
            adminSession,
            unavailableLine.listingId,
            0,
          );

          console.log("[E2E] Last pharmacy stock changed to 0");
        }

        const response = await route.fetch({
          maxRetries: 0,
        });

        try {
          const result = await response.json();

          const orders: CheckoutOrder[] = response.ok()
            ? (result as CheckoutResponse).data
            : [];

          for (const order of orders) {
            context.orderIds.add(order.id);
          }

          attempts.push({
            status: response.status(),

            code: result.code,

            idempotencyKey: request.headers()["idempotency-key"],

            mode: request.headers()["checkout-mode"],

            body,

            orders,
          });

          await route.fulfill({
            response,
          });
        } finally {
          await response.dispose();
        }
      });

      await getConfirmButton(page).click();

      await expect
        .poll(() => attempts.length, {
          timeout: 30_000,
        })
        .toBe(1);

      const rejectedAttempt = attempts[0];

      expect(rejectedAttempt.status).toBe(409);

      expect(rejectedAttempt.code).toBe("CHECKOUT_LISTING_UNAVAILABLE");

      expect(rejectedAttempt.orders).toHaveLength(0);

      expect(context.orderIds.size).toBe(0);

      expect(context.modifiedStock.size).toBe(1);

      // The valid pharmacy must retain all stock.
      // The unavailable pharmacy remains at zero.
      for (const snapshot of context.inventory) {
        const expectedStock = context.modifiedStock.has(snapshot.listingId)
          ? 0
          : snapshot.initialStock;

        await expectInventoryStock(
          adminRequest,
          adminSession,
          snapshot.pharmacyId,
          snapshot.listingId,
          expectedStock,
        );
      }

      console.log("[E2E] Valid pharmacy inventory preserved");

      const rejectedCart = await readRemoteCart(page);

      expect(rejectedCart).toHaveLength(2);

      for (const originalItem of items) {
        const matchingItem = rejectedCart.find(
          (item) => item.listingId === originalItem.listingId,
        );

        expect(matchingItem).toBeDefined();

        expect(matchingItem?.quantity).toBe(originalItem.quantity);
      }

      console.log("[E2E] Both cart items preserved");

      // Restore the unavailable pharmacy.
      for (const snapshot of context.inventory) {
        if (context.modifiedStock.has(snapshot.listingId)) {
          await updateInventoryStock(
            adminRequest,
            adminSession,
            snapshot.listingId,
            snapshot.initialStock,
          );

          context.modifiedStock.delete(snapshot.listingId);
        }
      }

      await expectStocks(adminRequest, adminSession, context.inventory, false);

      const rejectedKey = rejectedAttempt.idempotencyKey;

      if (!rejectedKey) {
        throw new Error("Rejected checkout key is missing");
      }

      // The original failed transaction must
      // remain rejected after stock recovery.
      const replay = await requestCheckout(
        page.request,
        session,
        rejectedAttempt.body,
        rejectedKey,
        "cart",
      );

      for (const order of replay.orders) {
        context.orderIds.add(order.id);
      }

      expect(replay.status).toBe(409);

      expect(replay.code).toBe("CHECKOUT_LISTING_UNAVAILABLE");

      expect(replay.orders).toHaveLength(0);

      await expectStocks(adminRequest, adminSession, context.inventory, false);

      console.log("[E2E] Rejected transaction remains idempotent");

      // Confirm a fresh checkout through the UI.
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

      const checkbox = getPriceAcceptanceCheckbox(page);

      await expect(checkbox).not.toBeChecked();

      await checkbox.check();

      await expect(getConfirmButton(page)).toBeEnabled();

      await getConfirmButton(page).click();

      await expect
        .poll(() => attempts.length, {
          timeout: 30_000,
        })
        .toBe(2);

      const successfulAttempt = attempts[1];

      expect(successfulAttempt.status).toBe(201);

      expect(successfulAttempt.orders).toHaveLength(2);

      expect(successfulAttempt.idempotencyKey).toBeTruthy();

      expect(successfulAttempt.idempotencyKey).not.toBe(rejectedKey);

      expect(context.orderIds.size).toBe(2);

      await expectStocks(adminRequest, adminSession, context.inventory, true);

      await expect(getConfirmButton(page)).not.toBeVisible({
        timeout: 30_000,
      });

      await expectRemoteCartTotalQuantity(page, 0);

      console.log("[E2E] Fresh checkout created both reservations");

      // Verify a different direct request key
      // is available for future API operations.
      expect(randomUUID()).not.toBe(rejectedKey);

      console.log("[E2E] Multi-pharmacy recovery completed");
    } finally {
      await cleanup(page, adminRequest, context);
    }
  });
});
