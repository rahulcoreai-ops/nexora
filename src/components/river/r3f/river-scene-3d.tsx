"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RiverCamera3D } from "@/components/river/r3f/river-camera-3d";
import { RiverGlobeRings } from "@/components/river/r3f/river-globe-rings";
import { RiverParticles3D } from "@/components/river/r3f/river-particles-3d";
import type { RiverSharedControllerSnapshot } from "@/components/river/river-motion-controller";
import type { River3DQualityPreset } from "@/components/river/river-section-config";
import type {
  RiverThemeMode,
  RiverViewportTier,
} from "@/components/river/river-stage-config";

export interface RiverScene3DProps {
  controllerStateRef: React.RefObject<RiverSharedControllerSnapshot>;
  stepFrame: (nowMs: number, deltaSec: number) => RiverSharedControllerSnapshot;
  markFirstFrameRendered: () => void;
  quality: River3DQualityPreset["id"];
  tier: RiverViewportTier;
  themeMode: RiverThemeMode;
  onRegisterInvalidate: (fn: () => void) => void;
  onFirstVisibleFrame?: () => void;
  onPerformanceDecline?: () => void;
  onFrameMetrics?: (jsUpdateMs: number, particleCount: number) => void;
}

export function RiverScene3D({
  controllerStateRef,
  stepFrame,
  markFirstFrameRendered,
  quality,
  tier,
  themeMode,
  onRegisterInvalidate,
  onFirstVisibleFrame,
  onPerformanceDecline,
  onFrameMetrics,
}: RiverScene3DProps) {
  const { invalidate } = useThree();
  const slowFramesRef = useRef(0);
  const hasDeclinedRef = useRef(false);
  const firstFrameMarkedRef = useRef(false);

  useEffect(() => {
    onRegisterInvalidate(invalidate);
  }, [invalidate, onRegisterInvalidate]);

  useFrame((_, delta) => {
    const snap = stepFrame(performance.now(), delta);
    if (!firstFrameMarkedRef.current) {
      firstFrameMarkedRef.current = true;
      markFirstFrameRendered();
    }

    // Lightweight adaptive quality monitor: step down only on sustained slow active frames
    if (
      onPerformanceDecline &&
      !hasDeclinedRef.current &&
      !snap.prefersReducedMotion &&
      !snap.isHidden &&
      snap.motionState === "ACTIVE_SCROLL"
    ) {
      if (delta > 0.032) {
        slowFramesRef.current += 1;
        if (slowFramesRef.current >= 40) {
          hasDeclinedRef.current = true;
          onPerformanceDecline();
        }
      } else {
        slowFramesRef.current = Math.max(0, slowFramesRef.current - 1);
      }
    }
  });

  return (
    <>
      <RiverCamera3D controllerStateRef={controllerStateRef} />
      <RiverGlobeRings
        controllerStateRef={controllerStateRef}
        tier={tier}
        themeMode={themeMode}
      />
      <RiverParticles3D
        controllerStateRef={controllerStateRef}
        quality={quality}
        tier={tier}
        themeMode={themeMode}
        onFirstVisibleFrame={onFirstVisibleFrame}
        onFrameMetrics={onFrameMetrics}
      />
    </>
  );
}
