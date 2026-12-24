import { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NavigationMenu } from "@/components/layout/navigation-menu";
import { AcademySection } from "@/components/marketing/academy-section";
import { AdaptiveIntelligenceSection } from "@/components/marketing/adaptive-intelligence-section";
import { DeviceShowcaseSection } from "@/components/marketing/device-showcase-section";
import { FinalCtaSection } from "@/components/marketing/final-cta-section";
import { HowItWorksSection } from "@/components/marketing/how-it-works-section";
import {
  HERO_PROMPT_SCENARIOS,
  SIMULATION_TIMINGS,
  getCharTypingDelay,
  getStageDuration,
  useHeroSimulation,
} from "@/components/marketing/hero-simulation";
import { HeroSection } from "@/components/marketing/hero-section";
import { PlaygroundSection } from "@/components/marketing/playground-section";
import { PricingSection } from "@/components/marketing/pricing-section";
import { SiteFooter } from "@/components/marketing/site-footer";
import { PromptLibraryApp } from "@/components/prompt-library/prompt-library-app";
import { NexoraWorkspacePreview } from "@/components/marketing/workspace-preview";
import { WorkspaceShowcaseSection } from "@/components/marketing/workspace-showcase-section";
import { ADMIN_PRICING_PLANS, resolvePlanPriceView } from "@/config/pricing";
import {
  DEMO_PROMPT_LIBRARY_TEMPLATES,
  PROMPT_LIBRARY_CATEGORIES,
} from "@/config/prompt-library";
import {
  readPlaygroundLibraryHandoff,
  readWorkspaceLibraryHandoff,
  writePlaygroundLibraryHandoff,
  writeWorkspaceLibraryHandoff,
} from "@/lib/prompt-library-handoff";
import { NexoraProviders } from "@/components/providers/nexora-providers";
import { FloatingChatbot } from "@/components/chatbot/floating-chatbot";
import { CHAT_QUICK_ACTIONS } from "@/components/chatbot/chatbot-engine";
import {
  CancellableTimeline,
  DEMO_TIMINGS,
  canRunAutomaticDemo,
} from "@/components/marketing/workspace-demo-lifecycle";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
  delete document.documentElement.dataset.themeTransitioning;
  delete document.documentElement.dataset.themeTransitionMethod;
  delete document.documentElement.dataset.themeTransitionOrigin;
});

