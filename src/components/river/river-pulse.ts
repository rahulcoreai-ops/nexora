import type { RiverStageId } from "@/components/river/river-stage-config";

export interface RiverPulseDetail {
  stageId: RiverStageId;
  strength?: number;
}

export const RIVER_PULSE_EVENT = "nexora:river-pulse";

/**
 * Emits a decoupled visual energy pulse to the River of Intelligence canvas
 * without introducing React Context or component re-renders.
 */
export function dispatchRiverPulse(
  stageId: RiverStageId,
  strength = 0.85,
): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<RiverPulseDetail>(RIVER_PULSE_EVENT, {
      detail: { stageId, strength },
    }),
  );
}
