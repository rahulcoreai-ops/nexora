export type RiverStageId =
  | "hero"
  | "distribution"
  | "convergence"
  | "application"
  | "experimentation"
  | "clarity"
  | "continuation";

export type RiverViewportTier = "desktop" | "tablet" | "mobile";

export type RiverThemeMode = "dark" | "light";

export interface StageThemeVisualSettings {
  /** Relative alpha scale for particles/strokes in this theme (0..1). */
  glowGain: number;
  /** Balance toward bright accent spark vs muted surface halo (0..1). */
  accentMix: number;
  /** Maximum stroke contrast multiplier to keep underlying text legible. */
  maxContrast: number;
}

export interface RiverStageDefinition {
  id: RiverStageId;
  label: string;
  anchorId: string;
  /** Default normalized vertical start in [0, 1] prior to DOM ResizeObserver calibration. */
  yStart: number;
  /** Default normalized vertical end in [0, 1] prior to DOM ResizeObserver calibration. */
  yEnd: number;
  /** Primary trunk normalized X position (0 = left edge, 1 = right edge). */
  centerX: number;
  /** Branch channel count per responsive viewport tier. */
  branchesByTier: Record<RiverViewportTier, number>;
  /** Normalized lateral ribbon spread around trunk center. */
  flowWidth: number;
  /** Base stream opacity multiplier (strictly restrained in Clarity / Pricing). */
  opacityMultiplier: number;
  /** Longitudinal particle speed multiplier relative to baseline laminar velocity. */
  speedMultiplier: number;
  /** Relative pool emission weight for this stage (0..1.5). */
  densityMultiplier: number;
  /** Fine-pointer magnetic deflection weight (0 disables pointer perturbation). */
  pointerInfluence: number;
  /** Theme-specific visual emphasis derived on top of active CSS tokens. */
  themeSettings: Record<RiverThemeMode, StageThemeVisualSettings>;
}

/** Strict upper opacity caps to guarantee Pricing & Footer legibility. */
export const CLARITY_MAX_OPACITY_MULTIPLIER = 0.1;

