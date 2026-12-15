import type { RiverThemeMode, RiverViewportTier } from "@/components/river/river-stage-config";

export interface ParticleLayerDirection {
  /** Base particle draw diameter range in CSS px [min, max]. */
  sizeRangePx: readonly [number, number];
  /** Base alpha range [min, max] before stage & theme scaling. */
  alphaRange: readonly [number, number];
  /** Speed jitter range [min, max] along normalized spine. */
  speedRange: readonly [number, number];
  /** Lateral scatter relative to local ribbon half-width. */
  scatterWeight: number;
}

export interface RiverArtDirectionConfig {
  poolByTier: Record<RiverViewportTier, number>;
  lowCoreScale: number;
  /** Core current + secondary braided strand counts by branch topology. */
  coreStrands: number;
  secondaryStrandsByBranch: {
    single: number;
    twin: number;
    multi: number;
    mobile: number;
  };
  /** Smooth harmonic wave frequencies along normalized document height. */
  wave: {
    primaryFreq: number;
    primaryTimeRate: number;
    secondaryFreq: number;
    secondaryTimeRate: number;
    coreSpreadRatio: number;
    coreWaveRatio: number;
    secondarySpreadRatio: number;
    secondaryWaveRatio: number;
  };
  themeLuminanceGain: Record<RiverThemeMode, number>;
  layers: {
    core: ParticleLayerDirection;
    secondary: ParticleLayerDirection;
    accent: ParticleLayerDirection;
    mist: ParticleLayerDirection;
  };
}

/**
 * Art-direction parameters for the River of Intelligence particle system.
 * Separates Core Current, Secondary Braided Strands, Accent Particles, and Atmospheric Mist.
 */
export const RIVER_ART_DIRECTION: RiverArtDirectionConfig = {
  poolByTier: {
    desktop: 6400,
    tablet: 2800,
    mobile: 1150,
  },
  lowCoreScale: 0.78,
  coreStrands: 2,
  secondaryStrandsByBranch: {
    single: 4,
    twin: 3,
    multi: 2,
    mobile: 2,
  },
  wave: {
    primaryFreq: 46,
    primaryTimeRate: 0.95,
    secondaryFreq: 22,
    secondaryTimeRate: 0.52,
    coreSpreadRatio: 0.18,
    coreWaveRatio: 0.24,
    secondarySpreadRatio: 0.58,
    secondaryWaveRatio: 0.42,
  },
  themeLuminanceGain: {
    dark: 1.48,
    light: 1.65,
  },
  layers: {
    // A. Core Current: dense, crisp, evenly spaced primary river stream
    core: {
      sizeRangePx: [4.2, 6.8],
      alphaRange: [0.74, 1.0],
      speedRange: [0.88, 1.16],
      scatterWeight: 0.055,
    },
    // B. Secondary Current: finer braided strands supporting volume & depth
    secondary: {
      sizeRangePx: [4.8, 11.5],
      alphaRange: [0.24, 0.5],
      speedRange: [0.68, 0.96],
      scatterWeight: 0.24,
    },
    // C. Accent Particles: sparse brighter highlights riding along the core current
    accent: {
      sizeRangePx: [7.8, 12.6],
      alphaRange: [0.8, 1.0],
      speedRange: [0.94, 1.24],
      scatterWeight: 0.05,
    },
    // D. Atmospheric Mist: restrained volumetric aura anchored behind the core spine
    mist: {
      sizeRangePx: [48, 78],
      alphaRange: [0.055, 0.1],
      speedRange: [0.6, 0.78],
      scatterWeight: 0.06,
    },
  },
};