describe("NEXORA core UI and interactive marketing sections", () => {
  it("supports Button variants, disabled, and loading states", () => {
    render(
      <Button variant="primary" loading>
        Submitting
      </Button>,
    );
    const btn = screen.getByRole("button", { name: /submitting/i });
    expect((btn as HTMLButtonElement).disabled).toBe(true);
    expect(btn.getAttribute("aria-busy")).toBe("true");
  });

  it("renders native Hero workspace preview without reference screenshot <img> tags", () => {
    const { container } = render(
      <NexoraProviders>
        <HeroSection />
      </NexoraProviders>,
    );

    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByTestId("workspace-preview-responsive")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /^study$/i }));
    expect(
      screen.getByText(/create a study plan for my geography exam\./i),
    ).toBeTruthy();
  });

  it("uses varied natural typing delays and deliberate stage timings", () => {
    const prompt = HERO_PROMPT_SCENARIOS[0].prompt;
    const delays = Array.from({ length: prompt.length }, (_, i) =>
      getCharTypingDelay(prompt, i),
    );
    expect(new Set(delays).size).toBeGreaterThanOrEqual(4);
    expect(delays[prompt.indexOf(" ")]).toBeGreaterThanOrEqual(200);
    expect(delays[prompt.length - 1]).toBe(380);

    expect(getStageDuration("understanding", 0)).toBeGreaterThanOrEqual(1200);
    expect(getStageDuration("identifying", 0)).toBeGreaterThanOrEqual(1200);
    expect(getStageDuration("structuring", 0)).toBeGreaterThanOrEqual(1400);
    expect(getStageDuration("preparing", 0)).toBeGreaterThanOrEqual(1000);
  });

  it("progresses through natural typing, 4 discovery stages, completion, and next prompt deterministically", () => {
    vi.useFakeTimers();

    render(
      <NexoraProviders>
        <NexoraWorkspacePreview mode="responsive" interactive />
      </NexoraProviders>,
    );

    const preview = screen.getByTestId("workspace-preview-responsive");
    const typedPromptEl = screen.getByTestId("hero-typed-prompt");
    const firstPrompt = HERO_PROMPT_SCENARIOS[0].prompt;

    expect(preview.getAttribute("data-simulation-phase")).toBe("typing");
    expect(typedPromptEl.textContent).toContain("Describe your goal...");

    // Step through each character using its exact cadence delay
    for (let i = 0; i < firstPrompt.length; i += 1) {
      const charDelay = getCharTypingDelay(firstPrompt, i);
      act(() => {
        vi.advanceTimersByTime(charDelay);
      });
      if (i === 4) {
        expect(typedPromptEl.textContent).toBe(firstPrompt.slice(0, 5));
        expect(preview.getAttribute("data-simulation-phase")).toBe("typing");
      }
    }
    expect(typedPromptEl.textContent).toBe(firstPrompt);
    expect(preview.getAttribute("data-simulation-phase")).toBe("typing");

    // Post-typing hold -> Stage 01 Understanding
    act(() => {
      vi.advanceTimersByTime(SIMULATION_TIMINGS.postTypingHoldMs);
    });
    expect(preview.getAttribute("data-simulation-phase")).toBe("understanding");

    // Stage 02 Identifying
    act(() => {
      vi.advanceTimersByTime(getStageDuration("understanding", 0));
    });
    expect(preview.getAttribute("data-simulation-phase")).toBe("identifying");

    // Stage 03 Structuring
    act(() => {
      vi.advanceTimersByTime(getStageDuration("identifying", 0));
    });
    expect(preview.getAttribute("data-simulation-phase")).toBe("structuring");
    expect(
      screen.getByText(HERO_PROMPT_SCENARIOS[0].improvedPrompt),
    ).toBeTruthy();

    // Stage 04 Preparing
    act(() => {
      vi.advanceTimersByTime(getStageDuration("structuring", 0));
    });
    expect(preview.getAttribute("data-simulation-phase")).toBe("preparing");

    // Completed -> Ready to execute
    act(() => {
      vi.advanceTimersByTime(getStageDuration("preparing", 0));
    });
    expect(preview.getAttribute("data-simulation-phase")).toBe("completed");
    expect(screen.getByTestId("hero-discovery-status").textContent).toBe(
      "Ready to execute",
    );

    // Hold completed -> resetting -> next prompt starts typing
    act(() => {
      vi.advanceTimersByTime(SIMULATION_TIMINGS.completedHoldMs);
    });
    expect(preview.getAttribute("data-simulation-phase")).toBe("resetting");

    act(() => {
      vi.advanceTimersByTime(SIMULATION_TIMINGS.resetPauseMs);
    });
    expect(preview.getAttribute("data-simulation-phase")).toBe("typing");

    // Verify second prompt starts typing with its own cadence
    const secondPrompt = HERO_PROMPT_SCENARIOS[1].prompt;
    for (let i = 0; i < 6; i += 1) {
      act(() => {
        vi.advanceTimersByTime(getCharTypingDelay(secondPrompt, i));
      });
    }
    expect(typedPromptEl.textContent).toBe(secondPrompt.slice(0, 6));
  });

  it("pauses simulation on hover and resumes on mouse leave", () => {
    vi.useFakeTimers();

    render(
      <NexoraProviders>
        <NexoraWorkspacePreview mode="responsive" interactive />
      </NexoraProviders>,
    );

    const preview = screen.getByTestId("workspace-preview-responsive");
    const typedPromptEl = screen.getByTestId("hero-typed-prompt");
    const firstPrompt = HERO_PROMPT_SCENARIOS[0].prompt;

    for (let i = 0; i < 4; i += 1) {
      act(() => {
        vi.advanceTimersByTime(getCharTypingDelay(firstPrompt, i));
      });
    }
    const textAtHover = typedPromptEl.textContent;

    fireEvent.mouseEnter(preview);
    expect(screen.getByTestId("hero-discovery-status").textContent).toBe(
      "Paused · Demo",
    );

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(typedPromptEl.textContent).toBe(textAtHover);

    fireEvent.mouseLeave(preview);
    act(() => {
      vi.advanceTimersByTime(getCharTypingDelay(firstPrompt, 4));
    });
    expect(typedPromptEl.textContent).toBe(firstPrompt.slice(0, 5));
  });

  it("renders completed prompt and Ready to execute immediately when reduced motion is preferred", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion: reduce"),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    render(
      <NexoraProviders>
        <NexoraWorkspacePreview mode="responsive" interactive />
      </NexoraProviders>,
    );

    const preview = screen.getByTestId("workspace-preview-responsive");
    expect(preview.getAttribute("data-simulation-phase")).toBe("completed");
    expect(screen.getByTestId("hero-typed-prompt").textContent).toBe(
      HERO_PROMPT_SCENARIOS[0].prompt,
    );
    expect(screen.getByTestId("hero-discovery-status").textContent).toBe(
      "Ready to execute",
    );
  });

  it("synchronizes AdaptiveIntelligenceVisual across phases and pauses cleanly on hover", () => {
    vi.useFakeTimers();

    render(
      <NexoraProviders>
        <NexoraWorkspacePreview mode="responsive" interactive />
      </NexoraProviders>,
    );

    const visual = screen.getByTestId("adaptive-intelligence-visual");
    expect(visual.getAttribute("data-visual-phase")).toBe("typing");
    expect(visual.getAttribute("data-paused")).toBe("false");

    fireEvent.click(screen.getByRole("button", { name: /^study$/i }));
    expect(visual.getAttribute("data-visual-phase")).toBe("understanding");

    act(() => {
      vi.advanceTimersByTime(getStageDuration("understanding", 1));
    });
    expect(visual.getAttribute("data-visual-phase")).toBe("identifying");

    const preview = screen.getByTestId("workspace-preview-responsive");
    fireEvent.mouseEnter(preview);
    expect(visual.getAttribute("data-paused")).toBe("true");
  });

  it("maintains constant useEffect dependency arrays across prompt, stage, pause, and reducedMotion changes", () => {
    vi.useFakeTimers();
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => { });
    const consoleWarnSpy = vi
      .spyOn(console, "warn")
      .mockImplementation(() => { });

    function Harness() {
      const [paused, setPaused] = useState(false);
      const [reduced, setReduced] = useState(false);
      const sim = useHeroSimulation({
        enabled: true,
        paused,
        reducedMotion: reduced,
      });
      return (
        <div>
          <span data-testid="harness-phase">{sim.phase}</span>
          <span data-testid="harness-prompt">{sim.typedPrompt}</span>
          <button type="button" onClick={() => sim.selectScenario("study")}>
            Study
          </button>
          <button
            type="button"
            onClick={() => sim.selectScenario("productivity")}
          >
            Productivity
          </button>
          <button type="button" onClick={() => setPaused((p) => !p)}>
            TogglePause
          </button>
          <button type="button" onClick={() => setReduced((r) => !r)}>
            ToggleReduced
          </button>
        </div>
      );
    }

    render(<Harness />);

    act(() => {
      vi.advanceTimersByTime(500);
    });
    fireEvent.click(screen.getByText("Study"));
    act(() => {
      vi.advanceTimersByTime(1600);
    });
    fireEvent.click(screen.getByText("TogglePause"));
    act(() => {
      vi.advanceTimersByTime(400);
    });
    fireEvent.click(screen.getByText("Productivity"));
    fireEvent.click(screen.getByText("TogglePause"));
    act(() => {
      vi.advanceTimersByTime(1600);
    });
    fireEvent.click(screen.getByText("ToggleReduced"));
    expect(screen.getByTestId("harness-phase").textContent).toBe("completed");
    fireEvent.click(screen.getByText("ToggleReduced"));

    const allMessages = [
      ...consoleErrorSpy.mock.calls.flat().map(String),
      ...consoleWarnSpy.mock.calls.flat().map(String),
    ];
    const depSizeWarning = allMessages.find((msg) =>
      /changed size between renders|dependency/i.test(msg),
    );
    expect(depSizeWarning).toBeUndefined();
  });

  it("uses lightweight radial reveal immediately without blocking and handles rapid toggles and reduced motion", () => {
    vi.useFakeTimers();

    render(
      <NexoraProviders>
        <ThemeToggle />
      </NexoraProviders>,
    );

    const toggleBtn = screen.getByRole("button", { name: /switch to dark theme/i });
    vi.spyOn(toggleBtn, "getBoundingClientRect").mockReturnValue({
      left: 1000,
      top: 20,
      width: 64,
      height: 36,
      right: 1064,
      bottom: 56,
      x: 1000,
      y: 20,
      toJSON: () => ({}),
    });

    // Rapid toggle 1 -> dark immediately without snapshot lag
    fireEvent.click(toggleBtn);
    expect(document.documentElement.dataset.themeTransitionMethod).toBe(
      "radial-overlay",
    );
    expect(document.documentElement.dataset.themeTransitionOrigin).toBe(
      "1032,38",
    );
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(screen.getByTestId("theme-transition-overlay")).toBeTruthy();

    // Immediate rapid second click -> light without dropping latest selection
    fireEvent.click(
      screen.getByRole("button", { name: /switch to light theme/i }),
    );
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");

    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.queryByTestId("theme-transition-overlay")).toBeNull();

    // Reduced-motion instant switch
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion: reduce"),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    fireEvent.click(
      screen.getByRole("button", { name: /switch to dark theme/i }),
    );
    expect(document.documentElement.dataset.themeTransitionMethod).toBe(
      "instant",
    );
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(screen.queryByTestId("theme-transition-overlay")).toBeNull();
  });

  it("opens WorkspaceSearchDialog via button and Cmd+K, filters items, and handles empty state", () => {
    render(
      <NexoraProviders>
        <NavigationMenu />
      </NexoraProviders>,
    );

    const searchBtn = screen.getByRole("button", {
      name: /search workspace and prompts/i,
    });
    fireEvent.click(searchBtn);

    const searchInput = screen.getByRole("combobox", {
      name: /search nexora sections and prompts/i,
    });
    expect(searchInput).toBeTruthy();

    fireEvent.change(searchInput, { target: { value: "Academy" } });
    expect(screen.getByText("Prompt Engineering Academy")).toBeTruthy();

    fireEvent.change(searchInput, { target: { value: "zzzz-nonexistent" } });
    expect(screen.getByTestId("search-empty-state")).toBeTruthy();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.queryByRole("combobox", {
        name: /search nexora sections and prompts/i,
      }),
    ).toBeNull();

    // Re-open with Cmd+K
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    expect(
      screen.getByRole("combobox", {
        name: /search nexora sections and prompts/i,
      }),
    ).toBeTruthy();
  });

  it("renders native multi-device showcase frames and filters by device tab", () => {
    const { container } = render(
      <NexoraProviders>
        <DeviceShowcaseSection />
      </NexoraProviders>,
    );

    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByTestId("workspace-preview-desktop")).toBeTruthy();
    expect(screen.getByTestId("workspace-preview-tablet")).toBeTruthy();
    expect(screen.getByTestId("workspace-preview-mobile")).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: /mobile/i }));
    expect(screen.queryByTestId("workspace-preview-desktop")).toBeNull();
    expect(screen.getByTestId("workspace-preview-mobile")).toBeTruthy();
  });

  it("opens and closes the accessible mobile NavigationMenu drawer", () => {
    render(
      <NexoraProviders>
        <NavigationMenu />
      </NexoraProviders>,
    );

    const openBtn = screen.getByRole("button", {
      name: /open navigation menu/i,
    });
    expect(openBtn.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(openBtn);
    expect(
      screen.getByRole("dialog", { name: /mobile navigation/i }),
    ).toBeTruthy();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.queryByRole("dialog", { name: /mobile navigation/i }),
    ).toBeNull();
  });

  it("switches Academy tiers across Beginner through Master", () => {
    render(
      <NexoraProviders>
        <AcademySection />
      </NexoraProviders>,
    );

    const proTab = screen.getByRole("tab", { name: /pro/i });
    fireEvent.click(proTab);
    expect(proTab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("Pro Track")).toBeTruthy();
  });

  it("toggles Playground prompt variants and local save state", () => {
    render(
      <NexoraProviders>
        <PlaygroundSection />
      </NexoraProviders>,
    );

    const saveBtn = screen.getByRole("button", { name: /save prompt/i });
    fireEvent.click(saveBtn);
    expect(
      screen.getByRole("button", { name: /saved to demo library/i }),
    ).toBeTruthy();
    expect(screen.getByText(/saved prompts \(1\)/i)).toBeTruthy();
  });

  it("allows pausing and restoring scoped memory in AdaptiveIntelligenceSection", () => {
    render(
      <NexoraProviders>
        <AdaptiveIntelligenceSection />
      </NexoraProviders>,
    );

    const toggleScopeBtn = screen.getByRole("button", {
      name: /pause this scope/i,
    });
    fireEvent.click(toggleScopeBtn);
    expect(screen.getByText("Paused by User")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /restore this scope/i }),
    ).toBeTruthy();
  });

  it("renders HowItWorksSection with 4 step cards, progress line, Before/After comparison, and interactive Execute demo", () => {
    const { container } = render(
      <NexoraProviders>
        <HowItWorksSection />
      </NexoraProviders>,
    );

    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText(/how nexora works/i)).toBeTruthy();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /from rough intent to reliable execution/i,
      }),
    ).toBeTruthy();
    expect(
      screen.getByText("Consented context, not silent model retraining"),
    ).toBeTruthy();

    expect(screen.getByTestId("desktop-workflow-progress-line")).toBeTruthy();
    for (const step of ["01", "02", "03", "04"]) {
      expect(screen.getByTestId(`workflow-step-${step}`)).toBeTruthy();
      expect(screen.getByText(`STEP ${step}`)).toBeTruthy();
      expect(screen.getByTestId(`workflow-progress-node-${step}`)).toBeTruthy();
    }

    expect(screen.getByText("Tell NEXORA what you want")).toBeTruthy();
    expect(screen.getByText("NEXORA understands your requirements")).toBeTruthy();
    expect(screen.getByText("NEXORA improves your prompt")).toBeTruthy();
    expect(screen.getByText("You review, refine and execute")).toBeTruthy();

    expect(
      screen.getByText("Build a modern portfolio website for me"),
    ).toBeTruthy();
    expect(screen.getByTestId("workflow-active-processing").textContent).toBe(
      "Identifying...",
    );
    expect(screen.getByText("Make a portfolio website.")).toBeTruthy();
    expect(
      screen.getByText(
        "Create a modern, responsive portfolio website with project showcase, about, and contact sections.",
      ),
    ).toBeTruthy();

    const executeBtn = screen.getByRole("button", {
      name: /execute workflow demonstration/i,
    });
    expect(executeBtn.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(executeBtn);
    expect(executeBtn.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(/demo queued/i)).toBeTruthy();
  });

  it("renders compact NEXORA AI Workspace interactive simulation, cursor demo controls, and tabbed drawers", async () => {
    vi.useFakeTimers();
    render(
      <NexoraProviders>
        <WorkspaceShowcaseSection />
      </NexoraProviders>,
    );

    expect(screen.getByText("AI WORKSPACE")).toBeTruthy();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /prompt input, context, coaching, and iteration in one view/i,
      }),
    ).toBeTruthy();
    expect(screen.getByTestId("workspace-showcase-app")).toBeTruthy();
    expect(screen.getByText("Structured Prompt Input")).toBeTruthy();
    expect(screen.getByText("Live Prompt Coach")).toBeTruthy();
    expect(screen.getByText("Discovery & Iteration")).toBeTruthy();

    // Open project dropdown to confirm isolated New Project creator exists cleanly
    fireEvent.click(screen.getByRole("button", { name: /switch active workspace project/i }));
    expect(screen.getByText("New Project")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /switch active workspace project/i }));

    // Empty prompt shows accessible validation alert
    const promptArea = screen.getByLabelText(/your goal/i) as HTMLTextAreaElement;
    fireEvent.change(promptArea, { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: /refine and run prompt/i }));
    expect(screen.getByRole("alert")).toBeTruthy();

    // Selecting Productivity scope loads its default prompt & updates Coach metadata
    fireEvent.click(screen.getByRole("button", { name: /^productivity$/i }));
    expect(promptArea.value).toMatch(/design a responsive dashboard for my business/i);

    // Run button progresses visibly through all 4 Requirement Discovery stages
    fireEvent.click(screen.getByRole("button", { name: /refine and run prompt/i }));
    expect(
      screen.getByTestId("workspace-discovery-progress").getAttribute("data-discovery-stage"),
    ).toBe("understanding");

    act(() => {
      vi.advanceTimersByTime(210);
    });
    expect(
      screen.getByTestId("workspace-discovery-progress").getAttribute("data-discovery-stage"),
    ).toBe("identifying");

    act(() => {
      vi.advanceTimersByTime(210);
    });
    expect(
      screen.getByTestId("workspace-discovery-progress").getAttribute("data-discovery-stage"),
    ).toBe("structuring");

    act(() => {
      vi.advanceTimersByTime(210);
    });
    expect(
      screen.getByTestId("workspace-discovery-progress").getAttribute("data-discovery-stage"),
    ).toBe("preparing");

    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(
      screen.getByTestId("workspace-discovery-progress").getAttribute("data-discovery-stage"),
    ).toBe("completed");

    // Verify Prompt Coach tabs, Editable Improved Prompt, Copy, Discovery Drawer & Output Drawer
    fireEvent.click(screen.getByRole("tab", { name: /^structure$/i }));
    expect(screen.getByText(/1\. decision kpis/i)).toBeTruthy();

    const improvedEditor = screen.getByLabelText(/editable improved prompt/i) as HTMLTextAreaElement;
    fireEvent.change(improvedEditor, {
      target: { value: `${improvedEditor.value}\nCustom Check: Verify keyboard traps.` },
    });
    expect(improvedEditor.value).toMatch(/Verify keyboard traps/i);

    fireEvent.click(screen.getByRole("button", { name: /copy prompt/i }));
    expect(screen.getByText(/copied!/i)).toBeTruthy();

    // Switch right inspector drawer to Discovery tab and edit Quality bar
    fireEvent.click(screen.getByRole("tab", { name: /^discovery$/i }));
    fireEvent.click(screen.getByRole("button", { name: /edit quality bar/i }));
    expect(screen.getByText("Scannable Tabular Metrics")).toBeTruthy();

    // Switch right inspector drawer to Output tab & verify Simulated Output notice
    fireEvent.click(screen.getByRole("tab", { name: /^output$/i }));
    expect(screen.getByTestId("workspace-workflow-output")).toBeTruthy();
    expect(screen.getByText(/simulated output · local demo/i)).toBeTruthy();

    // Test Replay Demo starts animated cursor walkthrough & Pause Demo pauses cleanly
    const replayBtn = screen.getByRole("button", { name: /replay demo/i });
    fireEvent.click(replayBtn);
    expect(screen.getByTestId("workspace-showcase-app").getAttribute("data-demo-status")).toBe("initializing");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(screen.getByTestId("workspace-showcase-app").getAttribute("data-demo-status")).toBe("playing");
    expect(screen.getByTestId("workspace-demo-cursor")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /pause demo/i }));
    expect(screen.getByTestId("workspace-showcase-app").getAttribute("data-demo-status")).toBe("paused");

    fireEvent.click(screen.getByRole("button", { name: /^reset$/i }));
    expect(promptArea.value).toMatch(/next\.js app for an online learning platform/i);
    vi.useRealTimers();
  });

  it("autoplays on viewport entry, loops continuously, cancels on exit/tab hide, and cleans up on unmount", async () => {
    vi.useFakeTimers();

    const OriginalIntersectionObserver = window.IntersectionObserver;
    let observerCb: ((entries: IntersectionObserverEntry[]) => void) | null = null;
    class ControlledObserver {
      constructor(cb: (entries: IntersectionObserverEntry[]) => void) {
        observerCb = cb;
      }
      observe() { }
      disconnect() { }
      unobserve() { }
    }
    (window as unknown as Record<string, unknown>).IntersectionObserver =
      ControlledObserver;
    (globalThis as unknown as Record<string, unknown>).IntersectionObserver =
      ControlledObserver;

    // 1. Unit contract for CancellableTimeline & canRunAutomaticDemo
    expect(
      canRunAutomaticDemo({
        inViewport: true,
        tabVisible: true,
        prefersReducedMotion: false,
        userTakenOver: false,
      }),
    ).toBe(true);
    expect(
      canRunAutomaticDemo({
        inViewport: false,
        tabVisible: true,
        prefersReducedMotion: false,
        userTakenOver: false,
      }),
    ).toBe(false);

    const tl = new CancellableTimeline();
    const epoch1 = tl.beginNewRun();
    let staleResolved = false;
    void tl.wait(500, epoch1).then((ok) => {
      if (ok) staleResolved = true;
    });
    expect(tl.activeTimerCount).toBe(1);
    tl.cancelAll();
    expect(tl.activeTimerCount).toBe(0);
    await act(async () => {
      vi.advanceTimersByTime(600);
      await Promise.resolve();
    });
    expect(staleResolved).toBe(false);

    const { unmount } = render(
      <NexoraProviders>
        <WorkspaceShowcaseSection />
      </NexoraProviders>,
    );

    const wsApp = screen.getByTestId("workspace-showcase-app");
    expect(wsApp.getAttribute("data-demo-status")).toBe("idle");

    // 2. Scroll into viewport -> automatically starts Loop #1 without clicking Replay Demo
    act(() => {
      observerCb?.([
        {
          isIntersecting: true,
          intersectionRatio: 0.5,
          intersectionRect: { height: 300 } as DOMRectReadOnly,
        } as IntersectionObserverEntry,
      ]);
    });
    expect(wsApp.getAttribute("data-demo-status")).toBe("initializing");
    expect(wsApp.getAttribute("data-demo-cycle")).toBe("1");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(DEMO_TIMINGS.initResetMs + 20);
    });
    expect(wsApp.getAttribute("data-demo-status")).toBe("playing");

    // 3. Advance through full cycle into Loop #2 automatically
    const fullCycleMs =
      DEMO_TIMINGS.moveToScopeMs +
      DEMO_TIMINGS.clickPulseMs +
      DEMO_TIMINGS.moveToComposerMs +
      DEMO_TIMINGS.typingStepsCount * DEMO_TIMINGS.typingStepMs +
      DEMO_TIMINGS.postTypingPauseMs +
      DEMO_TIMINGS.moveToRunMs +
      4 * DEMO_TIMINGS.stageStepMs +
      DEMO_TIMINGS.moveToCoachMs +
      DEMO_TIMINGS.holdCoachMs +
      DEMO_TIMINGS.moveToCompareMs +
      DEMO_TIMINGS.clickPulseMs +
      DEMO_TIMINGS.completingHoldMs +
      DEMO_TIMINGS.resettingGapMs +
      DEMO_TIMINGS.initResetMs +
      80;

    await act(async () => {
      await vi.advanceTimersByTimeAsync(fullCycleMs);
    });
    expect(Number(wsApp.getAttribute("data-demo-cycle"))).toBeGreaterThanOrEqual(2);

    // 4. Leave viewport -> immediately stops cursor & cancels timers (zero hidden typing)
    act(() => {
      observerCb?.([
        {
          isIntersecting: false,
          intersectionRatio: 0,
          intersectionRect: { height: 0 } as DOMRectReadOnly,
        } as IntersectionObserverEntry,
      ]);
    });
    expect(wsApp.getAttribute("data-demo-status")).toBe("idle");
    expect(screen.queryByTestId("workspace-demo-cursor")).toBeNull();
    const promptValAfterExit = (
      screen.getByLabelText(/your goal/i) as HTMLTextAreaElement
    ).value;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });
    expect(
      (screen.getByLabelText(/your goal/i) as HTMLTextAreaElement).value,
    ).toBe(promptValAfterExit);

    // 5. Re-enter viewport -> starts fresh Loop #3
    const cycleBeforeReentry = Number(wsApp.getAttribute("data-demo-cycle"));
    act(() => {
      observerCb?.([
        {
          isIntersecting: true,
          intersectionRatio: 0.4,
          intersectionRect: { height: 260 } as DOMRectReadOnly,
        } as IntersectionObserverEntry,
      ]);
    });
    expect(Number(wsApp.getAttribute("data-demo-cycle"))).toBe(cycleBeforeReentry + 1);

    // 6. Browser tab hidden pauses; visible restarts cleanly
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(wsApp.getAttribute("data-demo-status")).toBe("paused");

    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });
    const cycleBeforeTabReturn = Number(wsApp.getAttribute("data-demo-cycle"));
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(Number(wsApp.getAttribute("data-demo-cycle"))).toBe(cycleBeforeTabReturn + 1);

    // 7. Unmount cleans up all active timers
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    (window as unknown as Record<string, unknown>).IntersectionObserver =
      OriginalIntersectionObserver;
    (globalThis as unknown as Record<string, unknown>).IntersectionObserver =
      OriginalIntersectionObserver;
    vi.useRealTimers();
  });

  it("drives sequential 3D Academy card progression, manual click coordination, keyboard nav, tab pause, and reduced motion", async () => {
    vi.useFakeTimers();
    const observerCbs: ((entries: IntersectionObserverEntry[]) => void)[] = [];
    const OriginalIntersectionObserver = window.IntersectionObserver;
    const OriginalMatchMedia = window.matchMedia;

    class MockObserver {
      constructor(cb: (entries: IntersectionObserverEntry[]) => void) {
        observerCbs.push(cb);
      }
      observe() { }
      unobserve() { }
      disconnect() { }
    }

    (window as unknown as Record<string, unknown>).IntersectionObserver = MockObserver;
    (globalThis as unknown as Record<string, unknown>).IntersectionObserver = MockObserver;

    const { container, unmount } = render(
      <NexoraProviders>
        <AcademySection />
      </NexoraProviders>,
    );

    const section = container.querySelector("#academy") as HTMLElement;
    const stack = screen.getByTestId("academy-card-stack");

    // 1. Initial state: Beginner foreground (depthSlot=0), all 6 cards present including Prompt Library (depthSlot=5)
    expect(stack.getAttribute("data-active-tier")).toBe("beginner");
    expect(stack.getAttribute("data-card-count")).toBe("6");
    expect(screen.getByTestId("academy-depth-card-beginner").getAttribute("data-depth-slot")).toBe("0");
    expect(screen.getByTestId("academy-depth-card-master").getAttribute("data-depth-slot")).toBe("4");
    const promptLibCard = screen.getByTestId("academy-depth-card-prompt-library");
    expect(promptLibCard.getAttribute("data-depth-slot")).toBe("5");
    expect(promptLibCard.getAttribute("href")).toBe("/prompt-library");
    expect(screen.getByText("Beginner Track")).toBeTruthy();
    expect(screen.getByText("Practical Challenge")).toBeTruthy();
    expect(screen.getByText("Prompt Exercise")).toBeTruthy();
    expect(screen.getByText("Quiz Check")).toBeTruthy();
    expect(screen.getByText("Milestone")).toBeTruthy();

    // 2. Before entering viewport, cycling is paused
    expect(section.getAttribute("data-auto-cycling")).toBe("false");

    // 3. Enter viewport -> cycles sequentially 0 -> 1 -> 2 -> 3 -> 4 -> 5 (Prompt Library) -> 0 every 2750ms
    act(() => {
      for (const cb of observerCbs) {
        cb([
          {
            isIntersecting: true,
            intersectionRatio: 0.4,
            intersectionRect: { height: 240 } as DOMRectReadOnly,
          } as IntersectionObserverEntry,
        ]);
      }
    });
    expect(section.getAttribute("data-auto-cycling")).toBe("true");

    const expectedOrder = [
      "intermediate",
      "advanced",
      "pro",
      "master",
      "prompt-library",
      "beginner",
    ];
    for (const nextId of expectedOrder) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(2750);
      });
      expect(stack.getAttribute("data-active-tier")).toBe(nextId);
    }

    // Leaving viewport pauses the loop; returning resumes it
    act(() => {
      for (const cb of observerCbs) {
        cb([
          {
            isIntersecting: false,
            intersectionRatio: 0,
            intersectionRect: { height: 0 } as DOMRectReadOnly,
          } as IntersectionObserverEntry,
        ]);
      }
    });
    expect(section.getAttribute("data-auto-cycling")).toBe("false");

    act(() => {
      for (const cb of observerCbs) {
        cb([
          {
            isIntersecting: true,
            intersectionRatio: 0.4,
            intersectionRect: { height: 240 } as DOMRectReadOnly,
          } as IntersectionObserverEntry,
        ]);
      }
    });
    expect(section.getAttribute("data-auto-cycling")).toBe("true");

    // 4. Hovering the card stack pauses sequential progression cleanly
    fireEvent.mouseEnter(stack);
    expect(section.getAttribute("data-auto-cycling")).toBe("false");
    fireEvent.mouseLeave(stack);
    expect(section.getAttribute("data-auto-cycling")).toBe("true");

    // 5. Clicking a card in the 3D stack stops auto-cycling & jumps directly
    fireEvent.click(screen.getByTestId("academy-depth-card-advanced"));
    expect(stack.getAttribute("data-active-tier")).toBe("advanced");
    expect(screen.getByText("Advanced Track")).toBeTruthy();
    expect(section.getAttribute("data-auto-cycling")).toBe("false");
    expect(screen.getByRole("button", { name: /resume sequential card progression/i })).toBeTruthy();

    // 6. Keyboard ArrowRight advances from Advanced -> Pro
    const advTab = screen.getByRole("tab", { name: /advanced/i });
    fireEvent.keyDown(advTab, { key: "ArrowRight" });
    expect(stack.getAttribute("data-active-tier")).toBe("pro");
    expect(screen.getByText("Pro Track")).toBeTruthy();

    // 7. Clicking Resume Auto re-enables sequential progression & hides on tab background
    fireEvent.click(screen.getByRole("button", { name: /resume sequential card progression/i }));
    expect(section.getAttribute("data-auto-cycling")).toBe("true");

    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(section.getAttribute("data-auto-cycling")).toBe("false");

    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(section.getAttribute("data-auto-cycling")).toBe("true");

    unmount();
    expect(vi.getTimerCount()).toBe(0);

    // 8. Prefers-reduced-motion disables automatic progression & hides cycle toggle
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const reducedRender = render(
      <NexoraProviders>
        <AcademySection />
      </NexoraProviders>,
    );
    const reducedSection = reducedRender.container.querySelector("#academy") as HTMLElement;
    act(() => {
      for (const cb of observerCbs) {
        cb([
          {
            isIntersecting: true,
            intersectionRatio: 0.5,
            intersectionRect: { height: 260 } as DOMRectReadOnly,
          } as IntersectionObserverEntry,
        ]);
      }
    });
    expect(reducedSection.getAttribute("data-auto-cycling")).toBe("false");
    expect(
      screen.queryByRole("button", { name: /sequential card progression/i }),
    ).toBeNull();
    reducedRender.unmount();

    window.matchMedia = OriginalMatchMedia;
    (window as unknown as Record<string, unknown>).IntersectionObserver =
      OriginalIntersectionObserver;
    (globalThis as unknown as Record<string, unknown>).IntersectionObserver =
      OriginalIntersectionObserver;
    vi.useRealTimers();
  });

  it("switches Playground presets, all 3 strategy variations, keyboard tabs, and localStorage persistence safely", () => {
    window.localStorage.clear();

    const firstRender = render(
      <NexoraProviders>
        <PlaygroundSection />
      </NexoraProviders>,
    );

    // 1. Default preset & Concise Spec structured fields match specification
    expect(
      screen.getByText("Help me write a landing page for my study app."),
    ).toBeTruthy();
    expect(screen.getByTestId("playground-improved-panel").textContent).toContain(
      "Draft a structured landing page outline for a spaced-repetition study app targeting university students.",
    );
    expect(
      screen.getByText(/selected variation prompt \(concise spec\)/i),
    ).toBeTruthy();
    expect(
      screen.getByTestId("playground-variation-prompt").textContent,
    ).toContain("Audience:");
    expect(
      screen.getByTestId("playground-output-behavior").textContent,
    ).toContain("Produces a tight 5-block wireframe");

    // 2. Switch across Structured Critique & Stepwise Plan + keyboard ArrowLeft/Right
    const critiqueTab = screen.getByRole("tab", { name: /structured critique/i });
    fireEvent.click(critiqueTab);
    expect(critiqueTab.getAttribute("aria-selected")).toBe("true");
    expect(
      screen.getByTestId("playground-variation-prompt").textContent,
    ).toContain("Missing requirements:");
    expect(
      screen.getByTestId("playground-output-behavior").textContent,
    ).toContain("Audits missing product facts");

    fireEvent.keyDown(critiqueTab, { key: "ArrowRight" });
    const stepwiseTab = screen.getByRole("tab", { name: /stepwise plan/i });
    expect(stepwiseTab.getAttribute("aria-selected")).toBe("true");
    expect(
      screen.getByTestId("playground-variation-prompt").textContent,
    ).toContain("Step 1: Understand the goal:");
    expect(
      screen.getByTestId("playground-variation-prompt").textContent,
    ).toContain("Step 5: Validate the result:");

    // 3. Switch preset -> updates Original, Improved, and resets variation cleanly
    fireEvent.click(
      screen.getByRole("button", { name: /technical refactor brief/i }),
    );
    expect(
      screen.getByText("Fix this React form so it validates better."),
    ).toBeTruthy();
    expect(screen.getByTestId("playground-improved-panel").textContent).toContain(
      "aria-describedby",
    );
    expect(
      screen.getByRole("tab", { name: /concise spec/i }).getAttribute("aria-selected"),
    ).toBe("true");

    // 4. Save two distinct preset:variant items to localStorage & persist across remount
    fireEvent.click(screen.getByRole("button", { name: /save prompt/i }));
    expect(screen.getByText(/saved prompts \(1\)/i)).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: /structured critique/i }));
    fireEvent.click(screen.getByRole("button", { name: /save prompt/i }));
    expect(screen.getByText(/saved prompts \(2\)/i)).toBeTruthy();

    firstRender.unmount();

    const remount = render(
      <NexoraProviders>
        <PlaygroundSection />
      </NexoraProviders>,
    );
    expect(screen.getByText(/saved prompts \(2\)/i)).toBeTruthy();

    // 5. Fallback message when localStorage write fails without throwing
    const setItemSpy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });
    fireEvent.click(screen.getByRole("button", { name: /save prompt/i }));
    expect(screen.getByText(/storage unavailable/i)).toBeTruthy();
    setItemSpy.mockRestore();

    remount.unmount();
    window.localStorage.clear();
  });

  it("renders Launch Plans (Free Explorer + AI Plus), Monthly/Yearly admin pricing toggle, Plan Comparison, and secure checkout contract", () => {
    render(
      <NexoraProviders>
        <PricingSection />
      </NexoraProviders>,
    );

    // 1. Only two launch tiers exist and default billing interval is Monthly
    const monthlyBtn = screen.getByRole("button", { name: /^monthly$/i });
    const yearlyBtn = screen.getByRole("button", { name: /^yearly$/i });
    expect(monthlyBtn.getAttribute("aria-pressed")).toBe("true");
    expect(yearlyBtn.getAttribute("aria-pressed")).toBe("false");

    // 2. Free Explorer renders ₹0 + Always free + START FREE badge
    const freeCard = screen.getByTestId("pricing-card-free-explorer");
    expect(freeCard.textContent).toContain("₹0");
    expect(freeCard.textContent).toContain("Always free");
    expect(freeCard.textContent).toContain("START FREE");
    expect(freeCard.textContent).toContain("Configurable usage limits");

    // 3. AI Plus displays admin-configurable price honestly (zero fabricated prices or fake savings)
    const plusCard = screen.getByTestId("pricing-card-ai-plus");
    expect(plusCard.textContent).toContain("Admin-configurable price");
    expect(plusCard.textContent).toContain("Billed Monthly (configurable)");
    expect(plusCard.textContent).not.toMatch(/save \d+%/i);

    // 4. Switching to Yearly updates AI Plus billing label and cadence cleanly
    fireEvent.click(yearlyBtn);
    expect(yearlyBtn.getAttribute("aria-pressed")).toBe("true");
    expect(plusCard.textContent).toContain("Billed Yearly (configurable)");
    expect(
      screen.getByTestId("pricing-billing-cadence-label").textContent,
    ).toBe("Annual billing");

    // 5. Clicking Explore AI Plus does NOT simulate a payment or grant client-side entitlements
    fireEvent.click(screen.getByTestId("pricing-cta-ai-plus"));
    const statusPanel = screen.getByTestId("pricing-action-status");
    expect(statusPanel.textContent).toContain("checkout not yet configured");
    expect(statusPanel.textContent).toContain("ai-plus · yearly");

    // 6. Configurable usage accordion expands server-policy restrictions cleanly
    const freeUsageToggle = freeCard.querySelector(
      'button[aria-controls="usage-details-free-explorer"]',
    ) as HTMLButtonElement;
    fireEvent.click(freeUsageToggle);
    expect(freeCard.textContent).toContain("Daily usage limits apply");
    expect(freeCard.textContent).toContain("No unlimited credits");

    // 7. Plan Comparison reflects configured featureMatrix entries
    const freeRow = screen.getByTestId("comparison-row-free-explorer");
    const plusRow = screen.getByTestId("comparison-row-ai-plus");
    expect(freeRow.textContent).toContain("Basic");
    expect(freeRow.textContent).toContain("Beginner");
    expect(freeRow.textContent).toContain("Essential");
    expect(freeRow.textContent).toContain("Limited");
    expect(plusRow.textContent).toContain("Expanded");
    expect(plusRow.textContent).toContain("Full Access");
    expect(plusRow.textContent).toContain("Persistent");

    // 8. Admin-configured INR pricing calculates real INR formatting and verified annual savings only when present
    const configuredAiPlus = {
      ...ADMIN_PRICING_PLANS[1],
      monthlyPriceAmount: 500,
      yearlyPriceAmount: 4800,
    };
    const configuredMonthly = resolvePlanPriceView(configuredAiPlus, "monthly");
    const configuredYearly = resolvePlanPriceView(configuredAiPlus, "yearly");
    expect(configuredMonthly.headline).toBe("₹500");
    expect(configuredYearly.headline).toBe("₹4,800");
    expect(configuredYearly.savingsBadge).toBe("Save 20% annually");

    // 9. Existing active user on Free Explorer cannot trigger duplicate subscription
    render(
      <NexoraProviders>
        <PricingSection isAuthenticated currentUserPlanId="free-explorer" />
      </NexoraProviders>,
    );
    expect(
      screen.getByRole("button", { name: /current plan · free explorer/i }),
    ).toHaveProperty("disabled", true);
  });

  it("FinalCtaSection renders all 5 ecosystem identities, sequential cards, identity strip, CTAs, and reduced-motion stability", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === "(prefers-reduced-motion: reduce)",
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    const { container } = render(
      <NexoraProviders>
        <FinalCtaSection />
      </NexoraProviders>,
    );

    const section = container.querySelector("#get-started");
    expect(section).toBeTruthy();
    expect(section?.getAttribute("data-river-stage")).toBe("continuation");

    // Headline, highlight & CTAs
    expect(screen.getByText(/build better with ai\./i)).toBeTruthy();
    expect(screen.getByText(/become better at ai\./i)).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /start for free/i }).getAttribute("href"),
    ).toBe("/auth/sign-up");
    expect(
      screen
        .getByRole("link", { name: /explore playground/i })
        .getAttribute("href"),
    ).toBe("#playground");

    // Platform Identity Strip
    const strip = screen.getByTestId("get-started-identity-strip");
    expect(strip.textContent).toContain("One adaptive AI workspace");
    for (const label of ["Build", "Learn", "Create", "Reuse"]) {
      expect(strip.textContent).toContain(label);
    }

    // All 5 ecosystem cards: center NEXORA + 4 sequential orbital nodes
    const eco = screen.getByTestId("get-started-ecosystem");
    expect(eco.getAttribute("data-orbital-mode")).toBe("reduced");

    const nexoraCard = screen.getByTestId("ecosystem-card-nexora");
    expect(nexoraCard.textContent).toContain("NEXORA");
    expect(nexoraCard.textContent).toContain("One adaptive AI ecosystem.");

    const expectedNodes = [
      {
        id: "workspace",
        order: "0",
        href: "#workspace",
        desc: "Context-aware AI workflows and drafts.",
      },
      {
        id: "academy",
        order: "1",
        href: "#academy",
        desc: "Five structured prompt engineering stages.",
      },
      {
        id: "playground",
        order: "2",
        href: "#playground",
        desc: "Compare and refine prompt variants.",
      },
      {
        id: "prompt-library",
        order: "3",
        href: "/prompt-library",
        desc: "Save, organize and reuse prompt templates.",
      },
    ] as const;

    for (const node of expectedNodes) {
      const motionNode = screen.getByTestId(`ecosystem-motion-${node.id}`);
      expect(motionNode.getAttribute("data-sequence-index")).toBe(node.order);
      const card = screen.getByTestId(`ecosystem-card-${node.id}`);
      expect(card.getAttribute("href")).toBe(node.href);
      expect(card.textContent).toContain(node.desc);
    }

    expect(
      screen.getByTestId("ecosystem-card-prompt-library").textContent,
    ).toContain("New");
  });

  it("SiteFooter renders glass layout, 4 columns, social placeholders, copyable email pill, and honest newsletter preview", () => {
    render(<SiteFooter />);
    expect(
      screen.getByRole("heading", { name: /academy & creation/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /prompt library/i }).getAttribute("href"),
    ).toBe("/prompt-library");
    expect(
      screen
        .getByRole("link", { name: /privacy policy \(placeholder\)/i })
        .getAttribute("href"),
    ).toBe("/#get-started");
    expect(screen.getByText("hello@nexora.example")).toBeTruthy();

    // Non-navigational social placeholders in exact reference order
    for (const label of ["YouTube", "GitHub", "LinkedIn", "X"]) {
      const btn = screen.getByRole("button", {
        name: new RegExp(`${label} \\(link not yet configured\\)`, "i"),
      });
      expect(btn.getAttribute("aria-disabled")).toBe("true");
    }

    // Contact email copy confirmation
    fireEvent.click(
      screen.getByRole("button", { name: /copy hello@nexora\.example/i }),
    );
    expect(screen.getByText(/copied contact email\./i)).toBeTruthy();

    // Newsletter preview stays honest (no fake subscription success)
    expect(screen.getByText(/stay in the loop/i)).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText(/enter your email/i), {
      target: { value: "builder@nexora.example" },
    });
    fireEvent.click(screen.getByRole("button", { name: /subscribe/i }));
    expect(
      screen.getByText(
        /preview mode — newsletter subscriptions are not yet connected\./i,
      ),
    ).toBeTruthy();
  });

  it("PromptLibraryApp filters 8 categories, persists favorites/custom prompts locally, and writes workspace/playground handoffs", () => {
    window.localStorage.clear();
    window.sessionStorage.clear();

    render(
      <NexoraProviders>
        <PromptLibraryApp />
      </NexoraProviders>,
    );

    // All 8 categories exist in the filter bar
    for (const category of PROMPT_LIBRARY_CATEGORIES) {
      expect(screen.getByRole("button", { name: category })).toBeTruthy();
    }

    // Search narrows down starter templates
    const searchInput = screen.getByPlaceholderText(
      /search templates by title, tag, or goal/i,
    );
    fireEvent.change(searchInput, { target: { value: "Refactor" } });
    expect(
      screen.getByTestId("library-card-lib-coding-targeted-refactor"),
    ).toBeTruthy();
    expect(
      screen.queryByTestId("library-card-lib-writing-clarity-brief"),
    ).toBeNull();
    fireEvent.change(searchInput, { target: { value: "" } });

    // Favorite toggle increments Saved count and filters under Saved
    fireEvent.click(
      screen.getByRole("button", { name: /save executive clarity edit/i }),
    );
    const savedBtn = screen.getByRole("button", { name: /^Saved \(1\)$/i });
    fireEvent.click(savedBtn);
    expect(
      screen.getByTestId("library-card-lib-writing-clarity-brief"),
    ).toBeTruthy();
    expect(
      screen.queryByTestId("library-card-lib-coding-targeted-refactor"),
    ).toBeNull();

    // Save custom personal prompt via composer
    fireEvent.click(
      screen.getByRole("button", { name: /save personal prompt/i }),
    );
    expect(screen.getByTestId("prompt-library-composer")).toBeTruthy();
    fireEvent.change(
      screen.getByPlaceholderText(/weekly architecture review brief/i),
      { target: { value: "Custom API Contract Review" } },
    );
    fireEvent.change(
      screen.getByPlaceholderText(
        /write goal, audience, constraints, and acceptance criteria/i,
      ),
      {
        target: {
          value: "Verify REST request schemas, error codes, and idempotency.",
        },
      },
    );
    fireEvent.click(
      screen.getByRole("button", { name: /save to local library/i }),
    );
    expect(screen.getByText("Custom API Contract Review")).toBeTruthy();

    // Destination handoff storage helpers work reliably
    const sample = DEMO_PROMPT_LIBRARY_TEMPLATES[0];
    writeWorkspaceLibraryHandoff(sample);
    writePlaygroundLibraryHandoff(sample);
    expect(readWorkspaceLibraryHandoff()?.title).toBe(sample.title);
    expect(readPlaygroundLibraryHandoff()?.title).toBe(sample.title);
  });
});

