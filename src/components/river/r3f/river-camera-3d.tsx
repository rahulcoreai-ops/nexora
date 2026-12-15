"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RIVER_GLOBE_TIER_PROFILES } from "@/components/river/r3f/river-globe-geometry";
import type { RiverSharedControllerSnapshot } from "@/components/river/river-motion-controller";
import { RIVER_SECTION_3D_PROFILES } from "@/components/river/river-section-config";

export interface RiverCamera3DProps {
  controllerStateRef: React.RefObject<RiverSharedControllerSnapshot>;
}

/**
 * Section-aware 3D perspective camera with scroll-driven depth, subtle pointer parallax,
 * and zero per-frame allocations. Never moves HTML content or hijacks scroll.
 */
export function RiverCamera3D({ controllerStateRef }: RiverCamera3DProps) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 0, 10.2));
  const lookTarget = useRef(new THREE.Vector3(0, 0, 0));
  const smoothedSectionZ = useRef(0);
  const smoothedSectionX = useRef(0);

  useFrame((_, delta) => {
    const snap = controllerStateRef.current;
    const spatial = RIVER_SECTION_3D_PROFILES[snap.activeStageId];
    const isMobile = snap.tier === "mobile";
    const safeDt = Math.min(0.05, Math.max(0.001, delta));

    if (snap.prefersReducedMotion) {
      targetPos.current.set(
        isMobile ? 0 : spatial.cameraXBias * 0.5,
        (0.5 - snap.scrollProgress) * 1.1,
        10.2 + spatial.cameraZOffset,
      );
      lookTarget.current.set(0, (0.5 - snap.scrollProgress) * 0.9, 0);
      camera.position.copy(targetPos.current);
      camera.lookAt(lookTarget.current);
      return;
    }

    const sectionLerp = 1 - Math.exp(-safeDt * 3.2);
    smoothedSectionZ.current +=
      (spatial.cameraZOffset - smoothedSectionZ.current) * sectionLerp;
    smoothedSectionX.current +=
      ((isMobile ? 0 : spatial.cameraXBias) - smoothedSectionX.current) * sectionLerp;

    const parallaxScale = isMobile ? 0 : 1;
    const parallaxX = snap.pointerActive ? snap.pointerNdcX * 0.18 * parallaxScale : 0;
    const parallaxY = snap.pointerActive ? snap.pointerNdcY * 0.12 * parallaxScale : 0;

    const scrollPitchY = (0.5 - snap.scrollProgress) * (isMobile ? 0.65 : 1.35);

    const riverX = smoothedSectionX.current + parallaxX;
    const riverY = scrollPitchY + parallaxY;
    const riverZ = 10.2 + smoothedSectionZ.current;

    const riverLookX = smoothedSectionX.current * 0.25 + parallaxX * 0.18;
    const riverLookY = scrollPitchY * 0.82;

    const rawM = snap.morphProgress;
    const morphEase = rawM * rawM * (3 - 2 * rawM);

    if (morphEase < 0.999) {
      const gp = RIVER_GLOBE_TIER_PROFILES[snap.tier];
      const gx = gp.centerWorldX * 0.42 + parallaxX * 0.65;
      const gy = gp.centerWorldY * 0.45 + parallaxY * 0.65;
      const gz = gp.cameraZ;

      targetPos.current.set(
        gx + (riverX - gx) * morphEase,
        gy + (riverY - gy) * morphEase,
        gz + (riverZ - gz) * morphEase,
      );
      lookTarget.current.set(
        gp.centerWorldX * 0.28 * (1 - morphEase) + riverLookX * morphEase,
        gp.centerWorldY * 0.35 * (1 - morphEase) + riverLookY * morphEase,
        0,
      );
    } else {
      targetPos.current.set(riverX, riverY, riverZ);
      lookTarget.current.set(riverLookX, riverLookY, 0);
    }

    const camLerp = 1 - Math.exp(-safeDt * 6.0);
    camera.position.lerp(targetPos.current, camLerp);
    camera.lookAt(lookTarget.current);
  });

  return null;
}