export const RIVER_STAGE_CONFIGS: readonly RiverStageDefinition[] = [
  {
    id: "hero",
    label: "Hero: The Source",
    anchorId: "top",
    yStart: 0.0,
    yEnd: 0.14,
    centerX: 0.42,
    branchesByTier: { desktop: 1, tablet: 1, mobile: 1 },
    flowWidth: 0.14,
    opacityMultiplier: 0.72,
    speedMultiplier: 0.85,
    densityMultiplier: 1.05,
    pointerInfluence: 0.75,
    themeSettings: {
      dark: { glowGain: 0.94, accentMix: 0.9, maxContrast: 0.74 },
      light: { glowGain: 0.5, accentMix: 0.7, maxContrast: 0.34 },
    },
  },
  {
    id: "distribution",
    label: "How NEXORA Works: Distribution",
    anchorId: "how-it-works",
    yStart: 0.14,
    yEnd: 0.3,
    centerX: 0.5,
    branchesByTier: { desktop: 4, tablet: 2, mobile: 1 },
    flowWidth: 0.68,
    opacityMultiplier: 0.74,
    speedMultiplier: 0.95,
    densityMultiplier: 1.15,
    pointerInfluence: 0.55,
    themeSettings: {
      dark: { glowGain: 0.95, accentMix: 0.92, maxContrast: 0.76 },
      light: { glowGain: 0.52, accentMix: 0.72, maxContrast: 0.38 },
    },
  },
  {
    id: "convergence",
    label: "Adaptive Intelligence: Convergence",
    anchorId: "adaptive-intelligence",
    yStart: 0.3,
    yEnd: 0.44,
    centerX: 0.5,
    branchesByTier: { desktop: 1, tablet: 1, mobile: 1 },
    flowWidth: 0.1,
    opacityMultiplier: 0.54,
    speedMultiplier: 0.8,
    densityMultiplier: 0.85,
    pointerInfluence: 0.4,
    themeSettings: {
      dark: { glowGain: 0.78, accentMix: 0.8, maxContrast: 0.6 },
      light: { glowGain: 0.42, accentMix: 0.62, maxContrast: 0.3 },
    },
  },
  {
    id: "application",
    label: "Workspace, Academy & Devices: Application",
    anchorId: "workspace",
    yStart: 0.44,
    yEnd: 0.66,
    centerX: 0.5,
    branchesByTier: { desktop: 2, tablet: 2, mobile: 1 },
    flowWidth: 0.44,
    opacityMultiplier: 0.44,
    speedMultiplier: 0.78,
    densityMultiplier: 0.8,
    pointerInfluence: 0.3,
    themeSettings: {
      dark: { glowGain: 0.68, accentMix: 0.74, maxContrast: 0.52 },
      light: { glowGain: 0.36, accentMix: 0.56, maxContrast: 0.25 },
    },
  },
  {
    id: "experimentation",
    label: "Playground: Experimentation",
    anchorId: "playground",
    yStart: 0.66,
    yEnd: 0.8,
    centerX: 0.5,
    branchesByTier: { desktop: 3, tablet: 2, mobile: 1 },
    flowWidth: 0.52,
    opacityMultiplier: 0.56,
    speedMultiplier: 1.05,
    densityMultiplier: 0.9,
    pointerInfluence: 0.85,
    themeSettings: {
      dark: { glowGain: 0.82, accentMix: 0.86, maxContrast: 0.62 },
      light: { glowGain: 0.44, accentMix: 0.64, maxContrast: 0.32 },
    },
  },
  {
    id: "clarity",
    label: "Pricing: Clarity",
    anchorId: "pricing",
    yStart: 0.8,
    yEnd: 0.91,
    centerX: 0.5,
    branchesByTier: { desktop: 1, tablet: 1, mobile: 1 },
    flowWidth: 0.03,
    opacityMultiplier: 0.08,
    speedMultiplier: 0.45,
    densityMultiplier: 0.22,
    pointerInfluence: 0.0,
    themeSettings: {
      dark: { glowGain: 0.16, accentMix: 0.45, maxContrast: 0.1 },
      light: { glowGain: 0.1, accentMix: 0.4, maxContrast: 0.07 },
    },
  },
  {
    id: "continuation",
    label: "Final CTA: Continuation",
    anchorId: "get-started",
    yStart: 0.91,
    yEnd: 1.0,
    centerX: 0.5,
    branchesByTier: { desktop: 1, tablet: 1, mobile: 1 },
    flowWidth: 0.34,
    opacityMultiplier: 0.34,
    speedMultiplier: 0.55,
    densityMultiplier: 0.45,
    pointerInfluence: 0.15,
    themeSettings: {
      dark: { glowGain: 0.52, accentMix: 0.72, maxContrast: 0.38 },
      light: { glowGain: 0.28, accentMix: 0.54, maxContrast: 0.2 },
    },
  },
] as const;

export const RIVER_STAGE_BY_ID: Record<RiverStageId, RiverStageDefinition> = {
  hero: RIVER_STAGE_CONFIGS[0],
  distribution: RIVER_STAGE_CONFIGS[1],
  convergence: RIVER_STAGE_CONFIGS[2],
  application: RIVER_STAGE_CONFIGS[3],
  experimentation: RIVER_STAGE_CONFIGS[4],
  clarity: RIVER_STAGE_CONFIGS[5],
  continuation: RIVER_STAGE_CONFIGS[6],
};

export function resolveViewportTier(viewportWidth: number): RiverViewportTier {
  if (!Number.isFinite(viewportWidth) || viewportWidth < 768) {
    return "mobile";
  }
  if (viewportWidth < 1024) {
    return "tablet";
  }
  return "desktop";
}

export function getRiverStageConfig(id: RiverStageId): RiverStageDefinition {
  return RIVER_STAGE_BY_ID[id];
}
