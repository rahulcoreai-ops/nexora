"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RIVER_GLOBE_TIER_PROFILES } from "@/components/river/r3f/river-globe-geometry";
import { RIVER_3D_THEME_PALETTES } from "@/components/river/r3f/river-gpu-resources";
import type { RiverSharedControllerSnapshot } from "@/components/river/river-motion-controller";
import type {
  RiverThemeMode,
  RiverViewportTier,
} from "@/components/river/river-stage-config";

export interface RiverGlobeRingsProps {
  controllerStateRef: React.RefObject<RiverSharedControllerSnapshot>;
  tier: RiverViewportTier;
  themeMode: RiverThemeMode;
}

/**
 * 21st.dev (@ln-dev7/components/globe, MIT) inspired faint inner depth sphere
 * and dual tilted orbital rings integrated inside NEXORA's single WebGL Canvas.
 * Rotates in lockstep with `globeRotationRad` and dissolves smoothly as
 * `morphProgress` transitions into the River of Intelligence.
 */
export function RiverGlobeRings({
  controllerStateRef,
  tier,
  themeMode,
}: RiverGlobeRingsProps) {
  const groupRef = useRef<THREE.Group>(null);
  const innerMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const primaryRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const secondaryRingMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const profile = RIVER_GLOBE_TIER_PROFILES[tier];
  const palette = RIVER_3D_THEME_PALETTES[themeMode];
  const r = profile.radiusWorld;

  const geometries = useMemo(() => {
    const innerSphere = new THREE.SphereGeometry(r * 0.985, 24, 24);
    const primaryRing = new THREE.TorusGeometry(r * 1.175, r * 0.0042, 8, 72);
    const secondaryRing = new THREE.TorusGeometry(r * 1.3, r * 0.0034, 8, 72);
    return { innerSphere, primaryRing, secondaryRing };
  }, [r]);

  useEffect(() => {
    return () => {
      geometries.innerSphere.dispose();
      geometries.primaryRing.dispose();
      geometries.secondaryRing.dispose();
    };
  }, [geometries]);

  useFrame(() => {
    const group = groupRef.current;
    const innerMat = innerMatRef.current;
    const primaryMat = primaryRingMatRef.current;
    const secondaryMat = secondaryRingMatRef.current;
    if (!group || !innerMat || !primaryMat || !secondaryMat) return;

    const snap = controllerStateRef.current;
    // Dissolve rings and inner depth sphere cleanly during Globe -> River morph
    const morphT = Math.max(0, Math.min(1, snap.morphProgress / 0.45));
    const fade = 1 - morphT * morphT * (3 - 2 * morphT);
    const formFade = Math.max(0, Math.min(1, snap.formationProgress));
    const visibilityAlpha = fade * formFade;

    if (visibilityAlpha <= 0.005) {
      group.visible = false;
      return;
    }

    group.visible = true;
    group.rotation.y = snap.globeRotationRad;

    const isDark = themeMode === "dark";
    innerMat.opacity = (isDark ? 0.055 : 0.04) * visibilityAlpha;
    primaryMat.opacity = (isDark ? 0.38 : 0.34) * visibilityAlpha;
    secondaryMat.opacity = (isDark ? 0.24 : 0.22) * visibilityAlpha;
  });

  return (
    <group
      position={[profile.centerWorldX, profile.centerWorldY, 0]}
      rotation={[0.4, 0, 0.15]}
    >
      <group ref={groupRef}>
        <mesh geometry={geometries.innerSphere}>
          <meshBasicMaterial
            ref={innerMatRef}
            color={palette.haloColor}
            transparent
            opacity={0.05}
            depthWrite={false}
          />
        </mesh>

        <mesh geometry={geometries.primaryRing} rotation={[Math.PI / 2, 0, 0]}>
          <meshBasicMaterial
            ref={primaryRingMatRef}
            color={palette.coreColor}
            transparent
            opacity={0.36}
            depthWrite={false}
          />
        </mesh>

        <mesh geometry={geometries.secondaryRing} rotation={[Math.PI / 2.4, 0.6, 0]}>
          <meshBasicMaterial
            ref={secondaryRingMatRef}
            color={palette.haloColor}
            transparent
            opacity={0.24}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
