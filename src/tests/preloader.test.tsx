import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NexoraProviders } from "@/components/providers/nexora-providers";
import { NexoraPreloader } from "@/components/river/nexora-preloader";
import {
  createPreloaderSession,
  isPreloaderReadyToReveal,
  PRELOADER_MAX_WAIT_MS,
  PRELOADER_REVEAL_TRANSITION_MS,
} from "@/components/river/preloader-controller";
import { resetSpaIntroCompletionForTests } from "@/components/river/river-provider";

describe("Phase 11 Preloader Controller & UI", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetSpaIntroCompletionForTests();
  });

  afterEach(() => {
    vi.useRealTimers();
    resetSpaIntroCompletionForTests();
  });

  it("enforces unique sessionId, monotonic progress, and stale-callback rejection", () => {
    const s1 = createPreloaderSession();
    const s2 = createPreloaderSession();

    expect(s1.sessionId).not.toBe(s2.sessionId);
    expect(s1.getState().progressPct).toBe(18);

    // Monotonic progress: advance to 76%, then attempt to regress to 30%
    s1.advanceProgress(76, "RIVER_FIRST_FRAME");
    expect(s1.getState().progressPct).toBe(76);
    s1.advanceProgress(30, "PAGE_RENDERING");
    expect(s1.getState().progressPct).toBe(76);

    // Stale sessionId is rejected
    const rejected = s1.updateSignals({ domReady: true }, "stale-session-id");
    expect(rejected).toBe(false);

    // Bound callback becomes a no-op after dispose (StrictMode safety)
    const spy = vi.fn();
    const bound = s1.bindCallback(spy);
    s1.dispose();
    bound();
    expect(spy).not.toHaveBeenCalled();
    expect(s1.updateSignals({ fontsReady: true })).toBe(false);

    // Session 2 remains unaffected
    expect(s2.isSessionActive()).toBe(true);
    s2.dispose();
  });

  it("arms only a single defensive timeout and reveals cleanly on timeout", () => {
    const session = createPreloaderSession();
    const onDismissed = vi.fn();

    session.armDefensiveTimeout(
      PRELOADER_MAX_WAIT_MS,
      onDismissed,
      PRELOADER_REVEAL_TRANSITION_MS,
    );
    // Second arm call must be a no-op
    session.armDefensiveTimeout(100, onDismissed, 50);

    vi.advanceTimersByTime(200);
    expect(session.getState().timedOut).toBe(false);
    expect(session.getState().fadingOut).toBe(false);

    vi.advanceTimersByTime(PRELOADER_MAX_WAIT_MS - 200);
    expect(session.getState().timedOut).toBe(true);
    expect(session.getState().phase).toBe("FALLBACK_RECOVERY");
    expect(session.getState().progressPct).toBe(100);
    expect(session.getState().fadingOut).toBe(true);
    expect(onDismissed).not.toHaveBeenCalled();

    vi.advanceTimersByTime(PRELOADER_REVEAL_TRANSITION_MS);
    expect(session.getState().dismissed).toBe(true);
    expect(session.getState().phase).toBe("PAGE_REVEALED");
    expect(onDismissed).toHaveBeenCalledTimes(1);

    session.dispose();
  });

  it("requires GLOBE_ACTIVE (or active river), >=2 visible frames, DOM, and fonts before revealing", () => {
    const session = createPreloaderSession();
    expect(isPreloaderReadyToReveal(session.getState())).toBe(false);

    session.updateSignals({
      domReady: true,
      fontsReady: true,
      threeChunkLoaded: true,
      firstVisibleFrame: true,
      riverLifecycle: "GLOBE_FORMING",
    });
    expect(isPreloaderReadyToReveal(session.getState())).toBe(false);

    session.updateSignals({ riverLifecycle: "GLOBE_ACTIVE" });
    expect(isPreloaderReadyToReveal(session.getState())).toBe(true);
    expect(session.getState().progressPct).toBe(100);

    session.dispose();
  });

  it("renders modern NexoraPreloader with 4 stages, <noscript> hide, and zero <canvas>", () => {
    const html = renderToString(
      <NexoraPreloader
        phase="RIVER_INITIALIZING"
        progressPct={76}
        fadingOut={false}
      />,
    );

    expect(html).toContain('data-nexora-preloader="visible"');
    expect(html).toContain("z-[90]");
    expect(html).toContain("<noscript>");
    expect(html).toContain("NEXORA");
    expect(html).toContain("Adaptive AI Workspace");
    expect(html).toContain("Preparing your workspace");
    expect(html).toContain("Initializing the intelligence stream");
    expect(html).toContain("76");
    expect(html).toContain("Core Systems");
    expect(html).toContain("AI Engine");
    expect(html).toContain("Workspace");
    expect(html).toContain("Finalizing");
    expect(html).not.toContain("<canvas");
  });

  it("Phase 15: renders NexoraProviders children and FloatingChatbot immediately interactive without inert preloader blocking", () => {
    const { container } = render(
      <NexoraProviders>
        <main>Hero Content</main>
      </NexoraProviders>,
    );

    const appShell = container.querySelector("[data-nexora-app-shell]");
    const chatbotShell = container.querySelector("[data-nexora-chatbot-shell]");

    expect(appShell).not.toBeNull();
    expect(chatbotShell).not.toBeNull();
    expect(appShell?.hasAttribute("inert")).toBe(false);
    expect(chatbotShell?.hasAttribute("inert")).toBe(false);
    expect(document.querySelector("[data-nexora-preloader]")).toBeNull();
  });
});
