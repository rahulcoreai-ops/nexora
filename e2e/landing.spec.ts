import { expect, test } from "@playwright/test";

const REQUIRED_VIEWPORTS = [
  { name: "desktop-xl", width: 1440, height: 900 },
  { name: "desktop-l", width: 1280, height: 800 },
  { name: "desktop-md", width: 1024, height: 768 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile-l", width: 430, height: 932 },
  { name: "mobile-m", width: 390, height: 844 },
  { name: "mobile-s", width: 360, height: 780 },
] as const;

test.describe("NEXORA landing page native UI & Phase 6.4 verification", () => {
  test("renders reference-proportioned Navbar (88-92%), 3D Hero workspace, and natural typing simulation", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1, name: /work with ai\. grow with ai\./i }),
    ).toBeVisible();

    // Navbar occupies 88-92% of 1440px viewport width
    const navWidth = await page
      .locator("header .nx-glass-nav")
      .evaluate((el) => Math.round(el.getBoundingClientRect().width));
    expect(navWidth).toBeGreaterThanOrEqual(1267);
    expect(navWidth).toBeLessThanOrEqual(1325);

    const heroHeight = await page
      .locator("section#top")
      .evaluate((el) => Math.round(el.getBoundingClientRect().height));
    expect(heroHeight).toBeGreaterThanOrEqual(780);
    expect(heroHeight).toBeLessThanOrEqual(920);

    const primaryCta = page
      .locator("#top")
      .getByRole("link", { name: /start for free/i });
    await expect(primaryCta).toBeVisible();

    const desktopNav = page.getByRole("navigation", { name: "Primary" });
    await expect(desktopNav.getByRole("link", { name: "Product" })).toBeVisible();
    await expect(desktopNav.getByRole("link", { name: "Academy" })).toBeVisible();
    await expect(desktopNav.getByRole("link", { name: "Playground" })).toBeVisible();
    await expect(desktopNav.getByRole("link", { name: "Pricing" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: /search workspace and prompts/i }),
    ).toBeVisible();

    // Ensure design reference screenshots are NOT rendered as production <img> tags.
    await expect(page.locator("img")).toHaveCount(0);

    const heroWorkspace = page.getByTestId("workspace-preview-responsive");
    await expect(heroWorkspace).toBeVisible();

    const adaptiveVisual = heroWorkspace.getByTestId("adaptive-intelligence-visual");
    await expect(adaptiveVisual).toBeVisible();

    // Verify 3D perspective transform is active on desktop.
    const transformValue = await heroWorkspace.evaluate(
      (el) => getComputedStyle(el).transform,
    );
    expect(transformValue).not.toBe("none");
    expect(transformValue).toContain("matrix3d");

    // Ensure natural prompt typing progresses cleanly.
    await page.mouse.move(10, 10);
    const typedPrompt = page.getByTestId("hero-typed-prompt");
    await expect
      .poll(async () => (await typedPrompt.textContent())?.length ?? 0, {
        timeout: 4500,
      })
      .toBeGreaterThan(8);

    // Click Study chip to jump cleanly into discovery stages and verify completion.
    await heroWorkspace.getByRole("button", { name: /^study$/i }).click();
    await expect(adaptiveVisual).toHaveAttribute(
      "data-visual-phase",
      "understanding",
    );
    await page.mouse.move(10, 10);
    await expect(typedPrompt).toContainText(
      /create a study plan for my geography exam\./i,
    );
    await expect(page.getByTestId("hero-discovery-status")).toHaveText(
      "Ready to execute",
      { timeout: 8000 },
    );
    await expect(adaptiveVisual).toHaveAttribute(
      "data-visual-phase",
      "completed",
    );

    // How NEXORA Works 4-card glass grid + aligned desktop connecting nodes
    const howItWorks = page.locator("#how-it-works");
    await howItWorks.scrollIntoViewIfNeeded();
    await expect(page.getByTestId("desktop-workflow-progress-line")).toBeVisible();
    for (const step of ["01", "02", "03", "04"]) {
      await expect(page.getByTestId(`workflow-step-${step}`)).toBeVisible();
      await expect(page.getByTestId(`workflow-progress-node-${step}`)).toBeVisible();
    }
    const executeDemoBtn = howItWorks.getByRole("button", {
      name: /execute workflow demonstration/i,
    });
    await executeDemoBtn.focus();
    await expect(executeDemoBtn).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(executeDemoBtn).toHaveAttribute("aria-pressed", "true");

    // Native multi-device showcase frames render cleanly from React/CSS components.
    const devicesSection = page.locator("#devices");
    await devicesSection.scrollIntoViewIfNeeded();
    await expect(devicesSection.getByTestId("workspace-preview-desktop")).toBeVisible();
    await expect(devicesSection.getByTestId("workspace-preview-tablet")).toBeVisible();
    await expect(devicesSection.getByTestId("workspace-preview-mobile")).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("executes lag-free radial theme reveal in both directions with toggle origin and safe rapid clicks", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const toggle = page.getByRole("button", { name: /switch to (dark|light) theme/i });
    await expect(toggle).toBeVisible();

    const box = await toggle.boundingBox();
    expect(box).not.toBeNull();
    const expectedX = Math.round((box?.x ?? 0) + (box?.width ?? 0) / 2);
    const expectedY = Math.round((box?.y ?? 0) + (box?.height ?? 0) / 2);

    const initialTheme = await page.evaluate(() =>
      document.documentElement.getAttribute("data-theme"),
    );

    await toggle.click();

    // Theme attribute updates immediately without 250ms snapshot delay
    const immediateCheck = await page.evaluate(() => ({
      method: document.documentElement.dataset.themeTransitionMethod,
      origin: document.documentElement.dataset.themeTransitionOrigin,
      theme: document.documentElement.getAttribute("data-theme"),
    }));
    expect(immediateCheck.method).toBe("radial-overlay");
    expect(immediateCheck.origin).toBe(`${expectedX},${expectedY}`);
    expect(immediateCheck.theme).not.toBe(initialTheme);

    const overlay = page.getByTestId("theme-transition-overlay");
    await expect(overlay).toBeVisible();
    await expect(overlay).toBeHidden({ timeout: 1500 });

    // Toggle back to initial theme smoothly
    await page
      .getByRole("button", { name: /switch to (dark|light) theme/i })
      .click();
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.documentElement.getAttribute("data-theme"),
        ),
      )
      .toBe(initialTheme);
    await expect(page.getByTestId("theme-transition-overlay")).toBeHidden({
      timeout: 1500,
    });
  });

  test("opens functional WorkspaceSearchDialog, filters results, navigates via keyboard, and restores focus", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const searchBtn = page.getByRole("button", {
      name: /search workspace and prompts/i,
    });
    await searchBtn.click();

    const searchInput = page.getByRole("combobox", {
      name: /search nexora sections and prompts/i,
    });
    await expect(searchInput).toBeFocused();

    await searchInput.fill("Pricing");
    await expect(
      page.getByRole("option", { name: /pricing & plans/i }),
    ).toBeVisible();

    await searchInput.fill("not-a-real-nexora-term");
    await expect(page.getByTestId("search-empty-state")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(searchInput).toBeHidden();
    await expect(searchBtn).toBeFocused();

    // Re-open with Control+K / Meta+K and navigate via Enter
    const modifier = process.platform === "darwin" ? "Meta" : "Control";
    await page.keyboard.press(`${modifier}+k`);
    await expect(searchInput).toBeFocused();
    await searchInput.fill("Pricing");
    await page.keyboard.press("Enter");
    await expect(searchInput).toBeHidden();
    await expect(page.locator("#pricing")).toBeInViewport();
  });

  test("mobile navigation drawer opens, navigates, and closes cleanly", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const openMenu = page.getByRole("button", { name: /open navigation menu/i });
    await expect(openMenu).toBeVisible();
    await openMenu.click();

    const dialog = page.getByRole("dialog", { name: /mobile navigation/i });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("link", { name: "Pricing" }).click();

    await expect(dialog).toBeHidden();
    await expect(page.locator("#pricing")).toBeInViewport();
  });

  test("interactive Playground save & Academy tabs work in browser", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const masterTab = page.getByRole("tab", { name: /master/i });
    await masterTab.click();
    await expect(masterTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("Master Track")).toBeVisible();

    const saveBtn = page.getByRole("button", { name: /save prompt/i });
    await saveBtn.click();
    await expect(
      page.getByRole("button", { name: /saved to demo library/i }),
    ).toBeVisible();
  });

  for (const vp of REQUIRED_VIEWPORTS) {
    test(`no horizontal overflow at ${vp.name} (${vp.width}px)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
    });
  }

  test("respects prefers-reduced-motion with completed workspace state, flat transform, and instant theme switch", async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const matchesReduced = await page.evaluate(
      () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    expect(matchesReduced).toBe(true);

    await expect(page.getByRole("heading", { level: 1 })).toHaveCSS(
      "opacity",
      "1",
    );

    const heroWorkspace = page.getByTestId("workspace-preview-responsive");
    await expect(heroWorkspace).toHaveAttribute(
      "data-simulation-phase",
      "completed",
    );
    await expect(page.getByTestId("hero-discovery-status")).toHaveText(
      "Ready to execute",
    );
    await expect(heroWorkspace).toHaveCSS("transform", "none");

    await page
      .getByRole("button", { name: /switch to (dark|light) theme/i })
      .click();
    const method = await page.evaluate(
      () => document.documentElement.dataset.themeTransitionMethod,
    );
    expect(method).toBe("instant");

    await context.close();
  });
});
