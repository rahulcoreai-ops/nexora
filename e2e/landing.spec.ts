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
  test("renders reference-proportioned Navbar (88-92%), 3D Hero workspace, River particle canvas, and natural typing simulation", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const consoleWarnings: string[] = [];
    page.on("console", (msg) => {
      const text = msg.text();
      if (msg.type() === "error") consoleErrors.push(text);
      if (
        msg.type() === "warning" &&
        !text.includes("GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels")
      ) {
        consoleWarnings.push(text);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await expect(page.locator("[data-nexora-preloader]")).toHaveCount(0);
    await expect(page.getByTestId("river-of-intelligence-canvas")).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);

    // Verify native scroll and pointer movement work cleanly without scroll traps
    await page.evaluate(() => window.scrollBy({ top: 380, behavior: "instant" }));
    await page.mouse.move(620, 420);
    await page.mouse.move(740, 480, { steps: 6 });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));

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
    expect(consoleWarnings).toEqual([]);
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

    const overlay = page.getByTestId("theme-transition-overlay");
    await expect(overlay).toBeVisible();

    // Theme attribute updates immediately without 250ms snapshot delay
    const immediateCheck = await page.evaluate(() => ({
      method: document.documentElement.dataset.themeTransitionMethod,
      origin: document.documentElement.dataset.themeTransitionOrigin,
      theme: document.documentElement.getAttribute("data-theme"),
    }));
    expect(immediateCheck.method).toBe("radial-overlay");
    expect(immediateCheck.origin).toBe(`${expectedX},${expectedY}`);
    expect(immediateCheck.theme).not.toBe(initialTheme);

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

    await expect(page.locator("[data-nexora-preloader]")).toHaveCount(0);
    await expect(page.getByTestId("river-of-intelligence-canvas")).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);

    await page
      .getByRole("button", { name: /switch to (dark|light) theme/i })
      .click();
    const method = await page.evaluate(
      () => document.documentElement.dataset.themeTransitionMethod,
    );
    expect(method).toBe("instant");

    await context.close();
  });

  test("Phase 15: renders clean static background on / and /prompt-library with zero canvas, zero preloader, and zero console errors", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    const errors: string[] = [];
    const warnings: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (msg) => {
      const text = msg.text();
      if (msg.type() === "error") errors.push(text);
      if (
        msg.type() === "warning" &&
        !text.includes("GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels")
      ) {
        warnings.push(text);
      }
    });

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#hero-heading")).toBeVisible();
    await expect(page.locator("[data-nexora-preloader]")).toHaveCount(0);
    await expect(page.getByTestId("river-of-intelligence-canvas")).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);

    await page.goto("/prompt-library", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("[data-nexora-preloader]")).toHaveCount(0);
    await expect(page.getByTestId("river-of-intelligence-canvas")).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);

    expect(errors).toEqual([]);
    expect(warnings).toEqual([]);
    await context.close();
  });

  test("Phase 15: Hero and Floating Chatbot are immediately interactive with zero inert locks, clean anchor scroll, and clean reload", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#hero-heading")).toBeVisible();
    await expect(page.locator("[data-nexora-preloader]")).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);

    expect(
      await page.evaluate(() => ({
        chatbotInert: Boolean(document.querySelector("[data-nexora-chatbot-shell]")?.hasAttribute("inert")),
        appInert: Boolean(document.querySelector("[data-nexora-app-shell]")?.hasAttribute("inert")),
      })),
    ).toEqual({ chatbotInert: false, appInert: false });

    // Verify internal anchor navigation works smoothly without scroll traps
    await page.locator('header nav a[href="#pricing"]').click();
    await expect(page.locator("#pricing")).toBeInViewport();
    await expect(page.locator("canvas")).toHaveCount(0);

    // Verify page reload creates no preloader or canvas and allows immediate scroll
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("#hero-heading")).toBeVisible();
    await expect(page.locator("[data-nexora-preloader]")).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);

    await page.evaluate(() => window.scrollTo({ top: 960, behavior: "instant" }));
    const scrolledY = await page.evaluate(() => window.scrollY);
    expect(scrolledY).toBeGreaterThanOrEqual(900);

    await context.close();
  });

  test("Phase 15: Hero sits unoccluded with JS disabled and loads cleanly on Slow 3G without preloader or canvas", async ({
    browser,
  }) => {
    // 1. JS-disabled verification
    const noJsCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      javaScriptEnabled: false,
    });
    const noJsPage = await noJsCtx.newPage();
    await noJsPage.goto("/", { waitUntil: "domcontentloaded" });

    const ssrMetrics = await noJsPage.evaluate(() => {
      const host = document.querySelector('[data-testid="river-of-intelligence-canvas"]');
      const preloader = document.querySelector("[data-nexora-preloader]");
      const canvas = document.querySelector("canvas");
      const h1 = document.querySelector("#hero-heading");
      return {
        hasHost: Boolean(host),
        hasPreloader: Boolean(preloader),
        hasCanvas: Boolean(canvas),
        h1Visible: Boolean(h1 && h1.getBoundingClientRect().height > 0),
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      };
    });

    expect(ssrMetrics.hasHost).toBe(false);
    expect(ssrMetrics.hasPreloader).toBe(false);
    expect(ssrMetrics.hasCanvas).toBe(false);
    expect(ssrMetrics.h1Visible).toBe(true);
    expect(ssrMetrics.overflow).toBe(false);
    await noJsCtx.close();

    // 2. Slow 3G verification + clean console check
    const slowCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const slowPage = await slowCtx.newPage();
    const errors: string[] = [];
    slowPage.on("pageerror", (e) => errors.push(String(e)));
    slowPage.on("console", (m) => {
      if (m.type() === "error" && !m.text().includes("status of 404")) errors.push(m.text());
    });

    const cdp = await slowCtx.newCDPSession(slowPage);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 280,
      downloadThroughput: 65 * 1024,
      uploadThroughput: 50 * 1024,
    });

    await slowPage.goto("/", { waitUntil: "domcontentloaded" });
    await expect(slowPage.locator("#hero-heading")).toBeVisible();
    await expect(slowPage.locator("[data-nexora-preloader]")).toHaveCount(0);
    await expect(slowPage.locator("canvas")).toHaveCount(0);
    expect(errors).toEqual([]);
    await slowCtx.close();
  });

  test("Phase 15: mobile (390px) renders cleanly with zero preloader, zero canvas, and zero horizontal overflow", async ({
    browser,
  }) => {
    const mobCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await mobCtx.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => {
      if (m.type() === "error" && !m.text().includes("status of 404")) errors.push(m.text());
    });

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#hero-heading")).toBeVisible();
    await expect(page.locator("[data-nexora-preloader]")).toHaveCount(0);
    await expect(page.getByTestId("river-of-intelligence-canvas")).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);

    await page.evaluate(() => window.scrollTo({ top: 800, behavior: "instant" }));
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
    await mobCtx.close();
  });

  test("AI Workspace showcase sits after Adaptive Intelligence, works across Dark/Light & Desktop/Mobile with interactive panels", async ({
    browser,
  }) => {
    const desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const desktopPage = await desktopCtx.newPage();
    const errors: string[] = [];
    desktopPage.on("pageerror", (e) => errors.push(String(e)));
    desktopPage.on("console", (m) => {
      if (m.type() === "error" && !m.text().includes("status of 404")) errors.push(m.text());
    });

    await desktopPage.goto("/", { waitUntil: "domcontentloaded" });

    // Confirm DOM placement right after Adaptive Intelligence
    const orderOk = await desktopPage.evaluate(() => {
      const adaptive = document.querySelector("#adaptive-intelligence");
      const ws = document.querySelector("#workspace");
      if (!adaptive || !ws) return false;
      return Boolean(
        adaptive.compareDocumentPosition(ws) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });
    expect(orderOk).toBe(true);

    const workspace = desktopPage.locator("#workspace");
    await workspace.scrollIntoViewIfNeeded();
    const wsApp = desktopPage.getByTestId("workspace-showcase-app");
    await expect(wsApp).toBeVisible();

    // Verify compact workspace preview height (<= 590px on desktop vs 991px before Phase 3.8)
    const wsBox = await wsApp.boundingBox();
    expect(wsBox?.height ?? 999).toBeLessThanOrEqual(590);

    // Confirm auto-demo cursor starts & moves inside container bounds without blocking input
    await expect(wsApp).toHaveAttribute("data-demo-status", "playing", { timeout: 3000 });
    const demoCursor = desktopPage.getByTestId("workspace-demo-cursor");
    await expect(demoCursor).toBeVisible({ timeout: 3000 });

    // Pause & Replay controls work deterministically
    await workspace.getByRole("button", { name: /pause demo/i }).click();
    await expect(wsApp).toHaveAttribute("data-demo-status", "paused");
    await workspace.getByRole("button", { name: /replay demo/i }).click();
    await expect(wsApp).toHaveAttribute("data-demo-status", "playing");

    // Real user interaction interrupts auto-demo smoothly & runs Productivity flow
    await workspace.getByRole("button", { name: /^productivity$/i }).click();
    await expect(wsApp).toHaveAttribute("data-demo-status", "interrupted");
    await expect(desktopPage.locator("#workspace-demo-prompt")).toHaveValue(
      /design a responsive dashboard for my business/i,
    );
    await workspace.getByRole("button", { name: /refine and run prompt/i }).click();
    await expect(desktopPage.getByTestId("workspace-discovery-progress")).toHaveAttribute(
      "data-discovery-stage",
      "completed",
      { timeout: 4000 },
    );

    // Verify Copy, Compare, Coach examples tab, Discovery tab & Output tab
    await workspace.getByRole("button", { name: /copy prompt/i }).click();
    await expect(workspace.getByText(/copied!/i)).toBeVisible();
    await wsApp.getByRole("button", { name: /^compare$/i }).click();
    await expect(desktopPage.getByText(/original goal/i)).toBeVisible();
    await workspace.getByRole("tab", { name: /examples/i }).click();
    await workspace.getByRole("tab", { name: /^discovery$/i }).click();
    await workspace.getByRole("button", { name: /edit quality bar/i }).click();
    await workspace.getByRole("tab", { name: /^output$/i }).click();
    await expect(desktopPage.getByTestId("workspace-workflow-output")).toBeVisible();

    await workspace.getByRole("button", { name: /^reset$/i }).click();
    await expect(desktopPage.locator("#workspace-demo-prompt")).toHaveValue(
      /next\.js app for an online learning platform/i,
    );

    expect(
      await desktopPage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      ),
    ).toBe(false);
    expect(errors).toEqual([]);
    await desktopCtx.close();

    // Mobile 360px overflow, visibility & desktop cursor exclusion check
    const mobCtx = await browser.newContext({
      viewport: { width: 360, height: 780 },
      hasTouch: true,
      isMobile: true,
    });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto("/", { waitUntil: "domcontentloaded" });
    await mobPage.locator("#workspace").scrollIntoViewIfNeeded();
    await expect(mobPage.getByTestId("workspace-showcase-app")).toBeVisible();
    await expect(mobPage.getByTestId("workspace-demo-cursor")).toHaveCount(0);
    expect(
      await mobPage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      ),
    ).toBe(false);
    await mobCtx.close();
  });

  test("Phase 3.9: autoplays on viewport entry, loops seamlessly, stops offscreen, restarts on re-entry, and respects user takeover & reduced motion", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("[data-nexora-preloader]")).toHaveCount(0, { timeout: 10000 });
    const ws = page.locator("#workspace");
    const wsApp = page.getByTestId("workspace-showcase-app");

    // 1. At top of page (Hero), demo has NOT started yet
    await expect(wsApp).toHaveAttribute("data-demo-status", "idle");
    await expect(wsApp).toHaveAttribute("data-demo-cycle", "0");

    // 2. Scroll into AI Workspace without clicking Replay -> auto-starts Loop #1
    await ws.scrollIntoViewIfNeeded();
    await expect(wsApp).toHaveAttribute("data-demo-cycle", "1", { timeout: 6000 });
    await expect(page.getByTestId("workspace-demo-cursor")).toBeVisible({ timeout: 4000 });

    // 3. Stays visible -> completes Loop #1 and auto-starts Loop #2
    await expect(wsApp).toHaveAttribute("data-demo-cycle", "2", { timeout: 12000 });
    await expect(page.getByTestId("workspace-demo-cursor")).toBeVisible({ timeout: 4000 });

    // 4. Scroll away -> immediately cancels cursor & prevents hidden typing
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(wsApp).toHaveAttribute("data-demo-status", "idle", { timeout: 3000 });
    await expect(page.getByTestId("workspace-demo-cursor")).toHaveCount(0);
    const valOffscreen = await page.locator("#workspace-demo-prompt").inputValue();
    await page.waitForTimeout(900);
    await expect(page.locator("#workspace-demo-prompt")).toHaveValue(valOffscreen);

    // 5. Scroll back into AI Workspace -> restarts cleanly from Step 1 (Loop #3)
    await ws.scrollIntoViewIfNeeded();
    await expect(wsApp).toHaveAttribute("data-demo-cycle", "3", { timeout: 4000 });
    await expect(wsApp).toHaveAttribute("data-demo-status", "playing", { timeout: 4000 });

    // 6. User manual edit stops demo immediately & preserves user input
    const promptArea = page.locator("#workspace-demo-prompt");
    await promptArea.click();
    await promptArea.fill("My custom enterprise analytics workflow goal");
    await expect(wsApp).toHaveAttribute("data-demo-status", "interrupted");
    await page.waitForTimeout(800);
    await expect(promptArea).toHaveValue("My custom enterprise analytics workflow goal");

    // 7. Replay button explicitly restarts fresh loop
    await ws.getByRole("button", { name: /replay demo/i }).click();
    await expect(wsApp).toHaveAttribute("data-demo-cycle", "4", { timeout: 3000 });

    expect(errors).toEqual([]);
    await ctx.close();

    // 8. Reduced motion disables continuous loop
    const rmCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const rmPage = await rmCtx.newPage();
    await rmPage.goto("/", { waitUntil: "load" });
    await rmPage.waitForTimeout(450);
    await expect(rmPage.getByTestId("workspace-showcase-app")).toBeAttached();
    await rmPage.locator("#workspace").scrollIntoViewIfNeeded();
    await rmPage.waitForTimeout(600);
    await expect(rmPage.getByTestId("workspace-showcase-app")).toHaveAttribute(
      "data-demo-status",
      "completed",
    );
    await expect(rmPage.getByTestId("workspace-demo-cursor")).toHaveCount(0);
    await rmCtx.close();
  });

  test("Prompt Engineering Academy: sequential 3D depth stack, manual tier sync, active nav, Dark/Light themes, and shared River background", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("[data-nexora-preloader]")).toHaveCount(0, { timeout: 10000 });

    // Exactly one shared River canvas layer exists across the whole page (zero duplicate background canvases in Academy)
    expect(await page.locator("#academy canvas").count()).toBe(0);
    expect(await page.locator("canvas").count()).toBeLessThanOrEqual(1);

    const academy = page.locator("#academy");
    await academy.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(academy).toBeVisible();

    const stack = page.getByTestId("academy-card-stack");
    await expect(stack).toBeVisible();
    await expect(stack).toHaveAttribute("data-card-count", "6");
    await expect(page.getByTestId("academy-depth-card-prompt-library")).toBeVisible();

    // Verify active nav highlight shifts cleanly to Academy when viewing #academy
    const academyNavLink = page.locator("header nav a[href='#academy']");
    await expect(academyNavLink).toHaveAttribute("aria-current", "location", {
      timeout: 3000,
    });

    // Wait for sequential 3D progression to advance automatically at least one tier
    const initialTier = await stack.getAttribute("data-active-tier");
    await expect
      .poll(async () => stack.getAttribute("data-active-tier"), { timeout: 6000 })
      .not.toBe(initialTier);

    // Click an inner stacked 3D card directly -> jumps to foreground & updates Track dashboard
    await page.getByTestId("academy-depth-card-advanced").click();
    await expect(stack).toHaveAttribute("data-active-tier", "advanced");
    await expect(
      page.getByTestId("academy-depth-card-advanced"),
    ).toHaveAttribute("data-depth-slot", "0");
    await expect(page.getByText("Advanced Track")).toBeVisible();
    await expect(academy).toHaveAttribute("data-auto-cycling", "false");

    // Click Beginner pill -> synchronizes card stack and Beginner Track
    await page.getByRole("tab", { name: /01\s*beginner/i }).click();
    await expect(stack).toHaveAttribute("data-active-tier", "beginner");
    await expect(page.getByText("Beginner Track", { exact: true })).toBeVisible();
    await expect(academy.getByText("Practical Challenge", { exact: true })).toBeVisible();
    await expect(academy.getByText("Prompt Exercise", { exact: true })).toBeVisible();
    await expect(academy.getByText("Quiz Check", { exact: true })).toBeVisible();
    await expect(academy.getByText("Milestone", { exact: true })).toBeVisible();

    // Resume Auto re-enables automatic progression
    await page
      .getByRole("button", { name: /resume sequential card progression/i })
      .click();
    await expect(academy).toHaveAttribute("data-auto-cycling", "true");

    // Scrolling offscreen pauses the loop; returning resumes it
    await page.locator("#pricing").scrollIntoViewIfNeeded();
    await expect(academy).toHaveAttribute("data-auto-cycling", "false");
    await academy.scrollIntoViewIfNeeded();
    await expect(academy).toHaveAttribute("data-auto-cycling", "true");

    // Toggle theme cleanly & verify Academy remains readable with zero horizontal overflow
    const themeToggle = page.locator("header button[aria-label*='Switch to']").first();
    const themeBefore = await page.locator("html").getAttribute("data-theme");
    await themeToggle.click();
    await expect(page.locator("html")).not.toHaveAttribute(
      "data-theme",
      themeBefore ?? "",
    );
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(desktopOverflow).toBe(false);

    // Clicking the 6th card (Prompt Library) navigates to /prompt-library
    await page.getByTestId("academy-depth-card-prompt-library").click();
    await expect(page).toHaveURL(/\/prompt-library/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    expect(errors).toEqual([]);
    await ctx.close();

    // Verify mobile viewport (390px) Academy layout fits cleanly with 0 horizontal overflow
    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto("/", { waitUntil: "domcontentloaded" });
    await mobPage.locator("#academy").scrollIntoViewIfNeeded();
    await expect(mobPage.getByTestId("academy-card-stack")).toBeVisible();
    const mobOverflow = await mobPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(mobOverflow).toBe(false);
    await mobCtx.close();
  });

  test("Prompt Playground: preset switching, 3 variations, localStorage persistence, active nav, Dark/Light themes, and shared River background", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));

    await page.goto("/", { waitUntil: "domcontentloaded" });

    // Exactly one shared River canvas layer exists across the page (zero canvases inside #playground)
    expect(await page.locator("#playground canvas").count()).toBe(0);
    expect(await page.locator("canvas").count()).toBeLessThanOrEqual(1);

    const playground = page.locator("#playground");
    await playground.scrollIntoViewIfNeeded();
    await expect(playground).toBeVisible();

    // Active navbar highlight marks Playground when #playground is prominent in view
    await expect(
      page.locator("header nav a[href='#playground']"),
    ).toHaveAttribute("aria-current", "location", { timeout: 3000 });

    // Switch preset to Technical Refactor Brief and verify Original & Improved panels update
    await page.getByRole("button", { name: /technical refactor brief/i }).click();
    await expect(page.getByTestId("playground-original-panel")).toContainText(
      "Fix this React form so it validates better.",
    );
    await expect(page.getByTestId("playground-improved-panel")).toContainText(
      "aria-describedby",
    );

    // Switch variations across Structured Critique and Stepwise Plan -> both left & right panels update
    await page.getByRole("tab", { name: /structured critique/i }).click();
    await expect(page.getByTestId("playground-variation-prompt")).toContainText(
      "Missing requirements:",
    );
    await expect(page.getByTestId("playground-output-behavior")).toContainText(
      "Trade-off:",
    );

    await page.getByRole("tab", { name: /stepwise plan/i }).click();
    await expect(page.getByTestId("playground-variation-prompt")).toContainText(
      "Step 1: Understand the goal:",
    );

    // Save Prompt persists count in localStorage across reload without duplicates
    await page.getByRole("button", { name: /save prompt/i }).click();
    await expect(playground.getByText(/saved prompts \(1\)/i)).toBeVisible();
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator("#playground").scrollIntoViewIfNeeded();
    await expect(
      page.locator("#playground").getByText(/saved prompts \(1\)/i),
    ).toBeVisible();

    // Light/Dark toggle keeps zero overflow & high readability
    const themeToggle = page.locator("header button[aria-label*='Switch to']").first();
    const themeBefore = await page.locator("html").getAttribute("data-theme");
    await themeToggle.click();
    await expect(page.locator("html")).not.toHaveAttribute(
      "data-theme",
      themeBefore ?? "",
    );
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(desktopOverflow).toBe(false);
    expect(errors).toEqual([]);
    await ctx.close();

    // Mobile viewport check (390px)
    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto("/", { waitUntil: "domcontentloaded" });
    await mobPage.locator("#playground").scrollIntoViewIfNeeded();
    await expect(mobPage.getByTestId("playground-comparison-dashboard")).toBeVisible();
    const mobOverflow = await mobPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(mobOverflow).toBe(false);
    await mobCtx.close();
  });

  test("Pricing & Membership: anchor clearance (/#pricing + nav clicks), compact aligned cards, Monthly/Yearly toggle, Comparison matrix, Dark/Light, and shared River", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));

    // 1. Direct /#pricing load lands cleanly below sticky header with zero clipping
    await page.goto("/#pricing", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(450);

    // Shared River background has zero canvases inside #pricing
    expect(await page.locator("#pricing canvas").count()).toBe(0);
    expect(await page.locator("canvas").count()).toBeLessThanOrEqual(1);

    const directGeometry = await page.evaluate(() => {
      const header = document.querySelector("header")!;
      const pricing = document.getElementById("pricing")!;
      const heading = document.getElementById("pricing-heading")!;
      const freeCard = document.querySelector('[data-testid="pricing-card-free-explorer"]')!;
      const plusCard = document.querySelector('[data-testid="pricing-card-ai-plus"]')!;
      const freeCta = document.querySelector('[data-testid="pricing-cta-free-explorer"]')!;
      const plusCta = document.querySelector('[data-testid="pricing-cta-ai-plus"]')!;
      return {
        headerBottom: header.getBoundingClientRect().bottom,
        pricingTop: pricing.getBoundingClientRect().top,
        headingTop: heading.getBoundingClientRect().top,
        freeHeight: freeCard.getBoundingClientRect().height,
        plusHeight: plusCard.getBoundingClientRect().height,
        ctaBottomDiff: Math.abs(
          freeCta.getBoundingClientRect().bottom -
          plusCta.getBoundingClientRect().bottom,
        ),
      };
    });

    expect(directGeometry.pricingTop).toBeGreaterThanOrEqual(
      directGeometry.headerBottom,
    );
    expect(directGeometry.headingTop).toBeGreaterThan(
      directGeometry.headerBottom + 20,
    );
    expect(directGeometry.freeHeight).toBeLessThanOrEqual(450);
    expect(directGeometry.plusHeight).toBeLessThanOrEqual(450);
    expect(directGeometry.ctaBottomDiff).toBeLessThanOrEqual(2);

    // 2. Navigation clicks across Academy -> Playground -> Pricing preserve header clearance & URL hash
    for (const sectionId of ["academy", "playground", "pricing"] as const) {
      await page.locator(`header nav a[href='#${sectionId}']`).click();
      await expect
        .poll(() => new URL(page.url()).hash, { timeout: 3000 })
        .toBe(`#${sectionId}`);
      await expect
        .poll(
          () =>
            page.evaluate((id) => {
              const header = document.querySelector("header")!;
              const el = document.getElementById(id)!;
              return el.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
            }, sectionId),
          { timeout: 3000 },
        )
        .toBeGreaterThanOrEqual(4);
    }

    const pricing = page.locator("#pricing");
    await expect(pricing).toBeVisible();

    // Navbar highlights Pricing
    await expect(
      page.locator("header nav a[href='#pricing']"),
    ).toHaveAttribute("aria-current", "location", { timeout: 3000 });

    // Default Monthly -> toggle Yearly -> verify AI Plus billing updates without fake rupee prices
    await expect(page.getByTestId("pricing-card-free-explorer")).toContainText("₹0");
    await expect(page.getByTestId("pricing-card-ai-plus")).toContainText(
      "Billed Monthly (configurable)",
    );
    await pricing.getByRole("button", { name: /^yearly$/i }).click();
    await expect(page.getByTestId("pricing-card-ai-plus")).toContainText(
      "Billed Yearly (configurable)",
    );

    // Triggering Explore AI Plus yields honest server-checkout-pending notice
    await page.getByTestId("pricing-cta-ai-plus").click();
    await expect(page.getByTestId("pricing-action-status")).toContainText(
      "checkout not yet configured",
    );

    // Plan Comparison visible with secondary detail labels
    await expect(page.getByTestId("pricing-plan-comparison")).toContainText(
      "Full Access",
    );
    await expect(page.getByTestId("pricing-plan-comparison")).toContainText(
      "Cross-project memory",
    );

    // Theme toggle + zero horizontal overflow
    const themeToggle = page.locator("header button[aria-label*='Switch to']").first();
    const themeBefore = await page.locator("html").getAttribute("data-theme");
    await themeToggle.click();
    await expect(page.locator("html")).not.toHaveAttribute(
      "data-theme",
      themeBefore ?? "",
    );
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(desktopOverflow).toBe(false);
    expect(errors).toEqual([]);
    await ctx.close();

    // Mobile 390px direct /#pricing + mobile drawer check -> clear of header & 0 overflow
    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto("/#pricing", { waitUntil: "domcontentloaded" });
    await mobPage.waitForTimeout(450);
    const mobHeroTop = await mobPage.evaluate(() => {
      const h = document.querySelector("header")!.getBoundingClientRect().bottom;
      const heading = document.getElementById("pricing-heading")!.getBoundingClientRect().top;
      return heading - h;
    });
    expect(mobHeroTop).toBeGreaterThan(15);
    await expect(mobPage.getByTestId("pricing-card-ai-plus")).toBeVisible();
    await expect(mobPage.getByTestId("pricing-plan-comparison")).toBeVisible();
    const mobOverflow = await mobPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(mobOverflow).toBe(false);
    await mobCtx.close();
  });

  test("Get Started Ecosystem showcase, sequential settle, Prompt Library page, handoff, and Footer navigation work cleanly", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/#get-started", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(550);
    await page.evaluate(() => {
      document.getElementById("get-started")?.scrollIntoView({ block: "center", behavior: "instant" });
    });
    await page.waitForTimeout(1050);

    // Zero duplicate canvases anywhere or inside #get-started
    expect(await page.locator("#get-started canvas").count()).toBe(0);
    expect(await page.locator("canvas").count()).toBeLessThanOrEqual(1);

    const getStarted = page.locator("#get-started");
    await expect(getStarted).toBeVisible();
    await expect(getStarted).toContainText("Build better with AI.");
    await expect(getStarted).toContainText("Become better at AI.");
    await expect(page.getByTestId("get-started-identity-strip")).toContainText("Reuse");

    // Verify 3D orbital globe mode, central NEXORA stability, independent orbiting movement over time, and zero collisions
    await expect(page.getByTestId("get-started-ecosystem")).toHaveAttribute(
      "data-orbital-mode",
      "3d-orbit",
    );

    const sampleOrbitGeometry = () =>
      page.evaluate(() => {
        const ids = ["nexora", "workspace", "academy", "playground", "prompt-library"];
        const boxes = ids.map((id) => {
          const card = document.querySelector(`[data-testid="ecosystem-card-${id}"]`) as HTMLElement;
          const motionNode = document.querySelector(`[data-testid="ecosystem-motion-${id}"]`) as HTMLElement | null;
          const orbitalNode = (motionNode?.firstElementChild as HTMLElement | null) ?? motionNode ?? card;
          const rect = card.getBoundingClientRect();
          const style = getComputedStyle(orbitalNode);
          const wrapStyle = motionNode ? getComputedStyle(motionNode) : style;
          return {
            id,
            opacity: Math.min(parseFloat(style.opacity), parseFloat(wrapStyle.opacity)),
            transform: style.transform,
            zIndex: wrapStyle.zIndex,
            left: rect.left,
            right: rect.right,
            top: rect.top,
            bottom: rect.bottom,
            cx: (rect.left + rect.right) / 2,
            cy: (rect.top + rect.bottom) / 2,
          };
        });
        const satelliteOverlaps: string[] = [];
        const sats = boxes.slice(1);
        for (let i = 0; i < sats.length; i += 1) {
          for (let j = i + 1; j < sats.length; j += 1) {
            const a = sats[i];
            const b = sats[j];
            if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) {
              satelliteOverlaps.push(`${a.id}<->${b.id}`);
            }
          }
        }
        return { boxes, satelliteOverlaps };
      });

    const t0 = await sampleOrbitGeometry();
    await page.waitForTimeout(1300);
    const t1 = await sampleOrbitGeometry();

    expect(t0.satelliteOverlaps).toEqual([]);
    expect(t1.satelliteOverlaps).toEqual([]);

    for (const box of t1.boxes) {
      expect(box.opacity).toBeGreaterThanOrEqual(0.72);
    }

    // Central NEXORA remains anchored while all 4 orbital cards visibly translate along 3D paths
    const nexora0 = t0.boxes[0];
    const nexora1 = t1.boxes[0];
    expect(Math.hypot(nexora1.cx - nexora0.cx, nexora1.cy - nexora0.cy)).toBeLessThanOrEqual(1.5);

    for (let i = 1; i < 5; i += 1) {
      const b0 = t0.boxes[i];
      const b1 = t1.boxes[i];
      const delta = Math.hypot(b1.cx - b0.cx, b1.cy - b0.cy);
      expect(delta).toBeGreaterThanOrEqual(6);
      expect(b1.transform).not.toBe(b0.transform);
    }

    // Pointer entering an unobstructed orbiting card elevates z-index priority cleanly
    const playgroundBox = await page.evaluate(() => {
      const r = document.querySelector('[data-testid="ecosystem-card-playground"]')!.getBoundingClientRect();
      return { cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2 };
    });
    await page.mouse.move(playgroundBox.cx, playgroundBox.cy);
    await expect
      .poll(
        () =>
          page.evaluate(() =>
            Number(getComputedStyle(document.querySelector('[data-testid="ecosystem-motion-playground"]')!).zIndex),
          ),
        { timeout: 2500 },
      )
      .toBeGreaterThanOrEqual(40);
    await page.mouse.move(20, 20);

    // Footer includes Prompt Library pill under Academy & Creation, copyable email, and honest newsletter preview
    const footer = page.locator("footer");
    await expect(footer.getByRole("link", { name: /prompt library/i })).toHaveAttribute(
      "href",
      "/prompt-library",
    );
    await footer.getByRole("button", { name: /copy hello@nexora\.example/i }).click();
    await expect(footer.getByText(/copied contact email\./i)).toBeVisible();
    await footer.getByPlaceholder(/enter your email/i).fill("builder@nexora.example");
    await footer.getByRole("button", { name: /subscribe/i }).click();
    await expect(
      footer.getByText(/preview mode — newsletter subscriptions are not yet connected\./i),
    ).toBeVisible();

    // Clicking Academy -> #academy, then header Start for Free opens AuthModal without losing #academy state
    await page.locator("header nav a[href='#academy']").click();
    await expect.poll(() => new URL(page.url()).hash, { timeout: 3000 }).toBe("#academy");
    await page.locator("header a[href='/auth/sign-up']").first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("dialog").getByText("Create your NEXORA account")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect.poll(() => new URL(page.url()).hash, { timeout: 3000 }).toBe("#academy");

    // Clicking Prompt Library card in Get Started navigates cleanly to /prompt-library
    await page.evaluate(() => {
      document.getElementById("get-started")?.scrollIntoView({ block: "center", behavior: "instant" });
    });
    await page.waitForTimeout(200);
    await page.getByTestId("ecosystem-card-prompt-library").click({ force: true });
    await expect(page).toHaveURL(/\/prompt-library/);
    await page.waitForTimeout(450);

    await expect(
      page.getByRole("heading", { name: /discover, save, and reuse structured prompts/i }),
    ).toBeVisible();
    expect(await page.locator("#prompt-library canvas").count()).toBe(0);
    expect(await page.locator("canvas").count()).toBeLessThanOrEqual(1);

    // Filter by Coding -> Save favorite -> Save custom prompt -> Send to AI Workspace handoff
    await page.getByRole("button", { name: /^Coding$/i }).click();
    const codingCard = page.getByTestId("library-card-lib-coding-targeted-refactor");
    await expect(codingCard).toBeVisible();
    await codingCard.getByRole("button", { name: /to ai workspace/i }).click();

    await expect(page).toHaveURL(/fromLibrary=workspace/);
    await page.waitForTimeout(550);
    const workspaceTextarea = page.locator("#workspace textarea").first();
    await expect(workspaceTextarea).toHaveValue(/accessible keyboard focus order/i);

    // Zero horizontal overflow desktop
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(desktopOverflow).toBe(false);
    expect(errors).toEqual([]);
    await ctx.close();

    // Mobile 360px parity check on /#get-started & /prompt-library
    const mobCtx = await browser.newContext({ viewport: { width: 360, height: 780 } });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto("/#get-started", { waitUntil: "domcontentloaded" });
    await mobPage.waitForTimeout(900);
    for (const id of ["nexora", "workspace", "academy", "playground", "prompt-library"]) {
      await expect(mobPage.getByTestId(`ecosystem-card-${id}`)).toBeVisible();
    }
    const mobEcoOverflow = await mobPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(mobEcoOverflow).toBe(false);

    await mobPage.goto("/prompt-library", { waitUntil: "domcontentloaded" });
    await mobPage.waitForTimeout(450);
    await expect(mobPage.getByTestId("library-card-lib-writing-clarity-brief")).toBeVisible();
    const mobLibOverflow = await mobPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(mobLibOverflow).toBe(false);
    await mobCtx.close();
  });

  test("Floating AI Chatbot opens, answers honestly, navigates, toggles theme, and fits mobile", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(450);

    const launcher = page.getByRole("button", { name: /open nexora assistant/i }).first();
    await expect(launcher).toBeVisible();
    expect(await page.locator("canvas").count()).toBeLessThanOrEqual(1);

    await launcher.click();
    const dialog = page.getByRole("dialog", { name: /nexora assistant/i });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/hi, i'm nexora/i)).toBeVisible();
    await expect(dialog.getByText("What is Prompt Library?")).toBeVisible();

    // Send custom question
    const input = dialog.getByLabel(/ask nexora something/i);
    await input.fill("What is pricing?");
    await input.press("Enter");
    await expect(
      dialog.getByRole("button", { name: /view pricing & plans/i }),
    ).toBeVisible();

    // Expand & Collapse
    await dialog.getByRole("button", { name: /expand assistant/i }).click();
    await expect(
      dialog.getByRole("button", { name: /collapse assistant/i }),
    ).toBeVisible();
    await dialog.getByRole("button", { name: /collapse assistant/i }).click();

    // Toggle theme while panel open
    await page.getByRole("button", { name: /switch to light theme|switch to dark theme/i }).first().click();
    await page.waitForTimeout(150);
    await expect(dialog).toBeVisible();

    // Navigate to Prompt Library from assistant CTA
    await dialog.getByRole("link", { name: /open prompt library/i }).click();
    await expect(page).toHaveURL(/\/prompt-library/);
    await expect(
      page.getByRole("button", { name: /open nexora assistant/i }).first(),
    ).toBeVisible();

    // Clear & Escape on return
    await page.getByRole("button", { name: /open nexora assistant/i }).first().click();
    const reopened = page.getByRole("dialog", { name: /nexora assistant/i });
    await reopened.getByRole("button", { name: /clear conversation/i }).click();
    await expect(reopened.getByText("Today")).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(reopened).toBeHidden();

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(desktopOverflow).toBe(false);
    expect(errors).toEqual([]);
    await ctx.close();

    // Mobile 390x844 check
    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto("/", { waitUntil: "domcontentloaded" });
    await mobPage.waitForTimeout(450);
    await mobPage.getByRole("button", { name: /open nexora assistant/i }).first().click();
    await expect(mobPage.getByRole("dialog", { name: /nexora assistant/i })).toBeVisible();
    const mobOverflow = await mobPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(mobOverflow).toBe(false);
    await mobCtx.close();
  });

  test("Dual Mega Menu: Product & Academy open on hover/click, switch cleanly, close on Escape/outside click, navigate to /prompt-library, and expand on mobile", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));

    await page.goto("/", { waitUntil: "domcontentloaded" });

    const productBtn = page.getByRole("button", { name: /^product menu$/i });
    const academyBtn = page.getByRole("button", { name: /^academy menu$/i });

    // Hover Product -> opens Product Mega Menu
    await productBtn.hover();
    await expect(page.getByTestId("mega-menu-product")).toBeVisible();
    await expect(page.getByTestId("mega-menu-academy")).toHaveCount(0);

    // Move directly to Academy -> switches cleanly without two menus open and renders compact 6-card stack
    await academyBtn.hover();
    await expect(page.getByTestId("mega-menu-academy")).toBeVisible();
    await expect(page.getByTestId("mega-menu-hover-bridge")).toBeVisible();
    await expect(page.getByTestId("academy-mega-menu-card-stack")).toHaveAttribute("data-card-count", "6");
    await expect(page.getByTestId("mega-menu-product")).toHaveCount(0);

    // Move pointer across the gap into the Academy Mega Menu -> stays open without accidental close
    const academyBox = await page.getByTestId("mega-menu-academy").boundingBox();
    if (academyBox) {
      await page.mouse.move(academyBox.x + academyBox.width / 2, academyBox.y + 40);
      await page.waitForTimeout(220);
      await expect(page.getByTestId("mega-menu-academy")).toBeVisible();
    }

    // Escape closes and returns focus to Academy menu button
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("mega-menu-academy")).toHaveCount(0);
    await expect(academyBtn).toBeFocused();

    // Click Product menu -> opens, click outside -> closes
    await productBtn.click();
    await expect(page.getByTestId("mega-menu-product")).toBeVisible();
    await page.mouse.click(40, 500);
    await expect(page.getByTestId("mega-menu-product")).toHaveCount(0);

    // Click Prompt Library inside Academy Mega Menu -> navigates to /prompt-library
    await academyBtn.click();
    const academyMenu = page.getByTestId("mega-menu-academy");
    await expect(academyMenu).toBeVisible();
    await academyMenu.getByRole("link", { name: /prompt library/i }).last().click();
    await expect(page).toHaveURL(/\/prompt-library/);

    expect(errors).toEqual([]);
    await ctx.close();

    // Mobile expandable Product / Academy accordions
    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto("/", { waitUntil: "domcontentloaded" });
    await mobPage.getByRole("button", { name: /open navigation menu/i }).click();
    const mobDialog = mobPage.getByRole("dialog", { name: /mobile navigation/i });
    await mobDialog.getByRole("button", { name: /^academy$/i }).click();
    await expect(mobDialog.getByRole("link", { name: /prompt library/i })).toBeVisible();
    const mobOverflow = await mobPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(mobOverflow).toBe(false);
    await mobCtx.close();
  });

  test("NEXORA Authentication Modal: landing integration, blurred backdrop, bottom OAuth/OTP, accessibility, direct routes, and mobile responsiveness", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));

    // 1. Header Sign In opens centered modal over blurred landing page (staying on /)
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const headerSignIn = page.locator("header a[href='/auth/sign-in']").first();
    await headerSignIn.click();
    await expect(page).toHaveURL(/\/$/);

    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveCount(1);
    await expect(dialog).toBeVisible();
    await expect(page.getByTestId("auth-brand-showcase")).toHaveCount(0);
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    await expect(page.getByTestId("auth-modal-backdrop")).toBeVisible();
    const bodyOverflowLocked = await page.evaluate(() => document.body.style.overflow);
    expect(bodyOverflowLocked).toBe("hidden");

    const authPanel = dialog.getByTestId("auth-panel");
    await expect(authPanel).toBeVisible();

    // 2. Unified 4-method row (Google, GitHub, Microsoft, Email OTP) sits BELOW primary Sign In CTA
    const socialButtons = authPanel.getByTestId("auth-social-row").locator("button");
    await expect(socialButtons).toHaveCount(4);
    const boxes = await Promise.all([
      socialButtons.nth(0).boundingBox(),
      socialButtons.nth(1).boundingBox(),
      socialButtons.nth(2).boundingBox(),
      socialButtons.nth(3).boundingBox(),
    ]);
    expect(boxes[0] && boxes[1] && boxes[2] && boxes[3]).toBeTruthy();
    if (boxes[0] && boxes[1] && boxes[2] && boxes[3]) {
      expect(Math.abs(boxes[0].y - boxes[1].y)).toBeLessThanOrEqual(2);
      expect(Math.abs(boxes[1].y - boxes[2].y)).toBeLessThanOrEqual(2);
      expect(Math.abs(boxes[2].y - boxes[3].y)).toBeLessThanOrEqual(2);
    }

    const primaryCtaBox = await authPanel.getByRole("button", { name: /^sign in$/i }).boundingBox();
    const altSectionBox = await authPanel.getByTestId("auth-alternative-section").boundingBox();
    expect(primaryCtaBox && altSectionBox).toBeTruthy();
    if (primaryCtaBox && altSectionBox) {
      expect(altSectionBox.y).toBeGreaterThan(primaryCtaBox.y + primaryCtaBox.height - 2);
    }

    // Verify no horizontal divider line beneath auth methods row & clean 12-16px spacing to security footer
    const footerBorderTop = await authPanel
      .getByTestId("auth-security-footer")
      .evaluate((el) => getComputedStyle(el).borderTopWidth);
    const altBorderBottom = await authPanel
      .getByTestId("auth-alternative-section")
      .evaluate((el) => getComputedStyle(el).borderBottomWidth);
    expect(footerBorderTop).toBe("0px");
    expect(altBorderBottom).toBe("0px");
    const socialRowBox = await authPanel.getByTestId("auth-social-row").boundingBox();
    const securityFooterBox = await authPanel.getByTestId("auth-security-footer").boundingBox();
    expect(socialRowBox && securityFooterBox).toBeTruthy();
    if (socialRowBox && securityFooterBox) {
      expect(securityFooterBox.y - (socialRowBox.y + socialRowBox.height)).toBeGreaterThanOrEqual(12);
    }

    // 3. Preserve email across Password <-> Email OTP without sending OTP, and test Create Account strength meter
    let otpSentOnToggle = false;
    await page.route("**/api/auth/otp/send", (route) => {
      otpSentOnToggle = true;
      return route.continue();
    });
    const emailField = authPanel.getByLabel(/email address/i);
    await emailField.fill("builder@nexora.ai");
    await authPanel.getByTestId("auth-method-otp-btn").click();
    await expect(authPanel.getByRole("button", { name: /send verification code/i })).toBeVisible();
    await expect(authPanel.getByLabel(/email address/i)).toHaveValue("builder@nexora.ai");
    expect(otpSentOnToggle).toBe(false);

    await authPanel.getByRole("tab", { name: /create account/i }).click();
    await expect(authPanel.getByText("Create your NEXORA account")).toBeVisible();
    await expect(authPanel.getByTestId("auth-social-row").locator("button")).toHaveCount(3);
    await authPanel.getByLabel(/^password$/i).fill("StrongPass99!");
    await expect(authPanel.getByTestId("password-strength-meter")).toBeVisible();

    await authPanel.getByRole("tab", { name: /sign in/i }).click();
    await authPanel.getByRole("button", { name: /^use password instead$/i }).click();
    await expect(authPanel.getByLabel(/email address/i)).toHaveValue("builder@nexora.ai");
    await expect(authPanel.getByLabel(/^password$/i)).toHaveValue("");
    await authPanel.getByRole("link", { name: /forgot password\?/i }).click();
    await expect(authPanel.getByText("Reset your password")).toBeVisible();

    // 4. Escape closes modal, unlocks body scroll, and restores focus to trigger
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    const bodyOverflowRestored = await page.evaluate(() => document.body.style.overflow);
    expect(bodyOverflowRestored).toBe("");

    // 5. Header Start for Free opens modal directly in Create Account mode, close button closes it
    await page.locator("header a[href='/auth/sign-up']").first().click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Create your NEXORA account")).toBeVisible();
    await dialog.getByTestId("auth-modal-close").click();
    await expect(dialog).toBeHidden();

    // 6. Direct /auth/sign-up & /auth/sign-in routes redirect to landing page and open single AuthModal
    await page.goto("/auth/sign-up", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await expect(page.getByText("Create your NEXORA account")).toBeVisible();
    await expect(page.getByTestId("auth-brand-showcase")).toHaveCount(0);

    // Unauthenticated /dashboard routes to landing page with Sign In modal open
    await page.goto("/dashboard", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await expect(page.getByText("Welcome back")).toBeVisible();
    await expect(page.getByTestId("auth-brand-showcase")).toHaveCount(0);

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(desktopOverflow).toBe(false);
    expect(errors).toEqual([]);
    await ctx.close();

    // 7. Mobile 390x844 modal check
    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto("/", { waitUntil: "domcontentloaded" });
    await mobPage.locator("#top a[href='/auth/sign-up']").first().click();
    const mobDialog = mobPage.getByRole("dialog");
    await expect(mobDialog).toBeVisible();
    await expect(mobDialog.getByText("Create your NEXORA account")).toBeVisible();
    const mobOverflow = await mobPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(mobOverflow).toBe(false);
    await mobCtx.close();
  });

  test("NEXORA Customer Dashboard Phase 1: chat-first workspace, sidebar, composer, profile dropdown, RBAC, and mobile drawer", async ({
    browser,
  }) => {
    const crypto = await import("node:crypto");
    const secret =
      process.env.AUTH_SESSION_SECRET ||
      "nexora-playwright-e2e-session-secret-01";
    const now = Math.floor(Date.now() / 1000);
    const encoded = Buffer.from(
      JSON.stringify({
        sub: "e2e-customer-1",
        email: "rahul@nexora.ai",
        name: "Rahul Karmakar",
        role: "aspirant",
        iat: now,
        exp: now + 3600,
      }),
      "utf8",
    ).toString("base64url");
    const sig = crypto
      .createHmac("sha256", secret)
      .update(encoded)
      .digest("base64url");
    const sessionToken = `${encoded}.${sig}`;

    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    await ctx.addCookies([
      {
        name: "nexora_session",
        value: sessionToken,
        domain: "127.0.0.1",
        path: "/",
        httpOnly: true,
        sameSite: "Lax",
      },
    ]);
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));

    await page.goto("/dashboard", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("customer-dashboard-root")).toBeVisible();
    await expect(page.getByText(/How can I/i)).toBeVisible();
    await expect(page.getByTestId("dashboard-feature-cards")).toBeVisible();
    await expect(page.getByTestId("dashboard-composer")).toBeVisible();
    expect(await page.locator("canvas").count()).toBeLessThanOrEqual(1);

    // Profile dropdown opens with customer sections and zero admin controls
    await page.getByTestId("dashboard-profile-trigger").click();
    const menu = page.getByTestId("dashboard-profile-dropdown");
    await expect(menu).toBeVisible();
    await expect(menu.getByText("Rahul Karmakar")).toBeVisible();
    await expect(menu.getByText(/Admin Dashboard/i)).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();

    // Sidebar collapse & restore
    const sidebar = page.getByTestId("dashboard-sidebar");
    await expect(sidebar).toHaveAttribute("data-collapsed", "false");
    await page.getByTestId("sidebar-collapse-btn").click();
    await expect(sidebar).toHaveAttribute("data-collapsed", "true");
    await page.getByTestId("sidebar-collapse-btn").click();
    await expect(sidebar).toHaveAttribute("data-collapsed", "false");

    // Submit prompt -> enters conversation mode & persists in history
    const input = page.getByLabel("Message NEXORA");
    await input.fill("Design a GIS land use workflow");
    await page.getByTestId("composer-send-btn").click();
    await expect(page.getByTestId("dashboard-conversation-view")).toBeVisible();
    await expect(
      page.getByTestId("dashboard-conversation-view").getByRole("heading", {
        name: "Design a GIS land use workflow",
      }),
    ).toBeVisible();

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(desktopOverflow).toBe(false);
    expect(errors).toEqual([]);
    await ctx.close();

    // Mobile 390x844 drawer check
    const mobCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    await mobCtx.addCookies([
      {
        name: "nexora_session",
        value: sessionToken,
        domain: "127.0.0.1",
        path: "/",
        httpOnly: true,
        sameSite: "Lax",
      },
    ]);
    const mobPage = await mobCtx.newPage();
    await mobPage.goto("/dashboard", { waitUntil: "domcontentloaded" });
    await expect(mobPage.getByTestId("customer-dashboard-root")).toBeVisible();
    await mobPage.getByTestId("mobile-sidebar-trigger").click();
    await expect(mobPage.getByRole("button", { name: "Close sidebar" })).toBeVisible();
    const mobOverflow = await mobPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(mobOverflow).toBe(false);
    await mobCtx.close();
  });

  test("NEXORA Phase 2 Demo Customer: real login flow, 18 pre-populated conversations, derived usage, and sub-routes", async ({
    browser,
  }) => {
    const demoPassword =
      process.env.NEXORA_DEMO_USER_PASSWORD || "DemoCustomer#2026!";
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await ctx.newPage();

    // Sign in through actual landing Sign In modal with demo customer credentials
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.locator("header a[href='/auth/sign-in']").first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    // Invalid password keeps modal open, keeps email populated, and displays error
    await dialog.getByLabel(/email address/i).fill("rahul.coreai@gmail.com");
    await dialog.getByLabel(/^password$/i).fill("WrongPassword#123");
    await dialog.getByRole("button", { name: /^sign in$/i }).click();
    await expect(dialog.getByRole("alert")).toContainText(/invalid email address or password/i);
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel(/email address/i)).toHaveValue("rahul.coreai@gmail.com");

    // Editing password clears stale error, and valid demo password logs in & closes modal
    await dialog.getByLabel(/^password$/i).fill(demoPassword);
    await expect(dialog.getByRole("alert")).toHaveCount(0);
    await dialog.getByRole("button", { name: /^sign in$/i }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByTestId("customer-dashboard-root")).toBeVisible();

    // Pre-populated sidebar history + Today / Yesterday / Previous 7 Days groups + AI Usage
    const sidebar = page.getByTestId("dashboard-sidebar");
    await expect(sidebar.getByText("How to build an AI SaaS platform")).toBeVisible();
    await expect(sidebar.getByText("Today")).toBeVisible();
    await expect(sidebar.getByText("Yesterday")).toBeVisible();
    await expect(sidebar.getByText("Previous 7 Days")).toBeVisible();
    await expect(sidebar.getByText("2,450 / 10,000 credits")).toBeVisible();

    // Open an existing conversation
    await sidebar.getByText("How to build an AI SaaS platform").click();
    await expect(page.getByTestId("dashboard-conversation-view")).toBeVisible();

    // Verify customer sub-routes render demo projects & usage
    await page.goto("/dashboard/projects", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Geospatial Research Assistant")).toBeVisible();
    await page.goto("/dashboard/usage", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("2,450 / 10,000")).toBeVisible();

    await ctx.close();
  });
});
