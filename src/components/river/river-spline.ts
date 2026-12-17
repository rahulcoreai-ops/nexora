import {
  CLARITY_MAX_OPACITY_MULTIPLIER,
  RIVER_STAGE_CONFIGS,
  type RiverStageDefinition,
  type RiverStageId,
  type RiverThemeMode,
  type RiverViewportTier,
} from "@/components/river/river-stage-config";

export interface RiverLandmarkBand {
  id: RiverStageId;
  yStart: number;
  yEnd: number;
}

export interface RiverSamplePoint {
  x: number;
  y: number;
  branchIndex: number;
  activeBranches: number;
  opacity: number;
  speed: number;
  density: number;
  pointerInfluence: number;
  stageId: RiverStageId;
}

export interface RiverFieldProfile {
  y: number;
  dominantStageId: RiverStageId;
  centerX: number;
  flowWidth: number;
  opacityMultiplier: number;
  speedMultiplier: number;
  densityMultiplier: number;
  pointerInfluence: number;
  activeBranches: number;
  /** Theme visual blend scalar for glow/accent intensity. */
  themeGlowGain: number;
  themeAccentMix: number;
}

const CANONICAL_SLOT_COUNT = 4;

// Desktop 4-card center offsets matching `lg:grid-cols-4 gap-5` inside max-w-[1360px]
const DESKTOP_DISTRIBUTION_OFFSETS = [-0.34, -0.115, 0.115, 0.34] as const;
const TABLET_DISTRIBUTION_OFFSETS = [-0.22, -0.22, 0.22, 0.22] as const;
// Asymmetric editorial twin pathways across Workspace, Academy & Devices
const DESKTOP_APPLICATION_OFFSETS = [-0.24, -0.24, 0.16, 0.16] as const;
const DESKTOP_EXPERIMENT_OFFSETS = [-0.25, 0.0, 0.25, 0.0] as const;
const TABLET_EXPERIMENT_OFFSETS = [-0.18, -0.18, 0.18, 0.18] as const;

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (!Number.isFinite(x) || !Number.isFinite(edge0) || !Number.isFinite(edge1)) {
    return 0;
  }
  if (Math.abs(edge1 - edge0) < 1e-6) {
    return x >= edge1 ? 1 : 0;
  }
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Smooth bell envelope centered across [yStart, yEnd] with gentle ramp edges
 * so adjacent stages never exhibit step discontinuities.
 */
function stageBellWeight(
  y: number,
  yStart: number,
  yEnd: number,
  blendMargin = 0.04,
): number {
  const span = Math.max(0.02, yEnd - yStart);
  const ramp = Math.min(blendMargin, span * 0.45);
  const rise = smoothstep(yStart - ramp, yStart + ramp, y);
  const fall = 1 - smoothstep(yEnd - ramp, yEnd + ramp, y);
  return clamp01(rise * fall);
}

/**
 * Validates optional DOM-calibrated landmark bands or falls back to default stage layout.
 * Guarantees ordered, finite, gap-free intervals covering [0, 1].
 */
export function normalizeLandmarks(
  landmarks?: readonly RiverLandmarkBand[] | null,
): readonly RiverLandmarkBand[] {
  if (!landmarks || landmarks.length === 0) {
    return RIVER_STAGE_CONFIGS.map((cfg) => ({
      id: cfg.id,
      yStart: cfg.yStart,
      yEnd: cfg.yEnd,
    }));
  }

  const byId = new Map<RiverStageId, RiverLandmarkBand>();
  for (const band of landmarks) {
    if (
      band &&
      Number.isFinite(band.yStart) &&
      Number.isFinite(band.yEnd) &&
      band.yEnd > band.yStart
    ) {
      byId.set(band.id, {
        id: band.id,
        yStart: clamp01(band.yStart),
        yEnd: clamp01(band.yEnd),
      });
    }
  }

  const resolved: RiverLandmarkBand[] = [];
  let cursor = 0;

  for (let i = 0; i < RIVER_STAGE_CONFIGS.length; i += 1) {
    const fallback = RIVER_STAGE_CONFIGS[i];
    const candidate = byId.get(fallback.id);
    const isLast = i === RIVER_STAGE_CONFIGS.length - 1;

    const rawStart = candidate ? candidate.yStart : fallback.yStart;
    const rawEnd = candidate ? candidate.yEnd : fallback.yEnd;

    const safeStart = Math.max(cursor, clamp01(rawStart));
    const minEnd = Math.min(1, safeStart + 0.02);
    const safeEnd = isLast
      ? 1
      : Math.max(minEnd, Math.min(0.99, clamp01(rawEnd)));

    resolved.push({
      id: fallback.id,
      yStart: i === 0 ? 0 : safeStart,
      yEnd: safeEnd,
    });
    cursor = safeEnd;
  }

  return resolved;
}