describe("FloatingChatbot", () => {
  it("opens, persists conversation across close/reopen, expands, answers honestly, and clears", () => {
    vi.useFakeTimers();
    Element.prototype.scrollIntoView = vi.fn();

    render(<FloatingChatbot />);

    const launcher = screen.getByRole("button", {
      name: /open nexora assistant/i,
    });
    expect(launcher.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(launcher);
    expect(
      screen.getByRole("dialog", { name: /nexora assistant/i }),
    ).toBeTruthy();
    expect(screen.getByText(/hi, i'm nexora/i)).toBeTruthy();

    for (const action of CHAT_QUICK_ACTIONS) {
      expect(screen.getByRole("button", { name: action.label })).toBeTruthy();
    }

    expect(screen.getByText("What is Prompt Library?")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /open prompt library/i }),
    ).toBeTruthy();

    // Expand & Collapse
    const expandBtn = screen.getByRole("button", { name: /expand assistant/i });
    fireEvent.click(expandBtn);
    expect(
      screen.getByRole("button", { name: /collapse assistant/i }),
    ).toBeTruthy();

    // Quick action -> Pricing
    fireEvent.click(screen.getByRole("button", { name: "Pricing & Plans" }));
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(
      screen.getByRole("button", { name: /view pricing & plans/i }),
    ).toBeTruthy();

    // Close & reopen preserves conversation
    fireEvent.click(screen.getByRole("button", { name: /close assistant/i }));
    expect(
      screen
        .getByRole("button", { name: /open nexora assistant/i })
        .getAttribute("aria-expanded"),
    ).toBe("false");
    fireEvent.click(
      screen.getByRole("button", { name: /open nexora assistant/i }),
    );
    expect(
      screen
        .getByRole("button", { name: /close nexora assistant/i })
        .getAttribute("aria-expanded"),
    ).toBe("true");
    expect(
      screen.getByRole("button", { name: /view pricing & plans/i }),
    ).toBeTruthy();

    // Empty submit disabled & Shift+Enter does not submit
    const input = screen.getByLabelText(/ask nexora something/i);
    const sendBtn = screen.getByRole("button", { name: /send message/i });
    expect((sendBtn as HTMLButtonElement).disabled).toBe(true);

    fireEvent.change(input, { target: { value: "Line 1" } });
    fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
    expect((input as HTMLTextAreaElement).value).toBe("Line 1");

    // Out-of-scope fallback
    fireEvent.change(input, {
      target: { value: "What is the weather in Tokyo?" },
    });
    fireEvent.keyDown(input, { key: "Enter", shiftKey: false });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(
      screen.getByText(/i'm not fully sure about that yet/i),
    ).toBeTruthy();

    // Attachment notice
    fireEvent.click(screen.getByRole("button", { name: /attachment info/i }));
    expect(
      screen.getByText(/attachments are not yet enabled in preview/i),
    ).toBeTruthy();

    // Clear conversation
    fireEvent.click(
      screen.getByRole("button", { name: /clear conversation/i }),
    );
    expect(screen.queryByText("What is Prompt Library?")).toBeNull();
    expect(screen.queryByText("Today")).toBeNull();
  });

  it("Dual Mega Menu: opens Product, switches directly to Academy, closes on Escape, and supports mobile accordions", async () => {
    render(
      <NexoraProviders>
        <NavigationMenu />
      </NexoraProviders>,
    );

    const productBtn = screen.getByRole("button", { name: /^product menu$/i });
    const academyBtn = screen.getByRole("button", { name: /^academy menu$/i });

    expect(productBtn.getAttribute("aria-expanded")).toBe("false");
    expect(academyBtn.getAttribute("aria-expanded")).toBe("false");

    // Click Product menu -> opens Product Mega Menu
    fireEvent.click(productBtn);
    expect(productBtn.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByTestId("mega-menu-product")).toBeTruthy();
    expect(screen.queryByTestId("mega-menu-academy")).toBeNull();

    // Switch directly to Academy Mega Menu
    fireEvent.click(academyBtn);
    expect(academyBtn.getAttribute("aria-expanded")).toBe("true");
    expect(productBtn.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByTestId("mega-menu-academy")).toBeTruthy();
    expect(screen.getByTestId("mega-menu-hover-bridge")).toBeTruthy();
    expect(screen.getByTestId("academy-mega-menu-card-stack").getAttribute("data-card-count")).toBe("6");
    expect(screen.getByTestId("academy-mega-card-prompt-library").getAttribute("href")).toBe("/prompt-library");
    expect(screen.queryByTestId("mega-menu-product")).toBeNull();

    // Escape closes and restores focus to Academy menu button
    fireEvent.keyDown(window, { key: "Escape" });
    expect(academyBtn.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(academyBtn);

    // Mobile drawer expandable Product and Academy accordions
    fireEvent.click(screen.getByRole("button", { name: /open navigation menu/i }));
    const mobileDialog = screen.getByRole("dialog", { name: /mobile navigation/i });
    const mobProductBtn = mobileDialog.querySelector("button[aria-expanded]") as HTMLButtonElement;
    fireEvent.click(mobProductBtn);
    expect(mobProductBtn.getAttribute("aria-expanded")).toBe("true");
    expect(mobileDialog.textContent).toContain("AI Workspace");
  });
});
