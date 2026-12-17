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

    const riverCanvas = page.getByTestId("river-of-intelligence-canvas");
    await expect(riverCanvas).toBeVisible();
    await expect(riverCanvas).toHaveAttribute("aria-hidden", "true");
    await expect(riverCanvas).toHaveAttribute("data-river-mode", "animated");
    await expect(riverCanvas).toHaveAttribute("data-motion-state", "READING_IDLE");
    await expect(riverCanvas).toHaveCSS("pointer-events", "none");

    // Wait for active River/WebGL controller mount before testing live scroll motion telemetry
    await expect
      .poll(() => riverCanvas.getAttribute("data-river-engine"), { timeout: 6000 })
      .toMatch(/r3f-webgl|canvas-2d/);

    // Verify attention-aware scroll transition & pointer wake do not hijack native scroll
    await page.evaluate(() => window.scrollBy({ top: 380, behavior: "instant" }));
    await expect
      .poll(() => riverCanvas.getAttribute("data-motion-state"), { timeout: 1500 })
      .toMatch(/ACTIVE_SCROLL|SECTION_TRANSITION/);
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

    await expect
      .poll(
        () =>
          page
            .getByTestId("river-of-intelligence-canvas")
            .getAttribute("data-river-engine"),
        { timeout: 6000 },
      )
      .toMatch(/r3f-webgl|canvas-2d/);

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

    await expect
      .poll(
        () =>
          page
            .getByTestId("river-of-intelligence-canvas")
            .getAttribute("data-river-engine"),
        { timeout: 6000 },
      )
      .toMatch(/r3f-webgl|canvas-2d/);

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

    const riverCanvas = page.getByTestId("river-of-intelligence-canvas");
    await expect(riverCanvas).toBeVisible();
    await expect(riverCanvas).toHaveAttribute("data-river-mode", "reduced-static");
    await expect(riverCanvas).toHaveAttribute("data-motion-state", "REDUCED_MOTION");

    await page
      .getByRole("button", { name: /switch to (dark|light) theme/i })
      .click();
    const method = await page.evaluate(
      () => document.documentElement.dataset.themeTransitionMethod,
    );
    expect(method).toBe("instant");

    await context.close();
  });

  test("upgrades production River to R3F WebGL cleanly, supports ?river=2d toggle, and falls back when WebGL is unavailable", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    const errors: string[] = [];
    const warnings: string[] = [];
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

    await page.goto("/");
    const riverHost = page.getByTestId("river-of-intelligence-canvas");
    await expect(riverHost).toBeVisible();
    await expect
      .poll(() => riverHost.getAttribute("data-river-engine"), {
        timeout: 6000,
      })
      .toMatch(/r3f-webgl|canvas-2d/);

    const engine = await riverHost.getAttribute("data-river-engine");
    if (engine === "r3f-webgl") {
      await expect(riverHost.locator("canvas")).toHaveCount(1);
    }

    // Explicit ?river=2d baseline parity toggle
    await page.goto("/?river=2d");
    const river2d = page.getByTestId("river-of-intelligence-canvas");
    await expect(river2d).toBeVisible();
    await expect
      .poll(() => river2d.evaluate((el) => el.tagName.toLowerCase()), {
        timeout: 6000,
      })
      .toBe("canvas");

    // Simulate unavailable WebGL context and verify seamless Canvas 2D fallback
    const noWebglCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    await noWebglCtx.addInitScript(() => {
      const origGetContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type === "webgl2" || type === "webgl" || type === "experimental-webgl") {
          return null;
        }
        return origGetContext.apply(this, [type, ...(args as [])] as never);
      } as typeof HTMLCanvasElement.prototype.getContext;
    });
    const noWebglPage = await noWebglCtx.newPage();
    await noWebglPage.goto("/");
    await expect
      .poll(
        () =>
          noWebglPage
            .getByTestId("river-of-intelligence-canvas")
            .evaluate((el) => el.tagName.toLowerCase()),
        { timeout: 6000 },
      )
      .toBe("canvas");

    expect(errors).toEqual([]);
    expect(warnings).toEqual([]);
    await noWebglCtx.close();
    await context.close();
  });

  test("executes Phase 3.4 Globe-to-River lifecycle smoothly, handles reload/rapid scroll without duplicate canvases or scroll traps", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();

    await page.addInitScript(() => {
      (window as unknown as { __lcHistory: string[] }).__lcHistory = [];
      const obs = new MutationObserver(() => {
        const el = document.querySelector('[data-testid="river-of-intelligence-canvas"]');
        const lc = el?.getAttribute("data-river-lifecycle");
        const hist = (window as unknown as { __lcHistory: string[] }).__lcHistory;
        if (lc && hist[hist.length - 1] !== lc) {
          hist.push(lc);
        }
      });
      document.addEventListener("DOMContentLoaded", () => {
        obs.observe(document.body, {
          subtree: true,
          attributes: true,
          attributeFilter: ["data-river-lifecycle"],
        });
      });
    });

    await page.goto("/", { waitUntil: "domcontentloaded" });
    const riverHost = page.getByTestId("river-of-intelligence-canvas");
    await expect(riverHost).toBeVisible();

    await expect
      .poll(() => riverHost.getAttribute("data-river-lifecycle"), {
        timeout: 12000,
      })
      .toBe("RIVER_ACTIVE");

    const history = await page.evaluate(
      () => (window as unknown as { __lcHistory: string[] }).__lcHistory,
    );
    expect(history[history.length - 1]).toBe("RIVER_ACTIVE");
    expect(
      history.some((s) =>
        ["GLOBE_FORMING", "GLOBE_ACTIVE", "READY_TO_MORPH", "MORPHING_TO_RIVER"].includes(
          s,
        ),
      ),
    ).toBe(true);

    // Verify internal anchor navigation keeps RIVER_ACTIVE without replaying Globe
    await page.locator('header nav a[href="#pricing"]').click();
    await expect(page.locator("#pricing")).toBeInViewport();
    await expect(riverHost).toHaveAttribute("data-river-lifecycle", "RIVER_ACTIVE");
    await expect(riverHost.locator("canvas")).toHaveCount(1);

    // Verify page reload creates no duplicate renderers and rapid scroll accelerates cleanly without trap
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(riverHost).toBeVisible();
    await page.evaluate(() => window.scrollTo({ top: 960, behavior: "instant" }));
    await expect
      .poll(() => riverHost.getAttribute("data-river-lifecycle"), {
        timeout: 10000,
      })
      .toBe("RIVER_ACTIVE");
    const scrolledY = await page.evaluate(() => window.scrollY);
    expect(scrolledY).toBeGreaterThanOrEqual(900);
    await expect(riverHost.locator("canvas")).toHaveCount(1);

    await context.close();
  });

  test("renders immediate SSR static Globe preloader with zero blank interval and recovers on webglcontextlost", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();

    // Track continuous backdrop presence from DOMContentLoaded through RIVER_ACTIVE
    await page.addInitScript(() => {
      (window as unknown as { __blankSampleFound: boolean }).__blankSampleFound = false;
      const checkBackdrop = () => {
        const hero = document.querySelector("#hero-heading");
        if (!hero) return;
        const host = document.querySelector('[data-testid="river-of-intelligence-canvas"]');
        const bootstrap = document.querySelector("[data-river-bootstrap-overlay]");
        const svg = host?.querySelector("svg") || bootstrap?.querySelector("svg");
        const canvas = host?.querySelector("canvas");
        const hasVisible = Boolean(svg) || Boolean(canvas && canvas.width >= 300);
        if (!hasVisible) {
          (window as unknown as { __blankSampleFound: boolean }).__blankSampleFound = true;
        }
      };
      document.addEventListener("DOMContentLoaded", () => {
        checkBackdrop();
        const id = window.setInterval(checkBackdrop, 35);
        window.setTimeout(() => window.clearInterval(id), 3200);
      });
    });

    await page.goto("/", { waitUntil: "domcontentloaded" });
    const riverHost = page.getByTestId("river-of-intelligence-canvas");
    await expect(riverHost).toBeVisible();

    await expect
      .poll(() => riverHost.getAttribute("data-river-lifecycle"), {
        timeout: 12000,
      })
      .toBe("RIVER_ACTIVE");

    const sawBlank = await page.evaluate(
      () => (window as unknown as { __blankSampleFound: boolean }).__blankSampleFound,
    );
    expect(sawBlank).toBe(false);

    // Simulate WebGL context loss and verify automatic Canvas 2D fallback remains visible
    await page.evaluate(() => {
      const c = document.querySelector('[data-testid="river-of-intelligence-canvas"] canvas');
      c?.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
    });
    await expect
      .poll(
        () =>
          page
            .getByTestId("river-of-intelligence-canvas")
            .evaluate((el) => el.tagName.toLowerCase()),
        { timeout: 4000 },
      )
      .toBe("canvas");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await context.close();
  });

  test("Phase 3.6: SSR Globe sits unoccluded on desktop with JS disabled and transitions smoothly on Slow 3G without console errors", async ({
    browser,
  }) => {
    // 1. JS-disabled verification: recognizable sphere visible cleanly left of Workspace card
    const noJsCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      javaScriptEnabled: false,
    });
    const noJsPage = await noJsCtx.newPage();
    await noJsPage.goto("/", { waitUntil: "domcontentloaded" });

    const ssrMetrics = await noJsPage.evaluate(() => {
      const host = document.querySelector('[data-testid="river-of-intelligence-canvas"]');
      const preview = document.querySelector('[data-testid="workspace-preview-responsive"]')?.getBoundingClientRect();
      const svg = host?.querySelector('svg[viewBox="0 0 1440 900"]');
      const dots = Array.from(svg?.querySelectorAll("circle") ?? []).filter(
        (c) => !c.getAttribute("fill")?.startsWith("url("),
      );
      const xs = dots.map((d) => Number(d.getAttribute("cx")));
      const meanX = xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
      return {
        engine: host?.getAttribute("data-river-engine"),
        dotCount: dots.length,
        meanX: Math.round(meanX),
        previewLeft: preview ? Math.round(preview.left) : 0,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      };
    });

    expect(ssrMetrics.engine).toBe("ssr-globe-bootstrap");
    expect(ssrMetrics.dotCount).toBeGreaterThanOrEqual(450);
    expect(ssrMetrics.previewLeft).toBeGreaterThan(640);
    expect(ssrMetrics.meanX).toBeLessThan(ssrMetrics.previewLeft - 90);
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
    const riverHost = slowPage.getByTestId("river-of-intelligence-canvas");
    await expect(riverHost).toBeVisible();
    await expect
      .poll(() => riverHost.getAttribute("data-river-lifecycle"), {
        timeout: 15000,
      })
      .toBe("RIVER_ACTIVE");
    expect(errors).toEqual([]);
    await slowCtx.close();
  });

  test("Phase 3.7: executes unified Globe -> Morph -> River sequence on mobile (390px) with observable motion delta", async ({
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

    await page.addInitScript(() => {
      (window as unknown as { __mobLcHistory: string[] }).__mobLcHistory = [];
      const obs = new MutationObserver(() => {
        const el = document.querySelector('[data-testid="river-of-intelligence-canvas"]');
        const lc = el?.getAttribute("data-river-lifecycle");
        if (lc) {
          const hist = (window as unknown as { __mobLcHistory: string[] }).__mobLcHistory;
          if (hist[hist.length - 1] !== lc) hist.push(lc);
        }
      });
      document.addEventListener("DOMContentLoaded", () => {
        obs.observe(document.body, {
          subtree: true,
          attributes: true,
          attributeFilter: ["data-river-lifecycle"],
        });
      });
    });

    await page.goto("/", { waitUntil: "domcontentloaded" });
    const riverHost = page.getByTestId("river-of-intelligence-canvas");
    await expect(riverHost).toBeVisible();

    // Wait for WebGL Globe to activate and verify visual motion across 600ms via canvas screenshot diff
    await expect
      .poll(() => riverHost.getAttribute("data-river-lifecycle"), {
        timeout: 8000,
      })
      .toMatch(/GLOBE_FORMING|GLOBE_ACTIVE/);

    const canvas = riverHost.locator("canvas");
    const snapA = await canvas.screenshot();
    await page.waitForTimeout(600);
    const snapB = await canvas.screenshot();
    expect(Buffer.compare(snapA, snapB)).not.toBe(0);

    // Complete full transition into responsive River without duplicate canvases or horizontal overflow
    await expect
      .poll(() => riverHost.getAttribute("data-river-lifecycle"), {
        timeout: 12000,
      })
      .toBe("RIVER_ACTIVE");

    const hist = await page.evaluate(
      () => (window as unknown as { __mobLcHistory: string[] }).__mobLcHistory,
    );
    expect(hist.some((s) => s === "GLOBE_FORMING" || s === "GLOBE_ACTIVE")).toBe(true);
    expect(hist[hist.length - 1]).toBe("RIVER_ACTIVE");
    await expect(riverHost.locator("canvas")).toHaveCount(1);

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
    await expect(
      desktopPage.getByRole("heading", {
        level: 2,
        name: /prompt input, context, coaching, and iteration in one view/i,
      }),
    ).toBeVisible();
    await expect(desktopPage.getByTestId("workspace-showcase-app")).toBeVisible();

    await workspace.getByRole("button", { name: /analyze a document/i }).click();
    await expect(desktopPage.locator("#workspace-demo-prompt")).toHaveValue(
      /Q4 product research interviews/i,
    );
    await desktopPage
      .getByTestId("workspace-showcase-app")
      .getByRole("button", { name: /^compare$/i })
      .click();
    await workspace.getByRole("tab", { name: /examples/i }).click();
    await workspace.getByRole("button", { name: /edit ui style/i }).click();

    expect(
      await desktopPage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      ),
    ).toBe(false);
    expect(errors).toEqual([]);
    await desktopCtx.close();

    // Mobile 360px overflow & visibility check
    const mobCtx = await browser.newContext({
      viewport: { width: 360, height: 780 },
      hasTouch: true,
      isMobile: true,
    });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto("/", { waitUntil: "domcontentloaded" });
    await mobPage.locator("#workspace").scrollIntoViewIfNeeded();
    await expect(mobPage.getByTestId("workspace-showcase-app")).toBeVisible();
    expect(
      await mobPage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      ),
    ).toBe(false);
    await mobCtx.close();
  });
});
