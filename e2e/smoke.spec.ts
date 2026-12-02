import { expect, test } from "@playwright/test";

test.describe("MediFind - Smoke tests", () => {
  test("should redirect to the dashboard", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveURL(/\/dashboard\/?$/);
  });

  test("should render the cart page", async ({ page }) => {
    await page.goto("/dashboard/cart");

    await expect(
      page.getByRole("heading", {
        name: "Mi carrito",
        exact: true,
      }),
    ).toBeVisible();
  });

  test("should display the offline connection banner", async ({
    page,
    context,
  }) => {
    await page.goto("/dashboard/cart");

    await expect(
      page.getByRole("heading", {
        name: "Mi carrito",
        exact: true,
      }),
    ).toBeVisible();

    try {
      await context.setOffline(true);

      await expect(
        page.getByText("Estás sin conexión.", {
          exact: true,
        }),
      ).toBeVisible();
    } finally {
      await context.setOffline(false);
    }

    await expect(
      page.getByText("Estás sin conexión.", {
        exact: true,
      }),
    ).not.toBeVisible();
  });
});