function getBandForStage(
  bands: readonly RiverLandmarkBand[],
  stageId: RiverStageId,
): RiverLandmarkBand {
  return bands.find((b) => b.id === stageId) ?? bands[0];
}

function getNormalizedStageWeights(
  y: number,
  bands: readonly RiverLandmarkBand[],
): { weights: number[]; dominant: RiverStageDefinition } {
  const weights = RIVER_STAGE_CONFIGS.map((cfg, idx) => {
    const band = bands[idx] ?? cfg;
    const span = Math.max(0.02, band.yEnd - band.yStart);
    const mid = (band.yStart + band.yEnd) * 0.5;
    const sigma = span * 0.58;
    const dist = (y - mid) / sigma;
    return Math.exp(-0.5 * dist * dist);
  });

  let total = 0;
  let maxW = -1;
  let maxIdx = 0;
  for (let i = 0; i < weights.length; i += 1) {
    total += weights[i];
    if (weights[i] > maxW) {
      maxW = weights[i];
      maxIdx = i;
    }
  }

  const inv = total > 1e-8 ? 1 / total : 1;
  for (let i = 0; i < weights.length; i += 1) {
    weights[i] *= inv;
  }

  return {
    weights,
    dominant: RIVER_STAGE_CONFIGS[maxIdx],
  };
}

/**
 * Evaluates smooth continuous trunk horizontal position using cubic Hermite / Gaussian-blended
 * stage anchors plus organic hero entry curvature.
 */
export function evaluateTrunkCenterX(
  yNorm: number,
  tier: RiverViewportTier,
  bands: readonly RiverLandmarkBand[],
): number {
  const y = clamp01(yNorm);
  const heroBand = getBandForStage(bands, "hero");
  const { weights } = getNormalizedStageWeights(y, bands);

  let weightedX = 0;
  for (let i = 0; i < RIVER_STAGE_CONFIGS.length; i += 1) {
    weightedX += RIVER_STAGE_CONFIGS[i].centerX * weights[i];
  }

  // On mobile, preserve graceful S-curve flow across Hero while balancing text & workspace preview
  if (tier === "mobile") {
    weightedX = 0.5 + (weightedX - 0.5) * 0.62;
  } else if (tier === "tablet") {
    weightedX = 0.5 + (weightedX - 0.5) * 0.68;
  }

  // Reference-matched organic sweep across Hero:
  // Enters upper/left arc, sweeps behind Hero, and converges cleanly toward How NEXORA Works.
  const heroProgress = clamp01(
    (y - heroBand.yStart) / Math.max(0.02, heroBand.yEnd - heroBand.yStart),
  );
  const heroSweep =
    tier === "mobile"
      ? -Math.cos(heroProgress * Math.PI) * 0.14 +
        Math.sin(heroProgress * Math.PI) * 0.08
      : tier === "tablet"
        ? -Math.cos(heroProgress * Math.PI) * 0.16 +
          Math.sin(heroProgress * Math.PI) * 0.06
        : -Math.cos(heroProgress * Math.PI) * 0.19 +
          Math.sin(heroProgress * Math.PI) * 0.07;
  const heroEnvelope = 1 - smoothstep(heroBand.yEnd - 0.03, heroBand.yEnd + 0.07, y);

  // Braided S-curve through middle funnel (Adaptive -> Workspace -> Academy -> Playground)
  const midMeander =
    Math.sin(y * Math.PI * 3.5) * (tier === "mobile" ? 0.055 : 0.038);

  return clamp01(weightedX + heroSweep * heroEnvelope + midMeander);
}

/**
 * Computes lateral offset for a canonical stream slot (0..3) at normalized y.
 * Uses smooth bell envelopes so streams smoothly split (1 -> 4 -> 1 -> 2 -> 3 -> 1)
 * with zero sudden coordinate jumps.
 */
