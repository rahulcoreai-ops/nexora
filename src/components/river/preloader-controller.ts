import type { RiverLifecycleStateId } from "@/components/river/river-loading-controller";

export type NexoraPreloaderPhase =
  | "PRELOADER_VISIBLE"
  | "PAGE_RENDERING"
  | "CRITICAL_ASSETS_LOADING"
  | "RIVER_INITIALIZING"
  | "RIVER_FIRST_FRAME"
  | "RIVER_ACTIVE"
  | "READY_TO_REVEAL"
  | "PAGE_REVEALED"
  | "FALLBACK_RECOVERY"
  | "REDUCED_MOTION_READY";

export interface PreloaderReadinessSignals {
  domReady: boolean;
  fontsReady: boolean;
  threeChunkLoaded: boolean;
  riverLifecycle: RiverLifecycleStateId | null;
  firstVisibleFrame: boolean;
}

export interface PreloaderSessionState {
  readonly sessionId: string;
  phase: NexoraPreloaderPhase;
  progressPct: number;
  fadingOut: boolean;
  dismissed: boolean;
  timedOut: boolean;
  disposed: boolean;
  signals: PreloaderReadinessSignals;
}

export interface PreloaderSessionOptions {
  initialProgressPct?: number;
  initialPhase?: NexoraPreloaderPhase;
  skipImmediately?: boolean;
}

export const PRELOADER_REVEAL_TRANSITION_MS = 380;
export const PRELOADER_MAX_WAIT_MS = 4500;

let nextSessionCounter = 0;

export function createPreloaderSessionId(): string {
  nextSessionCounter += 1;
  return `nexora-preloader-${nextSessionCounter}`;
}

export function clampPreloaderProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function computeMonotonicProgress(
  currentPct: number,
  incomingPct: number,
): number {
  return Math.max(
    clampPreloaderProgress(currentPct),
    clampPreloaderProgress(incomingPct),
  );
}

export function isRiverLifecycleRevealReady(
  lifecycle: RiverLifecycleStateId | null,
): boolean {
  return (
    lifecycle === "GLOBE_ACTIVE" ||
    lifecycle === "READY_TO_MORPH" ||
    lifecycle === "MORPHING_TO_RIVER" ||
    lifecycle === "RIVER_ACTIVE"
  );
}

export function isPreloaderReadyToReveal(
  state: PreloaderSessionState,
): boolean {
  if (state.dismissed) return true;
  if (state.timedOut) return true;
  const { signals } = state;
  return (
    signals.domReady &&
    signals.fontsReady &&
    signals.firstVisibleFrame &&
    isRiverLifecycleRevealReady(signals.riverLifecycle)
  );
}

function deriveProgressAndPhase(signals: PreloaderReadinessSignals): {
  progressPct: number;
  phase: NexoraPreloaderPhase;
} {
  let pct = 18;
  let phase: NexoraPreloaderPhase = "PAGE_RENDERING";

  if (signals.domReady) {
    pct = 28;
  }
  if (signals.fontsReady) {
    pct += 14; // 42
    phase = "CRITICAL_ASSETS_LOADING";
  }
  if (signals.threeChunkLoaded) {
    pct += 20; // 62
    phase = "RIVER_INITIALIZING";
  }
  if (signals.firstVisibleFrame) {
    pct = Math.max(pct, 84);
    phase = "RIVER_FIRST_FRAME";
  }
  if (
    signals.firstVisibleFrame &&
    isRiverLifecycleRevealReady(signals.riverLifecycle)
  ) {
    pct = signals.domReady && signals.fontsReady ? 100 : 92;
    phase =
      signals.domReady && signals.fontsReady
        ? "READY_TO_REVEAL"
        : "RIVER_ACTIVE";
  }

  return { progressPct: pct, phase };
}

export type PreloaderStateListener = (state: PreloaderSessionState) => void;

/**
 * Single-source-of-truth loading session controller for the NEXORA preloader.
 * Enforces unique session IDs, monotonic progress, stale-callback rejection,
 * React StrictMode safety, and a single defensive reveal timeout.
 */
export class PreloaderSessionController {
  private state: PreloaderSessionState;
  private listeners = new Set<PreloaderStateListener>();
  private defensiveTimer: ReturnType<typeof setTimeout> | null = null;
  private dismissTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(options: PreloaderSessionOptions = {}) {
    const skip = Boolean(options.skipImmediately);
    const initialPct = clampPreloaderProgress(
      options.initialProgressPct ?? (skip ? 100 : 18),
    );
    this.state = {
      sessionId: createPreloaderSessionId(),
      phase: options.initialPhase ?? (skip ? "PAGE_REVEALED" : "PAGE_RENDERING"),
      progressPct: initialPct,
      fadingOut: false,
      dismissed: skip,
      timedOut: false,
      disposed: false,
      signals: {
        domReady: skip,
        fontsReady: skip,
        threeChunkLoaded: skip,
        riverLifecycle: skip ? "RIVER_ACTIVE" : null,
        firstVisibleFrame: skip,
      },
    };
  }

  get sessionId(): string {
    return this.state.sessionId;
  }

