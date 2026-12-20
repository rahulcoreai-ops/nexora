export type DemoLifecycleState =
  | "idle"
  | "initializing"
  | "playing"
  | "completing"
  | "resetting"
  | "paused"
  | "interrupted"
  | "completed";

export const DEMO_TIMINGS = {
  initResetMs: 140,
  moveToScopeMs: 360,
  clickPulseMs: 280,
  moveToComposerMs: 380,
  typingStepMs: 85,
  typingStepsCount: 14,
  postTypingPauseMs: 220,
  moveToRunMs: 380,
  stageStepMs: 210,
  moveToCoachMs: 400,
  holdCoachMs: 440,
  moveToCompareMs: 420,
  completingHoldMs: 1750,
  resettingGapMs: 200,
} as const;

export interface DemoActivationConditions {
  inViewport: boolean;
  tabVisible: boolean;
  prefersReducedMotion: boolean;
  userTakenOver: boolean;
}

/**
 * Single source of truth determining whether the autonomous workspace cursor loop
 * is allowed to start or continue running.
 */
export function canRunAutomaticDemo(cond: DemoActivationConditions): boolean {
  return (
    cond.inViewport &&
    cond.tabVisible &&
    !cond.prefersReducedMotion &&
    !cond.userTakenOver
  );
}

/**
 * Cancellable timeout registry preventing orphaned timers, overlapping loops,
 * or stale closures across StrictMode, HMR, viewport exit, and tab switching.
 */
export class CancellableTimeline {
  private epoch = 0;
  private readonly timerIds = new Set<number>();

  get currentEpoch(): number {
    return this.epoch;
  }

  get activeTimerCount(): number {
    return this.timerIds.size;
  }

  beginNewRun(): number {
    this.cancelAll();
    this.epoch += 1;
    return this.epoch;
  }

  isActiveEpoch(token: number): boolean {
    return this.epoch === token;
  }

  cancelAll(): void {
    this.epoch += 1;
    if (typeof window !== "undefined") {
      for (const id of this.timerIds) {
        window.clearTimeout(id);
      }
    }
    this.timerIds.clear();
  }

  wait(delayMs: number, token: number): Promise<boolean> {
    if (this.epoch !== token) {
      return Promise.resolve(false);
    }
    return new Promise<boolean>((resolve) => {
      if (typeof window === "undefined") {
        resolve(false);
        return;
      }
      const id = window.setTimeout(() => {
        this.timerIds.delete(id);
        resolve(this.epoch === token);
      }, delayMs);
      this.timerIds.add(id);
    });
  }
}
