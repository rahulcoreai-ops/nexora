import type { RiverStageId } from "@/components/river/river-stage-config";

export type RiverMotionStateId =
  | "ACTIVE_SCROLL"
  | "SECTION_TRANSITION"
  | "READING_IDLE"
  | "EXTENDED_IDLE"
  | "TAB_HIDDEN"
  | "REDUCED_MOTION";

export interface RiverMotionConfig {
  /** Idle duration before transitioning into calm READING_IDLE (ms). */
  readingIdleDelayMs: number;
  /** Longer dwell duration before transitioning into EXTENDED_IDLE (ms). */
  extendedIdleDelayMs: number;
  /** Minimum scroll pixel delta or velocity to classify as active scroll. */
  scrollVelocityThresholdPxSec: number;
  /** Drift multiplier while in READING_IDLE (~15-20% of normal drift). */
  readingSpeedFactor: number;
  /** Drift multiplier while in EXTENDED_IDLE (very calm ambient drift). */
  extendedSpeedFactor: number;
  /** Duration of SECTION_TRANSITION state after crossing a stage boundary (ms). */
  sectionTransitionHoldMs: number;
}

export const DEFAULT_RIVER_MOTION_CONFIG: RiverMotionConfig = {
  readingIdleDelayMs: 1800,
  extendedIdleDelayMs: 9500,
  scrollVelocityThresholdPxSec: 18,
  readingSpeedFactor: 0.17,
  extendedSpeedFactor: 0.06,
  sectionTransitionHoldMs: 550,
};

export interface RiverMotionState {
  state: RiverMotionStateId;
  lastScrollActivityMs: number;
  lastStageChangeMs: number;
  lastScrollY: number;
  activeStageId: RiverStageId;
  /** Smoothly damped flow speed multiplier (always >= 0 during active states). */
  flowSpeedFactor: number;
  /** Smoothly damped signed scroll velocity bias (-0.6..+1.8). */
  scrollFlowBias: number;
  /** Subtle luminance breathing scalar (0.88..1.05) modulated gently during extended idle. */
  ambientBreathFactor: number;
  /** Cumulative animation time in seconds (advances slower in idle states, never jumps). */
  simTimeSec: number;
}

export interface RiverMotionInputs {
  nowMs: number;
  dtSec: number;
  scrollY: number;
  velocityPxSec: number;
  dominantStageId: RiverStageId;
  isHidden: boolean;
  prefersReducedMotion: boolean;
}

export function createRiverMotionState(
  nowMs = 0,
  initialScrollY = 0,
  initialStageId: RiverStageId = "hero",
  config: RiverMotionConfig = DEFAULT_RIVER_MOTION_CONFIG,
): RiverMotionState {
  return {
    state: "READING_IDLE",
    lastScrollActivityMs: nowMs - config.readingIdleDelayMs,
    lastStageChangeMs: nowMs - config.sectionTransitionHoldMs - 1000,
    lastScrollY: initialScrollY,
    activeStageId: initialStageId,
    flowSpeedFactor: 0.68,
    scrollFlowBias: 0,
    ambientBreathFactor: 1,
    simTimeSec: 0,
  };
}

/**
 * Pure monotonic state machine governing attention-aware river motion.
 * Updates `state` in place with zero heap allocations per frame.
 */
export function stepRiverMotionState(
  machine: RiverMotionState,
  inputs: RiverMotionInputs,
  config: RiverMotionConfig = DEFAULT_RIVER_MOTION_CONFIG,
): RiverMotionStateId {
  const safeDt = Math.min(0.032, Math.max(0.0005, inputs.dtSec));

  if (inputs.prefersReducedMotion) {
    machine.state = "REDUCED_MOTION";
    machine.flowSpeedFactor = 0;
    machine.scrollFlowBias = 0;
    machine.ambientBreathFactor = 1;
    return machine.state;
  }

  if (inputs.isHidden) {
    machine.state = "TAB_HIDDEN";
    return machine.state;
  }

  const scrollDelta = Math.abs(inputs.scrollY - machine.lastScrollY);
  const absVel = Math.abs(inputs.velocityPxSec);
  const isActivelyScrolling =
    scrollDelta > 0.75 || absVel > config.scrollVelocityThresholdPxSec;

  if (isActivelyScrolling) {
    machine.lastScrollActivityMs = inputs.nowMs;
    machine.lastScrollY = inputs.scrollY;
  }

  if (inputs.dominantStageId !== machine.activeStageId) {
    machine.activeStageId = inputs.dominantStageId;
    if (isActivelyScrolling) {
      machine.lastStageChangeMs = inputs.nowMs;
    }
  }

  const idleElapsedMs = Math.max(0, inputs.nowMs - machine.lastScrollActivityMs);
  const inSectionTransition =
    inputs.nowMs - machine.lastStageChangeMs < config.sectionTransitionHoldMs;

  if (isActivelyScrolling) {
    machine.state = inSectionTransition ? "SECTION_TRANSITION" : "ACTIVE_SCROLL";
  } else if (inSectionTransition && idleElapsedMs < config.sectionTransitionHoldMs) {
    machine.state = "SECTION_TRANSITION";
  } else if (idleElapsedMs >= config.extendedIdleDelayMs) {
    machine.state = "EXTENDED_IDLE";
  } else if (idleElapsedMs >= config.readingIdleDelayMs) {
    machine.state = "READING_IDLE";
  } else {
    // Brief settle window right after scroll stops before entering READING_IDLE
    machine.state = "ACTIVE_SCROLL";
  }

  // Smooth exponential speed target (never snaps abruptly)
  let targetSpeed = 1.0;
  let targetScrollBias = 0;
  let targetBreath = 1.0;

  if (machine.state === "ACTIVE_SCROLL" || machine.state === "SECTION_TRANSITION") {
    const speedMag = Math.min(1.65, absVel * 0.00085);
    const signedDir = Math.max(-0.55, Math.min(0.85, inputs.velocityPxSec * 0.00032));
    targetSpeed = isActivelyScrolling ? 1.0 + speedMag * 0.45 : 0.48;
    targetScrollBias = signedDir;
  } else if (machine.state === "READING_IDLE") {
    targetSpeed = config.readingSpeedFactor;
    targetScrollBias = 0;
    targetBreath = 0.96 + 0.04 * Math.sin(inputs.nowMs * 0.0012);
  } else if (machine.state === "EXTENDED_IDLE") {
    targetSpeed = config.extendedSpeedFactor;
    targetScrollBias = 0;
    targetBreath = 0.88 + 0.08 * Math.sin(inputs.nowMs * 0.0008);
  }

  const speedLerp = 1 - Math.exp(-safeDt * (isActivelyScrolling ? 7.5 : 2.8));
  const biasLerp = 1 - Math.exp(-safeDt * 5.2);
  const breathLerp = 1 - Math.exp(-safeDt * 2.5);

  machine.flowSpeedFactor += (targetSpeed - machine.flowSpeedFactor) * speedLerp;
  machine.scrollFlowBias += (targetScrollBias - machine.scrollFlowBias) * biasLerp;
  machine.ambientBreathFactor += (targetBreath - machine.ambientBreathFactor) * breathLerp;
  machine.simTimeSec += safeDt * Math.max(0.05, machine.flowSpeedFactor);

  return machine.state;
}
