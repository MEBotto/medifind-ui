import { expect, type APIRequestContext } from "@playwright/test";

import type { CheckoutSession } from "./checkout";

export interface CustomerSession extends CheckoutSession {
  userId: string;
}

function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value?.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export async function createCustomerSession(
  request: APIRequestContext,
  apiBaseUrl: string,
  account: "primary" | "secondary" = "primary",
): Promise<CustomerSession> {
  const prefix = account === "primary" ? "E2E_CUSTOMER" : "E2E_SECOND_CUSTOMER";

  const response = await request.post(`${apiBaseUrl}/auth/login`, {
    data: {
      email: getRequiredEnv(`${prefix}_EMAIL`),

      password: getRequiredEnv(`${prefix}_PASSWORD`),
    },
  });

  try {
    expect(response.ok(), `Authentication failed for ${account} customer`).toBe(
      true,
    );

    const result = await response.json();

    expect(result.status).toBe("success");

    expect(result.data.user.role).toBe("CUSTOMER");

    expect(result.data.user.id).toBeTruthy();

    expect(result.data.token).toBeTruthy();

    return {
      apiBaseUrl,

      userId: result.data.user.id,

      authorization: `Bearer ${result.data.token}`,
    };
  } finally {
    await response.dispose();
  }
}
