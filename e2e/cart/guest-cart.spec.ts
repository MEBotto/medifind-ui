import { expect, test } from "@playwright/test";

import {
  addTestListingToCart,
  expectGuestCartQuantity,
  getGuestCartItems,
  openCart,
  readGuestCart,
} from "../helpers/cart";

test.describe("MediFind - Guest cart", () => {
  test("should initialize an empty guest cart", async ({ page }) => {
    await openCart(page);

    await expectGuestCartQuantity(page, 0);
  });

  test("should add a product to the guest cart", async ({ page }) => {
    await addTestListingToCart(page);

    await expectGuestCartQuantity(page, 1);

    const items = await getGuestCartItems(page);

    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(1);

    await openCart(page);

    await expect(
      page
        .getByText(items[0].name, {
          exact: true,
        })
        .first(),
    ).toBeVisible();
  });

  test("should increment an existing product without duplicating it", async ({
    page,
  }) => {
    await addTestListingToCart(page);

    await expectGuestCartQuantity(page, 1);

    await addTestListingToCart(page);

    await expectGuestCartQuantity(page, 2);

    const items = await getGuestCartItems(page);

    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });

  test("should preserve the guest cart after reload", async ({ page }) => {
    await addTestListingToCart(page);

    await expectGuestCartQuantity(page, 1);

    const beforeReload = await readGuestCart(page);

    expect(beforeReload?.batchId).toBeTruthy();

    await openCart(page);

    await page.reload();

    await expectGuestCartQuantity(page, 1);

    const afterReload = await readGuestCart(page);

    expect(afterReload).toEqual(beforeReload);

    const items = await getGuestCartItems(page);

    await expect(
      page
        .getByText(items[0].name, {
          exact: true,
        })
        .first(),
    ).toBeVisible();
  });

  test("should synchronize the guest cart between tabs", async ({
    page,
    context,
  }) => {
    await openCart(page);

    await expectGuestCartQuantity(page, 0);

    const secondTab = await context.newPage();

    await openCart(secondTab);

    await expectGuestCartQuantity(secondTab, 0);

    await addTestListingToCart(page);

    await expectGuestCartQuantity(page, 1);
    await expectGuestCartQuantity(secondTab, 1);

    const items = await getGuestCartItems(page);

    // The second tab must update without being reloaded.
    await expect(
      secondTab
        .getByText(items[0].name, {
          exact: true,
        })
        .first(),
    ).toBeVisible();

    await addTestListingToCart(secondTab);

    await expectGuestCartQuantity(secondTab, 2);
    await expectGuestCartQuantity(page, 2);

    const firstCart = await readGuestCart(page);
    const secondCart = await readGuestCart(secondTab);

    expect(firstCart).toEqual(secondCart);

    await secondTab.close();
  });

  test("should isolate guest carts between browser contexts", async ({
    page,
    browser,
  }) => {
    await addTestListingToCart(page);

    await expectGuestCartQuantity(page, 1);

    const isolatedContext = await browser.newContext({
      geolocation: {
        latitude: -33.3346,
        longitude: -60.2108,
      },
      permissions: ["geolocation"],
    });

    try {
      const isolatedPage = await isolatedContext.newPage();

      const cartURL = new URL("/dashboard/cart", page.url()).href;

      await isolatedPage.goto(cartURL);

      await expect(
        isolatedPage.getByRole("heading", {
          name: "Mi carrito",
          exact: true,
        }),
      ).toBeVisible();

      await expectGuestCartQuantity(isolatedPage, 0);
      await expectGuestCartQuantity(page, 1);
    } finally {
      await isolatedContext.close();
    }
  });
});
