import * as THREE from "three";

export const WAKE_TRAIL_SLOTS = 10;
export const WAKE_LIFETIME_SEC = 1.15;

export interface RiverWakeTrailState {
  /** xyz = worldX, worldY, worldZ(0); w = remaining strength [0..1]. */
  readonly positions: THREE.Vector4[];
  /** xy = normalized direction; z = speed scalar; w = age in seconds. */
  readonly velocities: THREE.Vector4[];
  writeCursor: number;
  lastSampleX: number;
  lastSampleY: number;
  timeSinceLastEmit: number;
}

export function createWakeTrailState(): RiverWakeTrailState {
  const positions: THREE.Vector4[] = [];
  const velocities: THREE.Vector4[] = [];
  for (let i = 0; i < WAKE_TRAIL_SLOTS; i += 1) {
    positions.push(new THREE.Vector4(-999, -999, 0, 0));
    velocities.push(new THREE.Vector4(0, 0, 0, WAKE_LIFETIME_SEC));
  }
  return {
    positions,
    velocities,
    writeCursor: 0,
    lastSampleX: -999,
    lastSampleY: -999,
    timeSinceLastEmit: 0,
  };
}

/**
 * Updates the pre-allocated ring buffer of persistent spatial wake impulses in place.
 * Zero heap allocations per frame.
 */
export function stepWakeTrail(
  state: RiverWakeTrailState,
  dtSec: number,
  pointerActive: boolean,
  pointerWorldX: number,
  pointerWorldY: number,
  pointerVx: number,
  pointerVy: number,
  pointerWake: number,
): void {
  const safeDt = Math.min(0.05, Math.max(0.0005, dtSec));
  state.timeSinceLastEmit += safeDt;

  // Age and exponentially decay existing wake impulses
  for (let i = 0; i < WAKE_TRAIL_SLOTS; i += 1) {
    const pos = state.positions[i];
    const vel = state.velocities[i];
    if (pos.w > 0.005) {
      vel.w += safeDt;
      pos.w *= Math.exp(-safeDt * 2.5);
      if (pos.w < 0.008 || vel.w >= WAKE_LIFETIME_SEC) {
        pos.w = 0;
      }
    } else {
      pos.w = 0;
    }
  }

  if (!pointerActive || pointerWake <= 0.02) {
    state.lastSampleX = -999;
    state.lastSampleY = -999;
    return;
  }

  const distMoved = Math.hypot(
    pointerWorldX - state.lastSampleX,
    pointerWorldY - state.lastSampleY,
  );

  // Emit a new persistent wake node along the pointer trajectory
  if (
    state.lastSampleX < -500 ||
    distMoved >= 0.28 ||
    state.timeSinceLastEmit >= 0.065
  ) {
    const idx = state.writeCursor % WAKE_TRAIL_SLOTS;
    state.writeCursor = (state.writeCursor + 1) % WAKE_TRAIL_SLOTS;
    state.lastSampleX = pointerWorldX;
    state.lastSampleY = pointerWorldY;
    state.timeSinceLastEmit = 0;

    const speed = Math.hypot(pointerVx, pointerVy);
    const inv = speed > 1e-4 ? 1 / speed : 0;
    const dirX = pointerVx * inv;
    const dirY = pointerVy * inv;
    const clampedSpeed = Math.min(1.0, speed / 3.5);

    state.positions[idx].set(
      pointerWorldX,
      pointerWorldY,
      0,
      Math.min(1.0, 0.45 + pointerWake * 0.55),
    );
    state.velocities[idx].set(dirX, dirY, clampedSpeed, 0);
  }
}
