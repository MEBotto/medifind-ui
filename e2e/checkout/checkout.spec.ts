import { expect, test, type Page } from "@playwright/test";

import { loginAsCustomer } from "../helpers/auth";

import { addTestListingToCart, openCart } from "../helpers/cart";

import {
  clearRemoteCart,
  isIncrementEndpoint,
  readRemoteCart,
} from "../helpers/remote-cart";

async function openCheckout(page: Page): Promise<void> {
  await page.goto("/dashboard/checkout");

  await expect(page).toHaveURL(/\/dashboard\/checkout\/?$/);
}

async function prepareCheckout(page: Page) {
  const incrementResponsePromise = page.waitForResponse(
    (response) =>
      isIncrementEndpoint(response.url()) &&
      response.request().method() === "POST",
  );

  await addTestListingToCart(page);

  const incrementResponse = await incrementResponsePromise;

  expect(incrementResponse.ok()).toBe(true);

  const items = await readRemoteCart(page);

  expect(items).toHaveLength(1);

  const item = items[0];

  expect(item.quantity).toBe(1);
  expect(item.available).toBe(true);
  expect(item.sufficientStock).toBe(true);

  await openCart(page);

  const checkoutLink = page.getByRole("link", {
    name: /continuar|checkout|reserva/i,
  });

  await expect(checkoutLink).toBeVisible();

  await checkoutLink.click();

  await expect(page).toHaveURL(/\/dashboard\/checkout\/?$/);

  await expect(
    page.getByRole("heading", {
      name: "Confirmar reserva",
      exact: true,
    }),
  ).toBeVisible();

  return item;
}

function getConfirmButton(page: Page) {
  return page.getByRole("button", {
    name: "Confirmar reserva",
    exact: true,
  });
}

function getPriceAcceptanceCheckbox(page: Page) {
  return page.getByRole("checkbox", {
    name: /entiendo que los precios son estimados/i,
  });
}

function formatPrice(value: string): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(value));
}

test.describe("MediFind - Checkout", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsCustomer(page);

    await clearRemoteCart(page);
  });

  test.afterEach(async ({ page, context }) => {
    await context.setOffline(false);

    await clearRemoteCart(page);
  });

  test("should open checkout from a valid cart", async ({ page }) => {
    await prepareCheckout(page);

    await expect(
      page.getByRole("heading", {
        name: "Medicamentos de tu reserva",
        exact: true,
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Resumen de reserva",
        exact: true,
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Modalidad de retiro",
        exact: true,
      }),
    ).toBeVisible();

    await expect(getConfirmButton(page)).toBeVisible();
  });

  test("should display the correct product, pharmacy, quantity and estimated price", async ({
    page,
  }) => {
    const item = await prepareCheckout(page);

    await expect(
      page
        .getByText(item.name, {
          exact: true,
        })
        .first(),
    ).toBeVisible();

    await expect(
      page
        .getByText(item.pharmacyName, {
          exact: true,
        })
        .first(),
    ).toBeVisible();

    await expect(
      page
        .getByText("1 unidad", {
          exact: true,
        })
        .first(),
    ).toBeVisible();

    await expect(
      page.getByText("Total estimado", {
        exact: true,
      }),
    ).toBeVisible();

    if (item.price !== null) {
      const expectedPrice = formatPrice(item.price);

      await expect(
        page
          .getByText(expectedPrice, {
            exact: true,
          })
          .first(),
      ).toBeVisible();
    }

    await expect(page.getByText(/no se realizará ningún cobro/i)).toBeVisible();
  });

  test("should prevent checkout when the cart is empty", async ({ page }) => {
    await openCheckout(page);

    await expect(
      page.getByRole("heading", {
        name: "Tu carrito está vacío",
        exact: true,
      }),
    ).toBeVisible();

    await expect(getConfirmButton(page)).not.toBeVisible();
  });

  test("should require acceptance of estimated prices before confirmation", async ({
    page,
  }) => {
    await prepareCheckout(page);

    const checkbox = getPriceAcceptanceCheckbox(page);

    const confirmButton = getConfirmButton(page);

    await expect(checkbox).toBeVisible();

    await expect(checkbox).not.toBeChecked();

    await expect(confirmButton).toBeDisabled();

    await checkbox.check();

    await expect(checkbox).toBeChecked();

    await expect(confirmButton).toBeEnabled();

    await checkbox.uncheck();

    await expect(confirmButton).toBeDisabled();
  });

  test("should prevent confirmation while offline", async ({
    page,
    context,
  }) => {
    await prepareCheckout(page);

    const checkbox = getPriceAcceptanceCheckbox(page);

    const confirmButton = getConfirmButton(page);

    await checkbox.check();

    await expect(confirmButton).toBeEnabled();

    try {
      await context.setOffline(true);

      await expect(
        page.getByText("Estás sin conexión.", {
          exact: true,
        }),
      ).toBeVisible();

      await expect
        .poll(async () => {
          if (!(await confirmButton.isVisible())) {
            return true;
          }

          return confirmButton.isDisabled();
        })
        .toBe(true);
    } finally {
      await context.setOffline(false);
    }

    await expect(
      page.getByText("Estás sin conexión.", {
        exact: true,
      }),
    ).not.toBeVisible();

    await expect(confirmButton).toBeVisible();

    await checkbox.check();

    await expect(confirmButton).toBeEnabled();
  });
});
