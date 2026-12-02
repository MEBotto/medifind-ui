import { randomUUID } from "node:crypto";

import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";

import { loginAsCustomer } from "../helpers/auth";

import { createAdminSession, type AdminSession } from "../helpers/admin";

import { createCustomerSession } from "../helpers/customer";

import {
  clearRemoteCart,
  expectRemoteCartTotalQuantity,
} from "../helpers/remote-cart";

import {
  cancelTestOrders,
  prepareReservation,
  type CheckoutSession,
} from "../helpers/checkout";

import {
  requestCheckout,
  type CheckoutGroup,
  type CheckoutRequestResult,
} from "../helpers/checkout-request";

import {
  expectInventoryStock,
  readInventoryStock,
  updateInventoryStock,
} from "../helpers/inventory";

interface InventorySnapshot {
  pharmacyId: string;
  listingId: string;
  initialStock: number;
}

interface TrackedOrders {
  session: CheckoutSession;
  ids: Set<string>;
}

async function settleCheckoutRequests(
  requests: Promise<CheckoutRequestResult>[],
  owners: TrackedOrders[],
): Promise<CheckoutRequestResult[]> {
  const settled = await Promise.allSettled(requests);

  const results: CheckoutRequestResult[] = [];

  const errors: unknown[] = [];

  settled.forEach((result, index) => {
    if (result.status === "fulfilled") {
      for (const order of result.value.orders) {
        owners[index].ids.add(order.id);
      }

      results.push(result.value);
    } else {
      errors.push(result.reason);
    }
  });

  if (errors.length > 0) {
    throw new AggregateError(
      errors,
      "One or more concurrent checkout requests failed",
    );
  }

  return results;
}

async function cleanupOrders(
  page: Page,
  owners: TrackedOrders[],
): Promise<void> {
  const errors: unknown[] = [];

  for (const owner of owners) {
    try {
      await cancelTestOrders(page, owner.session, owner.ids);
    } catch (error) {
      errors.push(error);
    }
  }

  if (errors.length > 0) {
    throw new AggregateError(
      errors,
      "Unable to cancel all concurrent test reservations",
    );
  }
}

