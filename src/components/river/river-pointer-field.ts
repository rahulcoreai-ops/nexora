export interface PointerFieldState {
  finePointer: boolean;
  active: boolean;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  wakeEnergy: number;
}

export interface PointerDeflection {
  dx: number;
  dy: number;
}

export const POINTER_FIELD_RADIUS = 148;
export const POINTER_MAX_DISPLACEMENT = 18;

export function createPointerFieldState(): PointerFieldState {
  return {
    finePointer: false,
    active: false,
    x: -1000,
    y: -1000,
    targetX: -1000,
    targetY: -1000,
    vx: 0,
    vy: 0,
    wakeEnergy: 0,
  };
}

/**
 * Smoothly advances interpolated pointer coordinates, velocity, and wake decay.
 * Runs in-place without heap allocation.
 */
export function stepPointerField(state: PointerFieldState, dtSec: number): void {
  const safeDt = Math.max(0.001, Math.min(0.05, dtSec));

  if (!state.finePointer) {
    state.active = false;
    state.wakeEnergy = 0;
    state.vx = 0;
    state.vy = 0;
    return;
  }

  if (state.active) {
    const prevX = state.x;
    const prevY = state.y;

    // If pointer just became active from offscreen, snap gently to avoid cross-screen whip.
    if (prevX < -500 || prevY < -500) {
      state.x = state.targetX;
      state.y = state.targetY;
      state.vx = 0;
      state.vy = 0;
      state.wakeEnergy = Math.min(1, state.wakeEnergy + 0.35);
      return;
    }

    const lerp = 1 - Math.exp(-safeDt * 11);
    state.x += (state.targetX - state.x) * lerp;
    state.y += (state.targetY - state.y) * lerp;

    const instVx = (state.x - prevX) / safeDt;
    const instVy = (state.y - prevY) / safeDt;
    const velLerp = 1 - Math.exp(-safeDt * 8);
    state.vx += (instVx - state.vx) * velLerp;
    state.vy += (instVy - state.vy) * velLerp;

    const speed = Math.hypot(state.vx, state.vy);
    const targetEnergy = Math.min(1, 0.35 + speed / 900);
    state.wakeEnergy += (targetEnergy - state.wakeEnergy) * (1 - Math.exp(-safeDt * 6));
  } else {
    state.vx *= Math.exp(-safeDt * 5);
    state.vy *= Math.exp(-safeDt * 5);
    state.wakeEnergy *= Math.exp(-safeDt * 3.2);
    if (state.wakeEnergy < 0.005) {
      state.wakeEnergy = 0;
    }
  }
}

/**
 * Computes bounded laminar water-parting deflection around a fine pointer.
 * Strictly capped and muted in Pricing (pointerInfluence === 0) and coarse-pointer modes.
 */
export function computePointerDeflection(
  screenX: number,
  screenY: number,
  pointerInfluence: number,
  state: PointerFieldState,
  out: PointerDeflection,
): void {
  out.dx = 0;
  out.dy = 0;

  if (
    !state.finePointer ||
    state.wakeEnergy <= 0.01 ||
    pointerInfluence <= 0.02
  ) {
    return;
  }

  const rx = screenX - state.x;
  const ry = screenY - state.y;
  const distSq = rx * rx + ry * ry;
  const radiusSq = POINTER_FIELD_RADIUS * POINTER_FIELD_RADIUS;

  if (distSq <= 0.25 || distSq >= radiusSq) {
    return;
  }

  const dist = Math.sqrt(distSq);
  const normDist = dist / POINTER_FIELD_RADIUS;
  // Smooth raised-cosine envelope: 1 at center, 0 at radius boundary (C1 smooth).
  const envelope = 0.5 * (1 + Math.cos(Math.PI * normDist));
  const nx = rx / dist;
  const ny = ry / dist;

  // Radial gentle parting + subtle tangential wake curl from pointer motion.
  const radialPush = envelope * 13 * state.wakeEnergy * pointerInfluence;
  const speed = Math.min(1000, Math.hypot(state.vx, state.vy));
  const wakeScale = (speed / 1000) * envelope * 6.5 * pointerInfluence;
  const tangentX = -ny;
  const tangentY = nx;
  const swirlSign = state.vx * ny - state.vy * nx >= 0 ? 1 : -1;

  let dx = nx * radialPush + tangentX * wakeScale * swirlSign;
  let dy = ny * radialPush * 0.65 + tangentY * wakeScale * swirlSign * 0.65;

  const maxDisp = POINTER_MAX_DISPLACEMENT * Math.min(1, Math.max(0, pointerInfluence));
  const mag = Math.hypot(dx, dy);
  if (mag > maxDisp && mag > 1e-6) {
    const clampScale = maxDisp / mag;
    dx *= clampScale;
    dy *= clampScale;
  }

  out.dx = dx;
  out.dy = dy;
}