  getState(): PreloaderSessionState {
    return this.state;
  }

  subscribe(listener: PreloaderStateListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  isSessionActive(callerSessionId?: string): boolean {
    if (this.state.disposed) return false;
    if (
      callerSessionId !== undefined &&
      callerSessionId !== this.state.sessionId
    ) {
      return false;
    }
    return true;
  }

  /**
   * Wraps an async callback so it becomes a no-op if the session is disposed
   * or superseded by a newer sessionId.
   */
  bindCallback<Args extends unknown[]>(
    fn: (...args: Args) => void,
  ): (...args: Args) => void {
    const boundSessionId = this.state.sessionId;
    return (...args: Args) => {
      if (!this.isSessionActive(boundSessionId)) return;
      fn(...args);
    };
  }

  updateSignals(
    patch: Partial<PreloaderReadinessSignals>,
    callerSessionId?: string,
  ): boolean {
    if (!this.isSessionActive(callerSessionId)) return false;
    if (this.state.dismissed) return false;

    const nextSignals: PreloaderReadinessSignals = {
      ...this.state.signals,
      ...patch,
    };

    const derived = deriveProgressAndPhase(nextSignals);
    const nextProgress = computeMonotonicProgress(
      this.state.progressPct,
      derived.progressPct,
    );

    const nextPhase = this.state.timedOut
      ? "FALLBACK_RECOVERY"
      : this.state.fadingOut
        ? this.state.phase
        : derived.phase;

    this.state = {
      ...this.state,
      signals: nextSignals,
      progressPct: nextProgress,
      phase: nextPhase,
    };
    this.emit();
    return true;
  }

  advanceProgress(
    incomingPct: number,
    phase?: NexoraPreloaderPhase,
    callerSessionId?: string,
  ): boolean {
    if (!this.isSessionActive(callerSessionId)) return false;
    if (this.state.dismissed) return false;

    this.state = {
      ...this.state,
      progressPct: computeMonotonicProgress(
        this.state.progressPct,
        incomingPct,
      ),
      phase: phase ?? this.state.phase,
    };
    this.emit();
    return true;
  }

  armDefensiveTimeout(
    timeoutMs: number = PRELOADER_MAX_WAIT_MS,
    onRevealDismissed?: () => void,
    revealDurationMs: number = PRELOADER_REVEAL_TRANSITION_MS,
  ): void {
    if (
      this.state.disposed ||
      this.state.dismissed ||
      this.state.fadingOut ||
      this.defensiveTimer !== null
    ) {
      return;
    }

    const boundSessionId = this.state.sessionId;
    this.defensiveTimer = setTimeout(() => {
      this.defensiveTimer = null;
      if (!this.isSessionActive(boundSessionId)) return;
      if (this.state.dismissed || this.state.fadingOut) return;

      this.state = {
        ...this.state,
        timedOut: true,
        progressPct: 100,
        phase: "FALLBACK_RECOVERY",
      };
      this.emit();
      this.startReveal(revealDurationMs, onRevealDismissed, boundSessionId);
    }, timeoutMs);
  }

  startReveal(
    revealDurationMs: number = PRELOADER_REVEAL_TRANSITION_MS,
    onDismissed?: () => void,
    callerSessionId?: string,
  ): boolean {
    if (!this.isSessionActive(callerSessionId)) return false;
    if (this.state.dismissed || this.state.fadingOut) return false;

    this.clearDefensiveTimer();

    const boundSessionId = this.state.sessionId;
    this.state = {
      ...this.state,
      fadingOut: true,
      progressPct: 100,
      phase: this.state.timedOut ? "FALLBACK_RECOVERY" : "READY_TO_REVEAL",
    };
    this.emit();

    this.dismissTimer = setTimeout(() => {
      this.dismissTimer = null;
      if (!this.isSessionActive(boundSessionId)) return;
      this.state = {
        ...this.state,
        fadingOut: false,
        dismissed: true,
        progressPct: 100,
        phase: "PAGE_REVEALED",
      };
      this.emit();
      onDismissed?.();
    }, revealDurationMs);

    return true;
  }

  dismissImmediately(callerSessionId?: string): boolean {
    if (!this.isSessionActive(callerSessionId)) return false;
    this.clearTimers();
    this.state = {
      ...this.state,
      fadingOut: false,
      dismissed: true,
      progressPct: 100,
      phase: "PAGE_REVEALED",
    };
    this.emit();
    return true;
  }

  dispose(): void {
    if (this.state.disposed) return;
    this.clearTimers();
    this.state = {
      ...this.state,
      disposed: true,
    };
    this.listeners.clear();
  }

  private clearDefensiveTimer(): void {
    if (this.defensiveTimer !== null) {
      clearTimeout(this.defensiveTimer);
      this.defensiveTimer = null;
    }
  }

  private clearTimers(): void {
    this.clearDefensiveTimer();
    if (this.dismissTimer !== null) {
      clearTimeout(this.dismissTimer);
      this.dismissTimer = null;
    }
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }
}

export function createPreloaderSession(
  options?: PreloaderSessionOptions,
): PreloaderSessionController {
  return new PreloaderSessionController(options);
}