async function cleanupTest(
  page: Page,
  adminRequest: APIRequestContext,
  adminSession: AdminSession | undefined,
  inventory: InventorySnapshot | undefined,
  owners: TrackedOrders[],
  restoreStock: boolean,
): Promise<void> {
  try {
    try {
      await cleanupOrders(page, owners);
    } finally {
      if (restoreStock && adminSession && inventory) {
        await updateInventoryStock(
          adminRequest,
          adminSession,
          inventory.listingId,
          inventory.initialStock,
        );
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

      console.log(`[E2E] Final stock: ${inventory.initialStock}`);
    }
  } finally {
    try {
      await clearRemoteCart(page);
    } finally {
      await adminRequest.dispose();
    }
  }
}

test.describe("MediFind - Checkout concurrency", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsCustomer(page);

    await clearRemoteCart(page);
  });

  test("should create only one reservation for concurrent requests with the same idempotency key", async ({
    page,
    playwright,
  }) => {
    test.setTimeout(120_000);

    const adminRequest = await playwright.request.newContext();

    const owners: TrackedOrders[] = [];

    let adminSession: AdminSession | undefined;

    let inventory: InventorySnapshot | undefined;

    try {
      const { item, session } = await prepareReservation(page);

      const owner: TrackedOrders = {
        session,
        ids: new Set<string>(),
      };

      owners.push(owner);

      adminSession = await createAdminSession(adminRequest, session.apiBaseUrl);

      const initialStock = await readInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
      );

      inventory = {
        pharmacyId: item.pharmacyId,
        listingId: item.listingId,
        initialStock,
      };

      expect(initialStock).toBeGreaterThanOrEqual(item.quantity);

      const groups: CheckoutGroup[] = [
        {
          pharmacyId: item.pharmacyId,

          items: [
            {
              listingId: item.listingId,
              quantity: item.quantity,
            },
          ],
        },
      ];

      const key = randomUUID();

      // Both requests use the same customer,
      // payload and idempotency key.
      const [first, second] = await settleCheckoutRequests(
        [
          requestCheckout(page.request, session, groups, key),

          requestCheckout(page.request, session, groups, key),
        ],

        [owner, owner],
      );

      expect(first.status).toBe(201);

      expect(second.status).toBe(201);

      expect(first.orders).toHaveLength(1);

      expect(second.orders).toEqual(first.orders);

      expect(owner.ids.size).toBe(1);

      const expectedStock = initialStock - item.quantity;

      await expectInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
        expectedStock,
      );

      await expectRemoteCartTotalQuantity(page, 0);

      console.log("[E2E] Concurrent requests with the same key: 201, 201");

      console.log("[E2E] Unique reservations: 1");

      console.log(`[E2E] Stock: ${initialStock} -> ${expectedStock}`);
    } finally {
      await cleanupTest(
        page,
        adminRequest,
        adminSession,
        inventory,
        owners,
        false,
      );
    }
  });

  test("should reject concurrent checkout of the same cart with different idempotency keys", async ({
    page,
    playwright,
  }) => {
    test.setTimeout(120_000);

    const adminRequest = await playwright.request.newContext();

    const owners: TrackedOrders[] = [];

    let adminSession: AdminSession | undefined;

    let inventory: InventorySnapshot | undefined;

    try {
      const { item, session } = await prepareReservation(page);

      const owner: TrackedOrders = {
        session,
        ids: new Set<string>(),
      };

      owners.push(owner);

      adminSession = await createAdminSession(adminRequest, session.apiBaseUrl);

      const initialStock = await readInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
      );

      inventory = {
        pharmacyId: item.pharmacyId,
        listingId: item.listingId,
        initialStock,
      };

      expect(initialStock).toBeGreaterThanOrEqual(item.quantity * 2);

      const groups: CheckoutGroup[] = [
        {
          pharmacyId: item.pharmacyId,

          items: [
            {
              listingId: item.listingId,
              quantity: item.quantity,
            },
          ],
        },
      ];

      const firstKey = randomUUID();

      const secondKey = randomUUID();

      expect(firstKey).not.toBe(secondKey);

      const results = await settleCheckoutRequests(
        [
          requestCheckout(page.request, session, groups, firstKey),

          requestCheckout(page.request, session, groups, secondKey),
        ],

        [owner, owner],
      );

      const successful = results.filter((result) => result.status === 201);

      const rejected = results.filter((result) => result.status === 409);

      expect(successful).toHaveLength(1);

      expect(rejected).toHaveLength(1);

      expect(successful[0].orders).toHaveLength(1);

      expect(rejected[0].orders).toHaveLength(0);

      expect(rejected[0].code).toBe("CHECKOUT_CART_CHANGED");

      expect(owner.ids.size).toBe(1);

      const expectedStock = initialStock - item.quantity;

      await expectInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
        expectedStock,
      );

      await expectRemoteCartTotalQuantity(page, 0);

      console.log("[E2E] Concurrent cart checkout: 201, 409");

      console.log("[E2E] Rejected: CHECKOUT_CART_CHANGED");

      console.log("[E2E] Unique reservations: 1");

      console.log(`[E2E] Stock: ${initialStock} -> ${expectedStock}`);
    } finally {
      await cleanupTest(
        page,
        adminRequest,
        adminSession,
        inventory,
        owners,
        false,
      );
    }
  });

  test("should prevent two different customers from reserving the last available unit", async ({
    page,
    playwright,
  }) => {
    test.setTimeout(120_000);

    const adminRequest = await playwright.request.newContext();

    const secondaryRequest = await playwright.request.newContext();

    const owners: TrackedOrders[] = [];

    let adminSession: AdminSession | undefined;

    let inventory: InventorySnapshot | undefined;

    let restoreStock = false;

    try {
      const { item, session } = await prepareReservation(page);

      const primarySession = await createCustomerSession(
        page.request,
        session.apiBaseUrl,
        "primary",
      );

      const secondarySession = await createCustomerSession(
        secondaryRequest,
        session.apiBaseUrl,
        "secondary",
      );

      // Ensure that both accounts are actually
      // different users.
      expect(primarySession.userId).not.toBe(secondarySession.userId);

      const primaryOwner: TrackedOrders = {
        session: primarySession,
        ids: new Set<string>(),
      };

      const secondaryOwner: TrackedOrders = {
        session: secondarySession,
        ids: new Set<string>(),
      };

      owners.push(primaryOwner, secondaryOwner);

      adminSession = await createAdminSession(adminRequest, session.apiBaseUrl);

      const initialStock = await readInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
      );

      inventory = {
        pharmacyId: item.pharmacyId,
        listingId: item.listingId,
        initialStock,
      };

      expect(initialStock).toBeGreaterThan(0);

      // The secondary account must be dedicated
      // to testing and have an empty cart.
      const secondaryCartResponse = await secondaryRequest.get(
        `${session.apiBaseUrl}/cart`,
        {
          headers: {
            Authorization: secondarySession.authorization,
          },
        },
      );

      try {
        expect(secondaryCartResponse.ok()).toBe(true);

        const secondaryCart = await secondaryCartResponse.json();

        expect(secondaryCart.data.items).toHaveLength(0);
      } finally {
        await secondaryCartResponse.dispose();
      }

      // Simulate a pharmacy with only one unit.
      restoreStock = true;

      await updateInventoryStock(adminRequest, adminSession, item.listingId, 1);

      await expectInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
        1,
      );

      const groups: CheckoutGroup[] = [
        {
          pharmacyId: item.pharmacyId,

          items: [
            {
              listingId: item.listingId,
              quantity: 1,
            },
          ],
        },
      ];

      // Use direct mode to isolate inventory
      // concurrency from cart validation.
      const results = await settleCheckoutRequests(
        [
          requestCheckout(
            page.request,
            primarySession,
            groups,
            randomUUID(),
            "direct",
          ),

          requestCheckout(
            secondaryRequest,
            secondarySession,
            groups,
            randomUUID(),
            "direct",
          ),
        ],

        [primaryOwner, secondaryOwner],
      );

      const successful = results.filter((result) => result.status === 201);

      const rejected = results.filter((result) => result.status === 409);

      expect(successful).toHaveLength(1);

      expect(rejected).toHaveLength(1);

      expect(successful[0].orders).toHaveLength(1);

      expect(rejected[0].orders).toHaveLength(0);

      expect(rejected[0].code).toBe("CHECKOUT_LISTING_UNAVAILABLE");

      expect(primaryOwner.ids.size + secondaryOwner.ids.size).toBe(1);

      // No negative inventory or double sale.
      await expectInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
        0,
      );

      // If the primary customer wins, its cart
      // is consumed. Otherwise it is preserved.
      const expectedPrimaryCartQuantity = results[0].status === 201 ? 0 : 1;

      await expectRemoteCartTotalQuantity(page, expectedPrimaryCartQuantity);

      console.log("[E2E] Two customers competing for one unit");

      console.log("[E2E] Successful reservations: 1");

      console.log("[E2E] Rejected reservations: 1");

      console.log("[E2E] Rejected: CHECKOUT_LISTING_UNAVAILABLE");

      console.log("[E2E] Remaining stock: 0");

      // Cancel the winning reservation before
      // restoring the original inventory.
      await cleanupOrders(page, owners);

      await expectInventoryStock(
        adminRequest,
        adminSession,
        item.pharmacyId,
        item.listingId,
        1,
      );

      console.log("[E2E] Stock after cancellation: 1");
    } finally {
      try {
        await cleanupTest(
          page,
          adminRequest,
          adminSession,
          inventory,
          owners,
          restoreStock,
        );
      } finally {
        await secondaryRequest.dispose();
      }
    }
  });
});
