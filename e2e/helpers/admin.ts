import { expect, type APIRequestContext, type Page } from "@playwright/test";

export interface AdminSession {
  apiBaseUrl: string;
  authorization: string;
}

function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value?.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function getAdminCredentials() {
  return {
    email: getRequiredEnv("E2E_ADMIN_EMAIL"),
    password: getRequiredEnv("E2E_ADMIN_PASSWORD"),
  };
}

export async function loginAsAdmin(page: Page): Promise<void> {
  const { email, password } = getAdminCredentials();

  await page.goto("/login");

  await page.locator('input[type="email"]').fill(email);

  await page.locator('input[type="password"]').fill(password);

  await page.locator('button[type="submit"]').click();

  await expect(page).toHaveURL(/\/dashboard(?:\/.*)?$/);
}

export async function createAdminSession(
  request: APIRequestContext,
  apiBaseUrl: string,
): Promise<AdminSession> {
  const response = await request.post(`${apiBaseUrl}/auth/login`, {
    data: getAdminCredentials(),
  });

  try {
    expect(response.ok(), "Admin authentication should succeed").toBe(true);

    const result = await response.json();

    expect(result.status).toBe("success");

    expect(result.data.user.role).toBe("ADMIN");

    expect(result.data.token).toBeTruthy();

    return {
      apiBaseUrl,
      authorization: `Bearer ${result.data.token}`,
    };
  } finally {
    await response.dispose();
  }
}
