import { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NavigationMenu } from "@/components/layout/navigation-menu";
import { AcademySection } from "@/components/marketing/academy-section";
import { AdaptiveIntelligenceSection } from "@/components/marketing/adaptive-intelligence-section";
import { DeviceShowcaseSection } from "@/components/marketing/device-showcase-section";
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
import { NexoraWorkspacePreview } from "@/components/marketing/workspace-preview";
import { WorkspaceShowcaseSection } from "@/components/marketing/workspace-showcase-section";
import { NexoraProviders } from "@/components/providers/nexora-providers";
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
      .mockImplementation(() => {});
    const consoleWarnSpy = vi
      .spyOn(console, "warn")
      .mockImplementation(() => {});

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

  it("renders NEXORA AI Workspace showcase matching reference structure with interactive controls", () => {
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
    expect(screen.getByText("Intelligent Prompt Input")).toBeTruthy();
    expect(screen.getByText("Refinement Preview")).toBeTruthy();
    expect(screen.getByText("Requirement Discovery")).toBeTruthy();
    expect(screen.getByRole("button", { name: /^new project$/i })).toBeTruthy();

    // Verify task shortcut updates Prompt Input & Refinement Preview
    fireEvent.click(screen.getByRole("button", { name: /analyze a document/i }));
    const promptArea = screen.getByLabelText(/ai workspace prompt input/i) as HTMLTextAreaElement;
    expect(promptArea.value).toMatch(/summarize our q4 product research interviews/i);

    // Verify Prompt Coach tabs & Requirement edit cycle
    fireEvent.click(screen.getByRole("tab", { name: /structure/i }));
    expect(screen.getByText(/1\. goal & domain/i)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /edit project type/i }));
    expect(screen.getByText("Full-Stack SaaS MVP")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /use this prompt/i }));
    expect(screen.getByRole("button", { name: /prompt applied/i })).toBeTruthy();
  });
});
