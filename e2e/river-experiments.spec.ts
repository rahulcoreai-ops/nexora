import { expect, test } from "@playwright/test";

test.describe("Phase 3 Isolated Particle Experiments", () => {
  test("renders /river-experiments/phase-3 with single experimental canvas and interactive controls", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/river-experiments/phase-3?experiment=globe-wake&stage=globe", {
      waitUntil: "domcontentloaded",
    });

    const expCanvas = page.getByTestId("phase3-experiment-canvas");
    await expect(expCanvas).toBeVisible();
    await expect(expCanvas).toHaveAttribute("data-experiment-id", "globe-wake");
    expect(await page.locator("canvas").count()).toBe(1);

    // Switch to Experiment B (curl-flow) via lab controls
    await page.getByRole("combobox").selectOption("curl-flow");
    await expect(expCanvas).toHaveAttribute("data-experiment-id", "curl-flow");

    // Toggle DPR 1.25 & Theme
    await page.getByRole("button", { name: /DPR:/i }).click();
    await expect(expCanvas).toHaveAttribute("data-experiment-dpr", "1.25");
    await page.getByRole("button", { name: /Theme:/i }).click();
    await expect(expCanvas).toHaveAttribute("data-experiment-theme", "light");

    // Reset parameters
    await page.getByRole("button", { name: /Reset Parameters/i }).click();
    await expect(expCanvas).toHaveAttribute("data-experiment-id", "globe-wake");
    await expect(expCanvas).toHaveAttribute("data-experiment-dpr", "1");

    expect(errors).toEqual([]);
  });

  test("keeps production landing page / strictly isolated from experimental canvas", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);

    await expect(page.getByTestId("phase3-experiment-canvas")).toHaveCount(0);
    await expect(page.getByTestId("river-of-intelligence-canvas")).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);
  });
});
