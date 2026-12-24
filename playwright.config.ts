import { defineConfig, devices } from "@playwright/test";

// Ensure local loopback requests to the Playwright webServer bypass any host proxy.
const existingNoProxy = process.env.NO_PROXY ?? process.env.no_proxy ?? "";
const loopbackHosts = ["127.0.0.1", "localhost"];
const mergedNoProxy = Array.from(
  new Set([
    ...existingNoProxy.split(",").map((s) => s.trim()).filter(Boolean),
    ...loopbackHosts,
  ]),
).join(",");
process.env.NO_PROXY = mergedNoProxy;
process.env.no_proxy = mergedNoProxy;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 2,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "on-first-retry",
    launchOptions: {
      args: ["--no-proxy-server"],
    },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm run start -- -p 3100 -H 127.0.0.1",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      AUTH_SESSION_SECRET:
        process.env.AUTH_SESSION_SECRET ||
        "nexora-playwright-e2e-session-secret-01",
      NEXORA_DEMO_USER_PASSWORD:
        process.env.NEXORA_DEMO_USER_PASSWORD || "DemoCustomer#2026!",
      NEXORA_ENABLE_DEMO_SEED: "true",
    },
  },
});
