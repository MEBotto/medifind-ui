import { expect, test } from "@playwright/test";

import { loginAsCustomer } from "../helpers/auth";

test.describe("MediFind - Customer authentication", () => {
  test("should login as a customer", async ({ page }) => {
    await loginAsCustomer(page);

    await expect(page).toHaveURL(/\/dashboard(?:\/.*)?$/);
  });

  test("should access the account page", async ({ page }) => {
    await loginAsCustomer(page);

    await page.goto("/dashboard/account");

    await expect(page).toHaveURL(/\/dashboard\/account\/?$/);
  });

  test("should preserve the session after reload", async ({ page }) => {
    await loginAsCustomer(page);

    await page.goto("/dashboard/account");

    await expect(page).toHaveURL(/\/dashboard\/account\/?$/);

    await page.reload();

    await expect(page).toHaveURL(/\/dashboard\/account\/?$/);
  });
});
