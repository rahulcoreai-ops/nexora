import type { RiverThemeMode } from "@/components/river/river-stage-config";

export type Phase3ExperimentId =
  | "baseline"
  | "globe-wake"
  | "curl-flow"
  | "mobile-dpr";

export interface Phase3ExperimentParams {
  experiment: Phase3ExperimentId;
  wakeEnabled: boolean;
  wakeIntensity: number;
  interactionRadiusScale: number;
  swirlStrength: number;
  curlAmplitude: number;
  themeMode: RiverThemeMode;
  dpr: 1 | 1.25;
}

export const DEFAULT_PHASE3_PARAMS: Phase3ExperimentParams = {
  experiment: "globe-wake",
  wakeEnabled: true,
  wakeIntensity: 1.0,
  interactionRadiusScale: 0.72,
  swirlStrength: 1.0,
  curlAmplitude: 1.0,
  themeMode: "dark",
  dpr: 1,
};

export function parseExperimentId(raw: string | null): Phase3ExperimentId {
  switch (raw) {
    case "baseline":
    case "globe-wake":
    case "curl-flow":
    case "mobile-dpr":
      return raw;
    default:
      return "globe-wake";
  }
}
