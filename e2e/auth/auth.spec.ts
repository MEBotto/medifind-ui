import { expect, test } from "@playwright/test";

import { loginAsCustomer } from "../helpers/auth";
import { getCustomerCredentials } from "../config/env";

test.describe("MediFind - Customer authentication", () => {
  test("should login as a customer", async ({ page }) => {
    await loginAsCustomer(page);

    await expect(page).toHaveURL(/\/dashboard(?:\/.*)?$/);
  });

  test("should access the account page", async ({ page }) => {
    await loginAsCustomer(page);

    await page.goto("/dashboard/account");

    await expect(page).toHaveURL(/\/dashboard\/account\/?$/);
    await expect(page.getByRole("heading", { name: "Mi cuenta" })).toBeVisible();
    await expect(page.getByRole("definition").filter({ hasText: getCustomerCredentials().email })).toBeVisible();
  });

  test("should preserve the session after reload", async ({ page }) => {
    await loginAsCustomer(page);

    await page.goto("/dashboard/account");

    await expect(page).toHaveURL(/\/dashboard\/account\/?$/);

    await page.reload();

    await expect(page).toHaveURL(/\/dashboard\/account\/?$/);
  });
});
