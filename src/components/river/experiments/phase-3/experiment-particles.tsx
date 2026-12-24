"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Phase3ExperimentParams } from "@/components/river/experiments/phase-3/experiment-config";
import {
  EXPERIMENT_FRAGMENT_SHADER,
  EXPERIMENT_VERTEX_SHADER,
  createExperimentShaderUniforms,
  ensureExperimentShaderUniforms,
} from "@/components/river/experiments/phase-3/experiment-river-shaders";
import { RIVER_GLOBE_TIER_PROFILES } from "@/components/river/r3f/river-globe-geometry";
import {
  RIVER_3D_THEME_PALETTES,
  createRiverLutTexture,
  createRiverParticleGeometry,
  disposeRiverGpuResources,
  updateRiverLutTexture,
} from "@/components/river/r3f/river-gpu-resources";
import {
  WAKE_TRAIL_SLOTS,
  createWakeTrailState,
  stepWakeTrail,
} from "@/components/river/r3f/river-wake-3d";
import type { RiverSharedControllerSnapshot } from "@/components/river/river-motion-controller";
import {
  RIVER_3D_QUALITY_PRESETS,
  resolveParticleCountForPreset,
  type River3DQualityPreset,
} from "@/components/river/river-section-config";
import { clamp01 } from "@/components/river/river-spline";
import type {
  RiverStageId,
  RiverViewportTier,
} from "@/components/river/river-stage-config";