function evaluateBranchOffset(
  y: number,
  slotIndex: number,
  tier: RiverViewportTier,
  timeSec: number,
  bands: readonly RiverLandmarkBand[],
): number {
  const safeSlot = Math.abs(Math.trunc(slotIndex)) % CANONICAL_SLOT_COUNT;
  const safeTime = Number.isFinite(timeSec) ? timeSec : 0;

  if (tier === "mobile") {
    // Organic mobile braided ribbons: slot 0 anchors main trunk while slots 1..3 weave gracefully around it
    const distBand = getBandForStage(bands, "distribution");
    const appBand = getBandForStage(bands, "application");
    const expBand = getBandForStage(bands, "experimentation");
    const clarityBand = getBandForStage(bands, "clarity");
    const contBand = getBandForStage(bands, "continuation");

    const clarityDamp =
      1 - 0.85 * stageBellWeight(y, clarityBand.yStart, clarityBand.yEnd, 0.03);
    const braidWeights = [0.0, -0.105, 0.105, 0.045] as const;
    const braidEnvelope =
      0.32 +
      0.55 * stageBellWeight(y, distBand.yStart, distBand.yEnd, 0.05) +
      0.45 * stageBellWeight(y, appBand.yStart, appBand.yEnd, 0.05) +
      0.65 * stageBellWeight(y, expBand.yStart, expBand.yEnd, 0.05) +
      0.75 * smoothstep(contBand.yStart, contBand.yEnd, y);

    const dynamicWave =
      Math.sin(y * 12 + safeTime * 0.85 + safeSlot * 1.57) * 0.028;
    const slotBase = braidWeights[safeSlot] * braidEnvelope;
    return (slotBase + dynamicWave) * clarityDamp;
  }

  const distBand = getBandForStage(bands, "distribution");
  const appBand = getBandForStage(bands, "application");
  const expBand = getBandForStage(bands, "experimentation");
  const heroBand = getBandForStage(bands, "hero");
  const contBand = getBandForStage(bands, "continuation");

  const distWeight = stageBellWeight(y, distBand.yStart, distBand.yEnd, 0.055);
  const appWeight = stageBellWeight(y, appBand.yStart, appBand.yEnd, 0.055);
  const expWeight = stageBellWeight(y, expBand.yStart, expBand.yEnd, 0.05);
  const heroWeight = stageBellWeight(y, heroBand.yStart, heroBand.yEnd, 0.04);
  const contWeight = stageBellWeight(y, contBand.yStart, contBand.yEnd, 0.04);

  const distOffset =
    tier === "desktop"
      ? DESKTOP_DISTRIBUTION_OFFSETS[safeSlot]
      : TABLET_DISTRIBUTION_OFFSETS[safeSlot];

  const appOffset = DESKTOP_APPLICATION_OFFSETS[safeSlot];

  const expBase =
    tier === "desktop"
      ? DESKTOP_EXPERIMENT_OFFSETS[safeSlot]
      : TABLET_EXPERIMENT_OFFSETS[safeSlot];
  const clusterOrbit =
    Math.sin(safeTime * 1.1 + y * 14 + safeSlot * 1.57) * 0.028;
  const expOffset = expBase + clusterOrbit;

  const heroSpread = (safeSlot - 1.5) * (tier === "desktop" ? 0.022 : 0.015);
  const continuationSpread =
    (safeSlot - 1.5) *
    (tier === "desktop" ? 0.14 : 0.09) *
    smoothstep(contBand.yStart, contBand.yEnd, y);

  return (
    heroSpread * heroWeight +
    distOffset * distWeight +
    appOffset * appWeight +
    expOffset * expWeight +
    continuationSpread * contWeight
  );
}

/**
 * Evaluates blended stage field properties at normalized vertical coordinate y.
 */
