import {
  RIVER_STAGE_BY_ID,
  RIVER_STAGE_CONFIGS,
  type RiverStageDefinition,
  type RiverStageId,
  type RiverViewportTier,
} from "@/components/river/river-stage-config";

export interface RiverSection3DProfile {
  id: RiverStageId;
  /** Target Z-depth volume span in Three.js world units. */
  zDepthSpan: number;
  /** Subtle camera Z offset per section to deepen spatial convergence/expansion. */
  cameraZOffset: number;
  /** Subtle camera X drift for editorial section framing. */
  cameraXBias: number;
  /** Normalized Playground-style orbital eddy intensity [0..1]. */
  eddyStrength: number;
  /** Normalized Final CTA horizontal horizon flare [0..1]. */
  horizonFlare: number;
}

export const RIVER_SECTION_3D_PROFILES: Record<RiverStageId, RiverSection3DProfile> = {
  hero: {
    id: "hero",
    zDepthSpan: 1.35,
    cameraZOffset: 0.0,
    cameraXBias: -0.14,
    eddyStrength: 0.0,
    horizonFlare: 0.0,
  },
  distribution: {
    id: "distribution",
    zDepthSpan: 1.05,
    cameraZOffset: 0.25,
    cameraXBias: 0.0,
    eddyStrength: 0.0,
    horizonFlare: 0.0,
  },
  convergence: {
    id: "convergence",
    zDepthSpan: 0.72,
    cameraZOffset: -0.25,
    cameraXBias: 0.05,
    eddyStrength: 0.0,
    horizonFlare: 0.0,
  },
  application: {
    id: "application",
    zDepthSpan: 1.15,
    cameraZOffset: 0.12,
    cameraXBias: -0.06,
    eddyStrength: 0.0,
    horizonFlare: 0.0,
  },
  experimentation: {
    id: "experimentation",
    zDepthSpan: 1.25,
    cameraZOffset: 0.15,
    cameraXBias: 0.0,
    eddyStrength: 1.0,
    horizonFlare: 0.0,
  },
  clarity: {
    id: "clarity",
    zDepthSpan: 0.35,
    cameraZOffset: 0.35,
    cameraXBias: 0.0,
    eddyStrength: 0.0,
    horizonFlare: 0.0,
  },
  continuation: {
    id: "continuation",
    zDepthSpan: 1.45,
    cameraZOffset: 0.2,
    cameraXBias: 0.0,
    eddyStrength: 0.0,
    horizonFlare: 1.0,
  },
};

export interface River3DQualityPreset {
  id: "low" | "medium" | "high";
  label: string;
  desktopParticles: number;
  tabletParticles: number;
  mobileParticles: number;
  maxDpr: 1 | 1.25 | 1.5;
  pointSizeScale: number;
  enableForegroundLayer: boolean;
}

export const RIVER_3D_QUALITY_PRESETS: Record<
  River3DQualityPreset["id"],
  River3DQualityPreset
> = {
  low: {
    id: "low",
    label: "Low",
    desktopParticles: 3200,
    tabletParticles: 2400,
    mobileParticles: 1850,
    maxDpr: 1,
    pointSizeScale: 1.04,
    enableForegroundLayer: false,
  },
  medium: {
    id: "medium",
    label: "Medium",
    desktopParticles: 4800,
    tabletParticles: 3200,
    mobileParticles: 2300,
    maxDpr: 1.25,
    pointSizeScale: 1.0,
    enableForegroundLayer: true,
  },
  high: {
    id: "high",
    label: "High",
    desktopParticles: 6400,
    tabletParticles: 3800,
    mobileParticles: 2700,
    maxDpr: 1.5,
    pointSizeScale: 0.98,
    enableForegroundLayer: true,
  },
};

export function resolveParticleCountForPreset(
  presetId: River3DQualityPreset["id"],
  tier: RiverViewportTier,
  hardwareConcurrency?: number,
): number {
  const preset = RIVER_3D_QUALITY_PRESETS[presetId];
  const cores =
    typeof hardwareConcurrency === "number"
      ? hardwareConcurrency
      : typeof navigator !== "undefined" && typeof navigator.hardwareConcurrency === "number"
        ? navigator.hardwareConcurrency
        : 8;
  const trim = cores <= 4 ? 0.8 : 1;

  const base =
    tier === "mobile"
      ? preset.mobileParticles
      : tier === "tablet"
        ? preset.tabletParticles
        : preset.desktopParticles;
  return Math.round(base * trim);
}

export function getSectionStageAnd3DProfile(id: RiverStageId): {
  stage: RiverStageDefinition;
  spatial: RiverSection3DProfile;
} {
  return {
    stage: RIVER_STAGE_BY_ID[id],
    spatial: RIVER_SECTION_3D_PROFILES[id],
  };
}

export { RIVER_STAGE_CONFIGS };
