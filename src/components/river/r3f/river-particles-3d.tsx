"use client";

import { useEffect, useRef } from "react";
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
  createRiverShaderUniforms,
  ensureRiverShaderUniforms,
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
  onFirstVisibleFrame?: () => void;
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
  onFirstVisibleFrame,
  onFrameMetrics,
}: RiverParticles3DProps) {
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
  const lutUploadedRef = useRef(false);
  const visibleFramesRef = useRef(0);
  const firstVisibleReportedRef = useRef(false);
  const hadActiveWakeRef = useRef(false);

  // Allocate & dispose GPU BufferGeometry exclusively inside useEffect (React 19 StrictMode safe)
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
    const wakePositions = wakeTrailRef.current.positions;
    const wakeVelocities = wakeTrailRef.current.velocities;
    const snap = controllerStateRef.current;
    const gp = RIVER_GLOBE_TIER_PROFILES[tier];

    const mat = new THREE.ShaderMaterial({
      vertexShader: RIVER_VERTEX_SHADER,
      fragmentShader: RIVER_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: themeMode === "dark" ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: createRiverShaderUniforms({
        lutTexture: tex,
        simTimeSec: snap.simTimeSec,
        flowOffset: flowOffsetRef.current,
        dpr: gl.getPixelRatio(),
        sizeScale: RIVER_3D_QUALITY_PRESETS[quality].pointSizeScale,
        breath: snap.ambientBreathFactor,
        isMobile: tier === "mobile",
        enableForeground: RIVER_3D_QUALITY_PRESETS[quality].enableForegroundLayer,
        formationProgress: snap.formationProgress,
        morphProgress: snap.morphProgress,
        globeRotation: snap.globeRotationRad,
        globePulse: snap.globePulseRad,
        globeCenterX: gp.centerWorldX,
        globeCenterY: gp.centerWorldY,
        globeRadius: gp.radiusWorld,
        globeAlphaScale: gp.globeAlphaScale,
        wakePositions,
        wakeVelocities,
        coreColor: palette.coreColor,
        sparkColor: palette.sparkColor,
        haloColor: palette.haloColor,
        themeAlpha: palette.alphaGain,
        isDark: themeMode === "dark",
      }),
    });
    materialRef.current = mat;

    // Re-upload LUT cleanly on WebGL context restore
    const canvasEl = gl.domElement;
    const handleRestore = () => {
      updateRiverLutTexture(tex, controllerStateRef.current.measurements, tier, themeMode);
      lastVersionRef.current = controllerStateRef.current.measurementsVersion;
      lutUploadedRef.current = true;
    };
    canvasEl.addEventListener("webglcontextrestored", handleRestore);

    updateRiverLutTexture(tex, snap.measurements, tier, themeMode);
    lastVersionRef.current = snap.measurementsVersion;
    lutUploadedRef.current = true;

    const pts = pointsRef.current;
    if (pts) {
      pts.material = mat;
      pts.visible = Boolean(geometryRef.current);
    }

    return () => {
      canvasEl.removeEventListener("webglcontextrestored", handleRestore);
      if (pts) pts.visible = false;
      lutUploadedRef.current = false;
      disposeRiverGpuResources(null, mat, tex);
      materialRef.current = null;
      lutTexRef.current = null;
    };
  }, [controllerStateRef, gl, quality, themeMode, tier]);

  useFrame((_, delta) => {
    const mat = materialRef.current;
    const tex = lutTexRef.current;
    if (!mat || !tex) return;

    const geo = geometryRef.current;
    const pts = pointsRef.current;
    if (!mat || !tex || !geo || !pts || !pts.visible) return;

    const t0 = performance.now();
    const snap = controllerStateRef.current;
    const safeDt = Math.min(0.032, Math.max(0.0005, delta));

    // Refresh GPU LUT only when DOM measurements / resize version changes
    if (lastVersionRef.current !== snap.measurementsVersion) {
      updateRiverLutTexture(tex, snap.measurements, tier, themeMode);
      lastVersionRef.current = snap.measurementsVersion;
    }

    if (!snap.prefersReducedMotion && !snap.isHidden && !snap.isBelowFooter) {
      const ambientFlow = Math.max(
        0.008,
        0.024 * (0.45 + 1.15 * snap.flowSpeedFactor) + 0.022 * snap.scrollFlowBias,
      );
      flowOffsetRef.current = (flowOffsetRef.current + ambientFlow * safeDt) % 1;
      ambientTimeRef.current += safeDt * (0.72 + 0.65 * snap.flowSpeedFactor);
    }

    const halfW = viewport.width * 0.5;
    const halfH = viewport.height * 0.5;

    // Update persistent 10-tap 3D spatial wake trail across active River flow
    let hasActiveWake = 0;
    if (snap.morphProgress >= 0.35) {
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

    const u = ensureRiverShaderUniforms(mat.uniforms, tex);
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
    u.uFormationProgress.value = snap.formationProgress;
    u.uMorphProgress.value = snap.morphProgress;
    u.uGlobeRotation.value = snap.globeRotationRad;
    u.uGlobePulse.value = snap.globePulseRad;
    (u.uGlobeCenter.value as THREE.Vector2).set(gp.centerWorldX, gp.centerWorldY);
    u.uGlobeRadius.value = gp.radiusWorld;
    u.uGlobeAlphaScale.value = gp.globeAlphaScale;
    const wakeVal = snap.prefersReducedMotion ? 0 : snap.pointerWake;
    if (wakeVal > 0 || u.uPointerWake.value !== 0) {
      (u.uPointerNdc.value as THREE.Vector2).set(
        snap.pointerNdcX,
        snap.pointerNdcY,
      );
      u.uPointerWake.value = wakeVal;
    }
    u.uHasActiveWake.value = hasActiveWake;

    // Re-point uniform arrays only while wake is active (or on the frame it clears)
    if (hasActiveWake === 1 || hadActiveWakeRef.current) {
      for (let k = 0; k < WAKE_TRAIL_SLOTS; k += 1) {
        (u.uWakePos.value as THREE.Vector4[])[k].copy(wakeTrailRef.current.positions[k]);
        (u.uWakeVel.value as THREE.Vector4[])[k].copy(wakeTrailRef.current.velocities[k]);
      }
      hadActiveWakeRef.current = hasActiveWake === 1;
    }

    if (onFrameMetrics) {
      onFrameMetrics(performance.now() - t0, count);
    }

    // Confirm genuine visible GPU readiness only once resized, uploaded, non-zero alpha, and >= 2 frames drawn
    if (!firstVisibleReportedRef.current && lutUploadedRef.current) {
      const ctx = gl.getContext();
      const hasContext = Boolean(ctx && !ctx.isContextLost());
      const resizedToViewport =
        size.width >= Math.max(280, Math.floor(snap.viewWidth * 0.7)) &&
        size.height >= Math.max(280, Math.floor(snap.viewHeight * 0.7));
      const hasVisibleAlpha = snap.morphProgress >= 1 || snap.formationProgress >= 0.22;
      if (hasContext && resizedToViewport && hasVisibleAlpha && geo.attributes.position.count > 0) {
        visibleFramesRef.current += 1;
        if (visibleFramesRef.current >= 2) {
          firstVisibleReportedRef.current = true;
          onFirstVisibleFrame?.();
        }
      }
    }
  });

  return <points ref={pointsRef} visible={false} frustumCulled={false} />;
}
