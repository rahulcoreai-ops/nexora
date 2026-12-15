"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  RIVER_GLOBE_TIER_PROFILES,
} from "@/components/river/r3f/river-globe-geometry";
import {
  RIVER_3D_THEME_PALETTES,
  createRiverLutTexture,
  createRiverParticleGeometry,
  disposeRiverGpuResources,
  updateRiverLutTexture,
} from "@/components/river/r3f/river-gpu-resources";
import {
  RIVER_FRAGMENT_SHADER,
  RIVER_VERTEX_SHADER,
} from "@/components/river/r3f/river-shaders";
import {
  createWakeTrailState,
  stepWakeTrail,
  WAKE_TRAIL_SLOTS,
} from "@/components/river/r3f/river-wake-3d";
import type { RiverSharedControllerSnapshot } from "@/components/river/river-motion-controller";
import {
  RIVER_3D_QUALITY_PRESETS,
  resolveParticleCountForPreset,
  type River3DQualityPreset,
} from "@/components/river/river-section-config";
import type {
  RiverStageId,
  RiverThemeMode,
  RiverViewportTier,
} from "@/components/river/river-stage-config";
import { clamp01 } from "@/components/river/river-spline";

export interface RiverParticles3DProps {
  controllerStateRef: React.RefObject<RiverSharedControllerSnapshot>;
  quality: River3DQualityPreset["id"];
  tier: RiverViewportTier;
  themeMode: RiverThemeMode;
  onFrameMetrics?: (jsUpdateMs: number, particleCount: number) => void;
}

function stageCodeOf(id: RiverStageId | null): number {
  switch (id) {
    case "hero":
      return 0;
    case "distribution":
      return 1;
    case "convergence":
      return 2;
    case "application":
      return 3;
    case "experimentation":
      return 4;
    case "clarity":
      return 5;
    case "continuation":
      return 6;
    default:
      return 99;
  }
}

