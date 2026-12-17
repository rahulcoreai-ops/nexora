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
    radiusWorld: 1.06,
    centerWorldX: -2.26,
    centerWorldY: 2.62,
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
    radiusWorld: 0.80,
    centerWorldX: 1.24,
    centerWorldY: 3.12,
    cameraZ: 10.4,
    globeAlphaScale: 0.78,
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

  // Uniform Fibonacci sphere base with organic azimuthal drift to avoid mechanical grid cadence
  const u = (index + 0.35 + rA * 0.3) / safeCount;
  let py = Math.max(-1, Math.min(1, 1 - 2 * u));
  const radialSq = Math.max(0, 1 - py * py);
  const sinTheta = Math.sqrt(radialSq);

  const filamentWave = Math.sin(index * 0.13 + rB * 6.28318) * 0.22;
  const phi = index * GOLDEN_ANGLE + filamentWave + (rC - 0.5) * 0.38;

  let px = Math.cos(phi) * sinTheta;
  let pz = Math.sin(phi) * sinTheta;

  // Gentle organic latitude condensation along a 23-deg tilted neural equator for Core & Spark
  if ((layerId === 0 || layerId === 3) && rD < 0.38) {
    const tilt = 0.4; // ~23 deg
    const ry = py * Math.cos(tilt) - pz * Math.sin(tilt);
    const rz = py * Math.sin(tilt) + pz * Math.cos(tilt);
    const pinchedY = ry * 0.52;
    const len = Math.max(1e-4, Math.hypot(px, pinchedY, rz));
    px /= len;
    py = (pinchedY * Math.cos(-tilt) - rz * Math.sin(-tilt)) / len;
    pz = (pinchedY * Math.sin(-tilt) + rz * Math.cos(-tilt)) / len;
    const normLen = Math.max(1e-4, Math.hypot(px, py, pz));
    px /= normLen;
    py /= normLen;
    pz /= normLen;
  }

  // Layer-specific depth shell radius
  let radius = 0.96 + (rA - 0.5) * 0.11;
  if (layerId === 1) {
    // Secondary swirling inner + outer meridian depth
    radius = 0.72 + rB * 0.36;
  } else if (layerId === 2) {
    // Foreground subtle orbital nodes outside primary shell
    radius = 1.07 + rC * 0.18;
  } else if (layerId === 3) {
    // Accent sparks riding along the crisp luminous mantle
    radius = 0.97 + rA * 0.09;
  } else if (layerId === 4) {
    // Atmospheric Mist anchors glowing soft volumetric interior
    radius = 0.22 + rB * 0.38;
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
