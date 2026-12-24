export const EXPERIMENT_A_GLOBE_WAKE_DEFAULTS = {
  interactionRadiusScale: 0.72,
  radialScale: 0.14,
  tangentialScale: 0.11,
  depthRippleScale: 0.08,
  maxDisplacementScale: 0.22,
  recoveryDecayRate: 3.1,
} as const;

export const GLSL_GLOBE_WAKE_BLOCK = /* glsl */ `
  if (uExpWakeEnabled > 0.5 && uPointerWake > 0.005) {
    vec2 ptrWorld = vec2(uPointerNdc.x * uWorldHalfW, uPointerNdc.y * uWorldHalfH);
    vec2 diff = gWorld.xy - ptrWorld;
    float dist = length(diff);
    float wakeRadius = max(0.05, uGlobeRadius * uExpWakeRadiusScale);
    if (dist > 0.002 && dist < wakeRadius) {
      float env = 0.5 * (1.0 + cos(3.14159 * dist / wakeRadius));
      vec2 dir = diff / dist;
      vec2 tang = vec2(-dir.y, dir.x);
      float str = env * uPointerWake * uExpWakeIntensity * (1.0 - isMist * 0.55);

      vec2 radialVec = dir * (0.14 * uGlobeRadius * str);
      vec2 tangVec = tang * (0.11 * uGlobeRadius * uExpSwirlStrength * str);
      vec2 combinedXY = radialVec + tangVec;

      float maxDisp = 0.22 * uGlobeRadius;
      float dispLen = length(combinedXY);
      if (dispLen > maxDisp) {
        combinedXY *= maxDisp / dispLen;
      }

      gWorld.xy += combinedXY;
      gWorld.z += sin(dist * 4.5 - uGlobePulse * 1.8) * (0.08 * uGlobeRadius * str);
      globeWaveBoost += env * uPointerWake * uExpWakeIntensity * 0.22 * (1.0 - isMist);
    }
  }
`;