export function evaluateFieldProfile(
  yNorm: number,
  tier: RiverViewportTier,
  themeMode: RiverThemeMode = "dark",
  rawLandmarks?: readonly RiverLandmarkBand[] | null,
): RiverFieldProfile {
  const y = clamp01(yNorm);
  const bands = normalizeLandmarks(rawLandmarks);
  const { weights, dominant } = getNormalizedStageWeights(y, bands);

  let flowWidth = 0;
  let opacityMultiplier = 0;
  let speedMultiplier = 0;
  let densityMultiplier = 0;
  let pointerInfluence = 0;
  let themeGlowGain = 0;
  let themeAccentMix = 0;

  for (let i = 0; i < RIVER_STAGE_CONFIGS.length; i += 1) {
    const cfg = RIVER_STAGE_CONFIGS[i];
    const w = weights[i];
    const themeTune = cfg.themeSettings[themeMode];

    flowWidth += cfg.flowWidth * w;
    opacityMultiplier += cfg.opacityMultiplier * w;
    speedMultiplier += cfg.speedMultiplier * w;
    densityMultiplier += cfg.densityMultiplier * w;
    pointerInfluence += cfg.pointerInfluence * w;
    themeGlowGain += themeTune.glowGain * w;
    themeAccentMix += themeTune.accentMix * w;
  }

  // Smoothly suppress Pricing (Clarity) band opacity, width, and pointer pull across [yStart, yEnd]
  const clarityCfg = RIVER_STAGE_CONFIGS[5];
  const clarityBand = getBandForStage(bands, "clarity");
  const clarityRamp = 0.045;
  const clarityRise = smoothstep(
    clarityBand.yStart - clarityRamp,
    clarityBand.yStart,
    y,
  );
  const clarityFall =
    1 - smoothstep(clarityBand.yEnd, clarityBand.yEnd + clarityRamp, y);
  const clarityEnvelope = clamp01(clarityRise * clarityFall);
  const clampedClarityOpacity = Math.min(
    opacityMultiplier,
    CLARITY_MAX_OPACITY_MULTIPLIER,
  );
  const clampedClarityWidth = Math.min(flowWidth, clarityCfg.flowWidth);
  opacityMultiplier =
    opacityMultiplier * (1 - clarityEnvelope) +
    clampedClarityOpacity * clarityEnvelope;
  flowWidth =
    flowWidth * (1 - clarityEnvelope) + clampedClarityWidth * clarityEnvelope;
  pointerInfluence *= 1 - clarityEnvelope;

  // Smoothly taper Continuation stage down to zero at page bottom before Footer
  const contBand = getBandForStage(bands, "continuation");
  const contSpan = Math.max(0.02, 1.0 - contBand.yStart);
  const bottomFade = 1 - smoothstep(contBand.yStart + contSpan * 0.45, 1.0, y);
  opacityMultiplier *= bottomFade;

  if (tier === "mobile") {
    flowWidth *= 0.7;
    pointerInfluence = 0;
  } else if (tier === "tablet") {
    flowWidth *= 0.72;
  }

  return {
    y,
    dominantStageId: dominant.id,
    centerX: evaluateTrunkCenterX(y, tier, bands),
    flowWidth,
    opacityMultiplier: clamp01(opacityMultiplier),
    speedMultiplier: Math.max(0.2, speedMultiplier),
    densityMultiplier: clamp01(densityMultiplier / 1.15),
    pointerInfluence: clamp01(pointerInfluence),
    activeBranches: dominant.branchesByTier[tier],
    themeGlowGain: clamp01(themeGlowGain),
    themeAccentMix: clamp01(themeAccentMix),
  };
}

/**
 * Computes exact normalized point (x, y) and stream kinematics for a given canonical branch slot (0..3).
 */
export function sampleRiverPoint(
  yNorm: number,
  branchSlot = 0,
  tier: RiverViewportTier = "desktop",
  timeSec = 0,
  themeMode: RiverThemeMode = "dark",
  rawLandmarks?: readonly RiverLandmarkBand[] | null,
): RiverSamplePoint {
  const y = clamp01(yNorm);
  const bands = normalizeLandmarks(rawLandmarks);
  const profile = evaluateFieldProfile(y, tier, themeMode, bands);
  const slot = Math.abs(Math.trunc(Number.isFinite(branchSlot) ? branchSlot : 0)) % CANONICAL_SLOT_COUNT;
  const offset = evaluateBranchOffset(y, slot, tier, timeSec, bands);

  return {
    x: clamp01(profile.centerX + offset),
    y,
    branchIndex: slot,
    activeBranches: profile.activeBranches,
    opacity: profile.opacityMultiplier,
    speed: profile.speedMultiplier,
    density: profile.densityMultiplier,
    pointerInfluence: profile.pointerInfluence,
    stageId: profile.dominantStageId,
  };
}

/**
 * Samples distinct active branch coordinates at normalized coordinate y for testing & SVG fallback path generation.
 */
export function sampleActiveBranches(
  yNorm: number,
  tier: RiverViewportTier = "desktop",
  timeSec = 0,
  themeMode: RiverThemeMode = "dark",
  rawLandmarks?: readonly RiverLandmarkBand[] | null,
): RiverSamplePoint[] {
  const y = clamp01(yNorm);
  const bands = normalizeLandmarks(rawLandmarks);
  const profile = evaluateFieldProfile(y, tier, themeMode, bands);
  const count = profile.activeBranches;

  const points: RiverSamplePoint[] = [];
  for (let i = 0; i < count; i += 1) {
    // Map active logical count across canonical slots cleanly (e.g., 2 pathways use slots 0 & 2)
    const mappedSlot =
      count === 1
        ? 0
        : count === 2
          ? i === 0
            ? 0
            : 2
          : i;
    points.push(sampleRiverPoint(y, mappedSlot, tier, timeSec, themeMode, bands));
  }
  return points;
}
