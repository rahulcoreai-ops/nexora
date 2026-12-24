"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { River3DQualityPreset } from "@/components/river/river-section-config";

export type RiverActiveBackend =
  | "r3f-3d"
  | "canvas-2d-fallback"
  | "reduced-static";

/**
 * Module-scoped SPA session flag: resets automatically on hard browser reload,
 * while preventing duplicate Globe replay during client-side SPA navigation.
 */
let spaIntroCompleted = false;

export function hasSpaIntroCompleted(): boolean {
  return spaIntroCompleted;
}

export function resetSpaIntroCompletionForTests(): void {
  spaIntroCompleted = false;
}

interface RiverContextValue {
  backend: RiverActiveBackend;
  quality: River3DQualityPreset["id"];
  introCompleted: boolean;
  preloaderActive: boolean;
  setBackend: (backend: RiverActiveBackend) => void;
  setQuality: (quality: River3DQualityPreset["id"]) => void;
  markIntroCompleted: () => void;
  setPreloaderActive: (active: boolean) => void;
}

const RiverContext = createContext<RiverContextValue | null>(null);

export function RiverProvider({ children }: { children: ReactNode }) {
  const [backend, setBackendState] = useState<RiverActiveBackend>("r3f-3d");
  const [quality, setQualityState] =
    useState<River3DQualityPreset["id"]>("high");
  const [introCompleted, setIntroCompleted] = useState<boolean>(
    () => spaIntroCompleted,
  );
  const [preloaderActive, setPreloaderActiveState] = useState<boolean>(
    () => !spaIntroCompleted,
  );

  const setBackend = useCallback((next: RiverActiveBackend) => {
    setBackendState(next);
  }, []);

  const setQuality = useCallback((next: River3DQualityPreset["id"]) => {
    setQualityState(next);
  }, []);

  const markIntroCompleted = useCallback(() => {
    spaIntroCompleted = true;
    setIntroCompleted(true);
    setPreloaderActiveState(false);
  }, []);

  const setPreloaderActive = useCallback((active: boolean) => {
    setPreloaderActiveState((prev) => (prev === active ? prev : active));
  }, []);

  const value = useMemo(
    () => ({
      backend,
      quality,
      introCompleted,
      preloaderActive,
      setBackend,
      setQuality,
      markIntroCompleted,
      setPreloaderActive,
    }),
    [
      backend,
      quality,
      introCompleted,
      preloaderActive,
      setBackend,
      setQuality,
      markIntroCompleted,
      setPreloaderActive,
    ],
  );

  return (
    <RiverContext.Provider value={value}>{children}</RiverContext.Provider>
  );
}

export function useRiverContext(): RiverContextValue | null {
  return useContext(RiverContext);
}
