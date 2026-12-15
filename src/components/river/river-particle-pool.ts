import { RIVER_ART_DIRECTION } from "@/components/river/river-art-direction";
import type { RiverViewportTier } from "@/components/river/river-stage-config";

export const LAYER_MICRO = 0; // A. Core Current
export const LAYER_MID = 1; // B. Secondary Braided Strands
export const LAYER_SPARK = 2; // C. Accent Particles
export const LAYER_MIST = 3; // D. Atmospheric Mist

export type RiverParticleLayer =
  | typeof LAYER_MICRO
  | typeof LAYER_MID
  | typeof LAYER_SPARK
  | typeof LAYER_MIST;

export const MAX_DOCUMENT_PARTICLES = RIVER_ART_DIRECTION.poolByTier.desktop;

export interface RiverParticlePool {
  readonly capacity: number;
  readonly yNorm: Float32Array;
  readonly slot: Uint8Array;
  readonly layer: Uint8Array;
  readonly strandNorm: Float32Array;
  readonly crossOffset: Float32Array;
  readonly phase: Float32Array;
  readonly size: Float32Array;
  readonly speedJitter: Float32Array;
  readonly baseAlpha: Float32Array;
  readonly clarityKeep: Float32Array;
  readonly tintVariant: Uint8Array;
  readonly wakeDx: Float32Array;
  readonly wakeDy: Float32Array;
}

/** Deterministic PRNG in [0, 1) for reproducible seeding across sessions & tests. */
export function seededUnit(index: number, salt: number): number {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Resolves active particle count across the document for a viewport tier
 * while adapting cleanly to lower-core devices without collapsing visual continuity.
 */
export function getActivePoolCount(
  tier: RiverViewportTier,
  hardwareConcurrency?: number,
): number {
  const cores =
    typeof hardwareConcurrency === "number"
      ? hardwareConcurrency
      : typeof navigator !== "undefined" && typeof navigator.hardwareConcurrency === "number"
        ? navigator.hardwareConcurrency
        : 8;
  const trim = cores <= 4 ? RIVER_ART_DIRECTION.lowCoreScale : 1;

  return Math.round(RIVER_ART_DIRECTION.poolByTier[tier] * trim);
}

function lerpRange(range: readonly [number, number], t: number): number {
  return range[0] + (range[1] - range[0]) * t;
}

/**
 * Allocates the full Structure-of-Arrays particle pool once per canvas lifecycle.
 * Uses deterministic sequential strand & slot assignment so Core Current particles
 * maintain even visual spacing with zero random clumping or gaps.
 */
export function createRiverParticlePool(
  capacity = MAX_DOCUMENT_PARTICLES,
): RiverParticlePool {
  const yNorm = new Float32Array(capacity);
  const slot = new Uint8Array(capacity);
  const layer = new Uint8Array(capacity);
  const strandNorm = new Float32Array(capacity);
  const crossOffset = new Float32Array(capacity);
  const phase = new Float32Array(capacity);
  const size = new Float32Array(capacity);
  const speedJitter = new Float32Array(capacity);
  const baseAlpha = new Float32Array(capacity);
  const clarityKeep = new Float32Array(capacity);
  const tintVariant = new Uint8Array(capacity);
  const wakeDx = new Float32Array(capacity);
  const wakeDy = new Float32Array(capacity);

  const dir = RIVER_ART_DIRECTION.layers;
  let coreSeq = 0;
  let secSeq = 0;

  for (let i = 0; i < capacity; i += 1) {
    const r1 = seededUnit(i, 1);
    const r3 = seededUnit(i, 3);
    const r4 = seededUnit(i, 4);
    const r5 = seededUnit(i, 5);
    const r6 = seededUnit(i, 6);
    const r7 = seededUnit(i, 7);

    // Tight stratified vertical placement so particles never clump or leave wide gaps
    yNorm[i] = (i + 0.3 + r1 * 0.4) / capacity;

    // Interleaved branch slot assignment
    slot[i] = i % 4;

    // Layer hierarchy:
    // ~65% A. Core Current, ~22% B. Secondary Braided Strands, ~8% C. Accent Sparks, ~5% D. Mist
    let particleLayer: RiverParticleLayer = LAYER_MICRO;
    if (i % 19 === 0) {
      particleLayer = LAYER_MIST;
    } else if (i % 13 === 4) {
      particleLayer = LAYER_SPARK;
    } else if (i % 4 === 1) {
      particleLayer = LAYER_MID;
    }
    layer[i] = particleLayer;

    // Deterministic sequential strandNorm so every filament receives uniform particle cadence
    if (particleLayer === LAYER_MICRO || particleLayer === LAYER_SPARK) {
      strandNorm[i] = ((coreSeq % 2) + 0.5) / 2;
      coreSeq += 1;
    } else if (particleLayer === LAYER_MID) {
      strandNorm[i] = ((secSeq % 4) + 0.5) / 4;
      secSeq += 1;
    } else {
      strandNorm[i] = 0.5;
    }

    const bell = (r3 + r4 + r5) / 3 - 0.5;
    crossOffset[i] = bell * (particleLayer === LAYER_MID ? 1.4 : 0.45);
    phase[i] = r6 * Math.PI * 2;
    clarityKeep[i] = r7;
    tintVariant[i] = r5 > 0.45 ? 1 : 0;

    const spec =
      particleLayer === LAYER_MICRO
        ? dir.core
        : particleLayer === LAYER_MID
          ? dir.secondary
          : particleLayer === LAYER_SPARK
            ? dir.accent
            : dir.mist;

    size[i] = lerpRange(spec.sizeRangePx, r4);
    speedJitter[i] = lerpRange(spec.speedRange, r1);
    baseAlpha[i] = lerpRange(spec.alphaRange, r3);
  }

  return {
    capacity,
    yNorm,
    slot,
    layer,
    strandNorm,
    crossOffset,
    phase,
    size,
    speedJitter,
    baseAlpha,
    clarityKeep,
    tintVariant,
    wakeDx,
    wakeDy,
  };
}
