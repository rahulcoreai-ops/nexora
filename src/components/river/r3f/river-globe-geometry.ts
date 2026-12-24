import { seededUnit } from "@/components/river/river-particle-pool";
import type { RiverViewportTier } from "@/components/river/river-stage-config";

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export interface RiverGlobeProfile {
  radiusWorld: number;
  centerWorldX: number;
  centerWorldY: number;
  cameraZ: number;
  globeAlphaScale: number;
}

export const RIVER_GLOBE_TIER_PROFILES: Record<RiverViewportTier, RiverGlobeProfile> = {
  desktop: {
    radiusWorld: 0.94,
    centerWorldX: -1.62,
    centerWorldY: 2.28,
    cameraZ: 9.8,
    globeAlphaScale: 0.80,
  },
  tablet: {
    radiusWorld: 1.08,
    centerWorldX: 2.15,
    centerWorldY: 2.02,
    cameraZ: 10.1,
    globeAlphaScale: 0.74,
  },
  mobile: {
    radiusWorld: 0.62,
    centerWorldX: 1.44,
    centerWorldY: 3.68,
    cameraZ: 10.4,
    globeAlphaScale: 0.76,
  },
};

export interface RiverGlobePoint {
  x: number;
  y: number;
  z: number;
  seed: number;
}

/**
 * Computes a deterministic, organic multi-layer 3D Globe source coordinate for particle `index`
 * on the unit sphere (scaled by `RIVER_GLOBE_TIER_PROFILES[tier].radiusWorld` in the shader).
 */
export function computeGlobePoint(
  index: number,
  totalCount: number,
  layerId: number,
): RiverGlobePoint {
  const safeCount = Math.max(1, totalCount);
  const rA = seededUnit(index, 11);
  const rB = seededUnit(index, 12);
  const rC = seededUnit(index, 13);
  const rD = seededUnit(index, 14);

  // Crisp 21st.dev-inspired Fibonacci sphere distribution with subtle organic variation
  const u = (index + 0.5) / safeCount;
  const py = Math.max(-1, Math.min(1, 1 - 2 * u));
  const radialSq = Math.max(0, 1 - py * py);
  const sinTheta = Math.sqrt(radialSq);

  const phi = index * GOLDEN_ANGLE + (rC - 0.5) * 0.04;
  const px = Math.cos(phi) * sinTheta;
  const pz = Math.sin(phi) * sinTheta;

  // Tight architectural shell radii: crisp dotted surface + subtle depth layers
  let radius = 0.992 + (rA - 0.5) * 0.024;
  if (layerId === 1) {
    // Secondary inner-shell dots for crisp 3D hemisphere depth
    radius = 0.94 + rB * 0.055;
  } else if (layerId === 2) {
    // Foreground subtle orbital nodes just outside primary dotted shell
    radius = 1.04 + rC * 0.06;
  } else if (layerId === 3) {
    // Accent chartreuse sparks seated cleanly on the spherical mantle
    radius = 1.0 + rA * 0.018;
  } else if (layerId === 4) {
    // Atmospheric Mist anchors glowing softly inside the core
    radius = 0.35 + rB * 0.22;
  }

  // Deterministic formation & morph stagger seed [0..1], biased lightly from bottom->top so unwinding sweeps cleanly
  const verticalBias = (1 - (py * 0.5 + 0.5)) * 0.55;
  const seed = Math.max(0, Math.min(1, verticalBias + rD * 0.45));

  return {
    x: px * radius,
    y: py * radius,
    z: pz * radius,
    seed,
  };
}

/**
 * Populates preallocated Float32Array xyz source positions and morph stagger seeds for all particles.
 */
export function populateGlobeAttributes(
  positionsOut: Float32Array,
  globeSeedOut: Float32Array,
  layerArray: Float32Array,
  count: number,
): void {
  for (let i = 0; i < count; i += 1) {
    const pt = computeGlobePoint(i, count, layerArray[i] ?? 0);
    const o = i * 3;
    positionsOut[o] = pt.x;
    positionsOut[o + 1] = pt.y;
    positionsOut[o + 2] = pt.z;
    globeSeedOut[i] = pt.seed;
  }
}
