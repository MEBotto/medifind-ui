import { expect, type Page } from "@playwright/test";

import { getCustomerCredentials } from "../config/env";

export async function loginAsCustomer(page: Page): Promise<void> {
  const { email, password } = getCustomerCredentials();

  await page.goto("/login");

  await page.locator('input[type="email"]').fill(email);

  await page.locator('input[type="password"]').fill(password);

  await page.locator('button[type="submit"]').click();

  await expect(page).toHaveURL(/\/dashboard(?:\/.*)?$/);
}
