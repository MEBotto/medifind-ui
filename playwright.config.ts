import { defineConfig, devices } from "@playwright/test";
import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

if (existsSync(".env.e2e")) {
  loadEnvFile(".env.e2e");
}

const isCI = Boolean(process.env.CI);

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3001";

export default defineConfig({
  testDir: "./e2e",

  fullyParallel: false,

  forbidOnly: isCI,

  retries: 0,

  workers: 1,

  timeout: 60_000,

  expect: {
    timeout: 15_000,
  },

  reporter: [["list"], ["html", { open: "never" }]],

  use: {
    baseURL,

    actionTimeout: 15_000,

    navigationTimeout: 30_000,

    trace: "retain-on-failure",

    screenshot: "only-on-failure",

    video: "retain-on-failure",

    locale: "es-AR",

    timezoneId: "America/Argentina/Buenos_Aires",

    geolocation: {
      latitude: -33.3346,
      longitude: -60.2108,
    },

    permissions: ["geolocation"],

    serviceWorkers: "block",
  },

  projects: [
    {
      name: "chromium",

      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],

  webServer: {
    command: "npm run dev -- --host localhost --port 3001 --strictPort",

    url: baseURL,

    reuseExistingServer: !isCI,

    timeout: 60_000,
  },
});
