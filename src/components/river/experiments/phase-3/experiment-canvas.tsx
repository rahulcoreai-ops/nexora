"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Phase3ExperimentParams } from "@/components/river/experiments/phase-3/experiment-config";
import { ExperimentParticles } from "@/components/river/experiments/phase-3/experiment-particles";
import { RiverCamera3D } from "@/components/river/r3f/river-camera-3d";
import { useRiverMotionController } from "@/components/river/river-motion-controller";
import type { River3DQualityPreset } from "@/components/river/river-section-config";
import { resolveViewportTier, type RiverViewportTier } from "@/components/river/river-stage-config";

interface ExperimentSceneProps {
  paramsRef: React.RefObject<Phase3ExperimentParams>;
  stageLockRef: React.RefObject<"auto" | "globe" | "river">;
  startCompleted: boolean;
  quality: River3DQualityPreset["id"];
  tier: RiverViewportTier;
  themeMode: "dark" | "light";
  onFrameMetrics?: (jsMs: number, count: number) => void;
}

function ExperimentScene({
  paramsRef,
  stageLockRef,
  startCompleted,
  quality,
  tier,
  themeMode,
  onFrameMetrics,
}: ExperimentSceneProps) {
  const { stateRef, stepFrame, markWebglReady, markFirstFrameRendered } =
    useRiverMotionController({ startCompleted });

  const markedRef = useRef(false);

  useFrame((_, delta) => {
    stepFrame(performance.now(), delta);
    if (!markedRef.current) {
      markedRef.current = true;
      markWebglReady(true);
      markFirstFrameRendered();
    }
  });

  return (
    <>
      <RiverCamera3D controllerStateRef={stateRef} />
      <ExperimentParticles
        controllerStateRef={stateRef}
        paramsRef={paramsRef}
        stageLockRef={stageLockRef}
        quality={quality}
        tier={tier}
        themeMode={themeMode}
        onFrameMetrics={onFrameMetrics}
      />
    </>
  );
}

export interface ExperimentCanvasProps {
  params: Phase3ExperimentParams;
  stageLock: "auto" | "globe" | "river";
  onFrameMetrics?: (jsMs: number, count: number) => void;
}

export function ExperimentCanvas({
  params,
  stageLock,
  onFrameMetrics,
}: ExperimentCanvasProps) {
  const [tier, setTier] = useState<RiverViewportTier>(() =>
    typeof window !== "undefined" ? resolveViewportTier(window.innerWidth) : "desktop",
  );

  const paramsRef = useRef(params);
  const stageLockRef = useRef(stageLock);

  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  useEffect(() => {
    stageLockRef.current = stageLock;
  }, [stageLock]);

  useEffect(() => {
    const onResize = () => setTier(resolveViewportTier(window.innerWidth));
    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const quality: River3DQualityPreset["id"] =
    tier === "mobile" || tier === "tablet" ? "medium" : "high";

  return (
    <div
      data-testid="phase3-experiment-canvas"
      data-experiment-id={params.experiment}
      data-experiment-dpr={String(params.dpr)}
      data-experiment-theme={params.themeMode}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    >
      <Canvas
        key={`${params.themeMode}-${params.dpr}-${params.experiment}`}
        dpr={[1, params.dpr]}
        frameloop="always"
        camera={{ fov: 42, position: [0, 0, 10.2], near: 0.1, far: 100 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
      >
        <ExperimentScene
          paramsRef={paramsRef}
          stageLockRef={stageLockRef}
          startCompleted={
            params.experiment === "curl-flow" || stageLock === "river"
          }
          quality={quality}
          tier={tier}
          themeMode={params.themeMode}
          onFrameMetrics={onFrameMetrics}
        />
      </Canvas>
    </div>
  );
}