export function RiverParticles3D({
  controllerStateRef,
  quality,
  tier,
  themeMode,
  onFrameMetrics,
}: RiverParticles3DProps) {
  const { size, viewport, gl } = useThree();
  const preset = RIVER_3D_QUALITY_PRESETS[quality];
  const count = resolveParticleCountForPreset(quality, tier);

  const flowOffsetRef = useRef(0);
  const lastVersionRef = useRef(-1);
  const pointsRef = useRef<THREE.Points>(null);
  const lutTexRef = useRef<THREE.DataTexture | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const wakeTrailRef = useRef(createWakeTrailState());

  const geometry = useMemo(() => createRiverParticleGeometry(count), [count]);

  useEffect(() => {
    const tex = createRiverLutTexture();
    lutTexRef.current = tex;

    const palette = RIVER_3D_THEME_PALETTES[themeMode];
    const wakePositions = wakeTrailRef.current.positions;
    const wakeVelocities = wakeTrailRef.current.velocities;

    const mat = new THREE.ShaderMaterial({
      vertexShader: RIVER_VERTEX_SHADER,
      fragmentShader: RIVER_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: themeMode === "dark" ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {
        uSplineLut: { value: tex },
        uTime: { value: 0 },
        uFlowOffset: { value: 0 },
        uViewTopNorm: { value: 0 },
        uViewSpanNorm: { value: 0.14 },
        uDpr: { value: 1 },
        uSizeScale: { value: 1 },
        uWorldHalfW: { value: 5 },
        uWorldHalfH: { value: 3.8 },
        uBreath: { value: 1 },
        uPulseStageCode: { value: 99 },
        uPulseIntensity: { value: 0 },
        uIsMobile: { value: 0 },
        uEnableForeground: { value: 1 },
        uFormationProgress: { value: 1 },
        uMorphProgress: { value: 1 },
        uGlobeRotation: { value: 0 },
        uGlobePulse: { value: 0 },
        uGlobeCenter: { value: new THREE.Vector2(0, 0) },
        uGlobeRadius: { value: 2.0 },
        uGlobeAlphaScale: { value: 0.9 },
        uWakePos: { value: wakePositions },
        uWakeVel: { value: wakeVelocities },
        uCoreColor: { value: new THREE.Color(palette.coreColor) },
        uSparkColor: { value: new THREE.Color(palette.sparkColor) },
        uHaloColor: { value: new THREE.Color(palette.haloColor) },
        uThemeAlpha: { value: palette.alphaGain },
        uIsDark: { value: themeMode === "dark" ? 1 : 0 },
      },
    });
    materialRef.current = mat;
    if (pointsRef.current) {
      pointsRef.current.material = mat;
    }

    const snap = controllerStateRef.current;
    updateRiverLutTexture(tex, snap.measurements, tier, themeMode);
    lastVersionRef.current = snap.measurementsVersion;

    return () => {
      disposeRiverGpuResources(null, mat, tex);
      materialRef.current = null;
      lutTexRef.current = null;
    };
  }, [controllerStateRef, themeMode, tier]);

  useEffect(() => {
    return () => {
      disposeRiverGpuResources(geometry, null, null);
    };
  }, [geometry]);

  useFrame((_, delta) => {
    const mat = materialRef.current;
    const tex = lutTexRef.current;
    if (!mat || !tex) return;

    const t0 = performance.now();
    const snap = controllerStateRef.current;
    const safeDt = Math.min(0.032, Math.max(0.0005, delta));

    // Refresh GPU LUT only when DOM measurements / resize version changes
    if (lastVersionRef.current !== snap.measurementsVersion) {
      updateRiverLutTexture(tex, snap.measurements, tier, themeMode);
      lastVersionRef.current = snap.measurementsVersion;
    }

    if (!snap.prefersReducedMotion && !snap.isHidden && !snap.isBelowFooter) {
      const rate = Math.max(0.03, snap.flowSpeedFactor + snap.scrollFlowBias);
      flowOffsetRef.current = (flowOffsetRef.current + 0.0135 * rate * safeDt) % 1;
    }

    const halfW = viewport.width * 0.5;
    const halfH = viewport.height * 0.5;

    // Update persistent 10-tap 3D spatial wake trail only once morph opens River wake zone
    if (snap.morphProgress >= 0.35) {
      stepWakeTrail(
        wakeTrailRef.current,
        safeDt,
        snap.pointerFine && snap.pointerActive && !snap.prefersReducedMotion,
        snap.pointerNdcX * halfW,
        snap.pointerNdcY * halfH,
        snap.pointerVx / Math.max(1, size.width) * viewport.width,
        -snap.pointerVy / Math.max(1, size.height) * viewport.height,
        snap.pointerWake,
      );
    }

    const docH = Math.max(snap.docHeight, size.height, 1);
    const viewTopNorm = clamp01(snap.scrollY / docH);
    const viewSpanNorm = Math.max(0.04, size.height / docH);
    const gp = RIVER_GLOBE_TIER_PROFILES[tier];

    const u = mat.uniforms;
    u.uTime.value = snap.simTimeSec;
    u.uFlowOffset.value = flowOffsetRef.current;
    u.uViewTopNorm.value = viewTopNorm;
    u.uViewSpanNorm.value = viewSpanNorm;
    u.uDpr.value = gl.getPixelRatio();
    u.uSizeScale.value = preset.pointSizeScale;
    u.uWorldHalfW.value = halfW;
    u.uWorldHalfH.value = halfH;
    u.uBreath.value = snap.ambientBreathFactor;
    u.uPulseStageCode.value = stageCodeOf(snap.pulseStageId);
    u.uPulseIntensity.value = snap.pulseIntensity;
    u.uIsMobile.value = tier === "mobile" ? 1 : 0;
    u.uEnableForeground.value = preset.enableForegroundLayer ? 1 : 0;
    u.uFormationProgress.value = snap.formationProgress;
    u.uMorphProgress.value = snap.morphProgress;
    u.uGlobeRotation.value = snap.globeRotationRad;
    u.uGlobePulse.value = snap.globePulseRad;
    (u.uGlobeCenter.value as THREE.Vector2).set(gp.centerWorldX, gp.centerWorldY);
    u.uGlobeRadius.value = gp.radiusWorld;
    u.uGlobeAlphaScale.value = gp.globeAlphaScale;

    // Re-point uniform arrays cleanly (zero new Vector4 allocations)
    for (let k = 0; k < WAKE_TRAIL_SLOTS; k += 1) {
      (u.uWakePos.value as THREE.Vector4[])[k].copy(wakeTrailRef.current.positions[k]);
      (u.uWakeVel.value as THREE.Vector4[])[k].copy(wakeTrailRef.current.velocities[k]);
    }

    if (onFrameMetrics) {
      onFrameMetrics(performance.now() - t0, count);
    }
  });

  return <points ref={pointsRef} geometry={geometry} frustumCulled={false} />;
}