export interface ExperimentParticlesProps {
  controllerStateRef: React.RefObject<RiverSharedControllerSnapshot>;
  paramsRef: React.RefObject<Phase3ExperimentParams>;
  stageLockRef: React.RefObject<"auto" | "globe" | "river">;
  quality: River3DQualityPreset["id"];
  tier: RiverViewportTier;
  themeMode: "dark" | "light";
  onFrameMetrics?: (jsMs: number, count: number) => void;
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

export function ExperimentParticles({
  controllerStateRef,
  paramsRef,
  stageLockRef,
  quality,
  tier,
  themeMode,
  onFrameMetrics,
}: ExperimentParticlesProps) {
  const { size, viewport, gl } = useThree();
  const preset = RIVER_3D_QUALITY_PRESETS[quality];
  const count = resolveParticleCountForPreset(quality, tier);

  const flowOffsetRef = useRef(0);
  const ambientTimeRef = useRef(0);
  const lastVersionRef = useRef(-1);
  const pointsRef = useRef<THREE.Points>(null);
  const geometryRef = useRef<THREE.BufferGeometry | null>(null);
  const lutTexRef = useRef<THREE.DataTexture | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const wakeTrailRef = useRef(createWakeTrailState());

  useEffect(() => {
    const geo = createRiverParticleGeometry(count);
    geometryRef.current = geo;
    const pts = pointsRef.current;
    if (pts) {
      pts.geometry = geo;
      pts.visible = Boolean(materialRef.current);
    }
    return () => {
      if (pts) pts.visible = false;
      geometryRef.current = null;
      disposeRiverGpuResources(geo, null, null);
    };
  }, [count]);

  useEffect(() => {
    const tex = createRiverLutTexture();
    lutTexRef.current = tex;

    const palette = RIVER_3D_THEME_PALETTES[themeMode];
    const snap = controllerStateRef.current;
    const gp = RIVER_GLOBE_TIER_PROFILES[tier];
    const p = paramsRef.current;

    const mat = new THREE.ShaderMaterial({
      vertexShader: EXPERIMENT_VERTEX_SHADER,
      fragmentShader: EXPERIMENT_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: themeMode === "dark" ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: createExperimentShaderUniforms({
        lutTexture: tex,
        simTimeSec: snap.simTimeSec,
        flowOffset: flowOffsetRef.current,
        dpr: gl.getPixelRatio(),
        sizeScale: preset.pointSizeScale,
        breath: snap.ambientBreathFactor,
        isMobile: tier === "mobile",
        enableForeground: preset.enableForegroundLayer,
        formationProgress: snap.formationProgress,
        morphProgress: snap.morphProgress,
        globeRotation: snap.globeRotationRad,
        globePulse: snap.globePulseRad,
        globeCenterX: gp.centerWorldX,
        globeCenterY: gp.centerWorldY,
        globeRadius: gp.radiusWorld,
        globeAlphaScale: gp.globeAlphaScale,
        wakePositions: wakeTrailRef.current.positions,
        wakeVelocities: wakeTrailRef.current.velocities,
        coreColor: palette.coreColor,
        sparkColor: palette.sparkColor,
        haloColor: palette.haloColor,
        themeAlpha: palette.alphaGain,
        isDark: themeMode === "dark",
        expWakeEnabled: p.wakeEnabled && p.experiment === "globe-wake",
        expWakeIntensity: p.wakeIntensity,
        expWakeRadiusScale: p.interactionRadiusScale,
        expSwirlStrength: p.swirlStrength,
        expCurlEnabled: p.experiment === "curl-flow",
        expCurlAmplitude: p.curlAmplitude,
      }),
    });
    materialRef.current = mat;

    updateRiverLutTexture(tex, snap.measurements, tier, themeMode);
    lastVersionRef.current = snap.measurementsVersion;

    const pts = pointsRef.current;
    if (pts) {
      pts.material = mat;
      pts.visible = Boolean(geometryRef.current);
    }

    return () => {
      if (pts) pts.visible = false;
      disposeRiverGpuResources(null, mat, tex);
      materialRef.current = null;
      lutTexRef.current = null;
    };
  }, [controllerStateRef, gl, paramsRef, preset.enableForegroundLayer, preset.pointSizeScale, themeMode, tier]);

  useFrame((_, delta) => {
    const mat = materialRef.current;
    const tex = lutTexRef.current;
    const geo = geometryRef.current;
    const pts = pointsRef.current;
    if (!mat || !tex || !geo || !pts || !pts.visible) return;

    const t0 = performance.now();
    const snap = controllerStateRef.current;
    const p = paramsRef.current;
    const lock = stageLockRef.current;
    const safeDt = Math.min(0.032, Math.max(0.0005, delta));

    if (lastVersionRef.current !== snap.measurementsVersion) {
      updateRiverLutTexture(tex, snap.measurements, tier, p.themeMode);
      lastVersionRef.current = snap.measurementsVersion;
    }

    if (!snap.prefersReducedMotion && !snap.isHidden) {
      const ambientFlow =
        0.024 * (0.45 + 1.15 * snap.flowSpeedFactor) + 0.038 * snap.scrollFlowBias;
      flowOffsetRef.current = (flowOffsetRef.current + ambientFlow * safeDt) % 1;
      ambientTimeRef.current += safeDt * (0.72 + 0.65 * snap.flowSpeedFactor);
    }

    const effectiveMorph =
      lock === "globe" ? 0 : lock === "river" ? 1 : snap.morphProgress;
    const effectiveFormation =
      lock === "globe" || lock === "river" ? 1 : snap.formationProgress;

    const halfW = viewport.width * 0.5;
    const halfH = viewport.height * 0.5;

    let hasActiveWake = 0;
    if (effectiveMorph >= 0.35) {
      stepWakeTrail(
        wakeTrailRef.current,
        safeDt,
        snap.pointerActive && !snap.prefersReducedMotion,
        snap.pointerNdcX * halfW,
        snap.pointerNdcY * halfH,
        (snap.pointerVx / Math.max(1, size.width)) * viewport.width,
        (-snap.pointerVy / Math.max(1, size.height)) * viewport.height,
        snap.pointerWake,
      );
      for (let k = 0; k < WAKE_TRAIL_SLOTS; k += 1) {
        if (wakeTrailRef.current.positions[k].w > 0.01) {
          hasActiveWake = 1;
          break;
        }
      }
    }

    const docH = Math.max(snap.docHeight, size.height, 1);
    const viewTopNorm = clamp01(snap.scrollY / docH);
    const viewSpanNorm = Math.max(0.04, size.height / docH);
    const gp = RIVER_GLOBE_TIER_PROFILES[tier];

    const u = ensureExperimentShaderUniforms(mat.uniforms, tex);
    u.uTime.value = snap.prefersReducedMotion ? snap.simTimeSec : ambientTimeRef.current;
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
    u.uFormationProgress.value = effectiveFormation;
    u.uMorphProgress.value = effectiveMorph;
    u.uGlobeRotation.value = snap.globeRotationRad;
    u.uGlobePulse.value = snap.globePulseRad;
    (u.uGlobeCenter.value as THREE.Vector2).set(gp.centerWorldX, gp.centerWorldY);
    u.uGlobeRadius.value = gp.radiusWorld;
    u.uGlobeAlphaScale.value = gp.globeAlphaScale;
    (u.uPointerNdc.value as THREE.Vector2).set(
      snap.pointerActive ? snap.pointerNdcX : 0,
      snap.pointerActive ? snap.pointerNdcY : 0,
    );
    u.uPointerWake.value = snap.prefersReducedMotion ? 0 : snap.pointerWake;
    u.uHasActiveWake.value = hasActiveWake;

    // Experimental controls
    u.uExpWakeEnabled.value =
      p.wakeEnabled && p.experiment === "globe-wake" && !snap.prefersReducedMotion
        ? 1
        : 0;
    u.uExpWakeIntensity.value = p.wakeIntensity;
    u.uExpWakeRadiusScale.value = p.interactionRadiusScale;
    u.uExpSwirlStrength.value = p.swirlStrength;
    u.uExpCurlEnabled.value = p.experiment === "curl-flow" ? 1 : 0;
    u.uExpCurlAmplitude.value = p.curlAmplitude;

    for (let k = 0; k < WAKE_TRAIL_SLOTS; k += 1) {
      (u.uWakePos.value as THREE.Vector4[])[k].copy(wakeTrailRef.current.positions[k]);
      (u.uWakeVel.value as THREE.Vector4[])[k].copy(wakeTrailRef.current.velocities[k]);
    }

    onFrameMetrics?.(performance.now() - t0, count);
  });

  return <points ref={pointsRef} visible={false} frustumCulled={false} />;
}
