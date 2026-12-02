import { expect, type APIRequestContext } from "@playwright/test";

import type { AdminSession } from "./admin";

export interface InventoryItem {
  id: string;
  quantity: number;
  price: string | null;
  active: boolean;
  updatedAt: string;
}

export async function readPharmacyInventory(
  request: APIRequestContext,
  session: AdminSession,
  pharmacyId: string,
): Promise<InventoryItem[]> {
  const response = await request.get(
    `${session.apiBaseUrl}/pharmacy-inventory`,
    {
      params: {
        pharmacyId,
      },

      headers: {
        Authorization: session.authorization,
        "Cache-Control": "no-cache",
      },
    },
  );

  try {
    expect(response.ok()).toBe(true);

    const result = await response.json();

    expect(Array.isArray(result)).toBe(true);

    return result as InventoryItem[];
  } finally {
    await response.dispose();
  }
}

export async function readInventoryItem(
  request: APIRequestContext,
  session: AdminSession,
  pharmacyId: string,
  listingId: string,
): Promise<InventoryItem> {
  const items = await readPharmacyInventory(request, session, pharmacyId);

  const matchingItems = items.filter((item) => item.id === listingId);

  expect(
    matchingItems,
    `Inventory listing ${listingId} should exist`,
  ).toHaveLength(1);

  const item = matchingItems[0];

  expect(Number.isSafeInteger(item.quantity)).toBe(true);

  expect(item.quantity).toBeGreaterThanOrEqual(0);

  return item;
}

export async function readInventoryStock(
  request: APIRequestContext,
  session: AdminSession,
  pharmacyId: string,
  listingId: string,
): Promise<number> {
  const item = await readInventoryItem(request, session, pharmacyId, listingId);

  return item.quantity;
}

export async function expectInventoryStock(
  request: APIRequestContext,
  session: AdminSession,
  pharmacyId: string,
  listingId: string,
  expectedStock: number,
): Promise<void> {
  const quantity = await readInventoryStock(
    request,
    session,
    pharmacyId,
    listingId,
  );

  expect(quantity, `Unexpected stock for listing ${listingId}`).toBe(
    expectedStock,
  );
}

export async function updateInventoryStock(
  request: APIRequestContext,
  session: AdminSession,
  listingId: string,
  quantity: number,
): Promise<InventoryItem> {
  if (!Number.isSafeInteger(quantity) || quantity < 0) {
    throw new Error("Inventory quantity must be a non-negative integer");
  }

  const response = await request.patch(
    `${session.apiBaseUrl}/pharmacy-inventory/${listingId}`,
    {
      headers: {
        Authorization: session.authorization,
      },

      data: {
        quantity,
      },
    },
  );

  try {
    expect(
      response.ok(),
      `Unable to update stock for listing ${listingId}`,
    ).toBe(true);

    const result = (await response.json()) as InventoryItem;

    expect(result.id).toBe(listingId);

    expect(result.quantity).toBe(quantity);

    return result;
  } finally {
    await response.dispose();
  }
}
