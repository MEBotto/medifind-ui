function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value || !value.trim()) {
    throw new Error(`Missing required E2E environment variable: ${name}`);
  }

  return value.trim();
}

export function getCustomerCredentials() {
  return {
    email: getRequiredEnv("E2E_CUSTOMER_EMAIL"),
    password: getRequiredEnv("E2E_CUSTOMER_PASSWORD"),
  };
}

export function getTestListingPath(): string {
  const path = getRequiredEnv("E2E_LISTING_PATH");

  if (
    !path.startsWith("/dashboard/products/") &&
    !path.startsWith("/dashboard/listings/")
  ) {
    throw new Error("E2E_LISTING_PATH must be a valid listing route");
  }

  return path;
}
