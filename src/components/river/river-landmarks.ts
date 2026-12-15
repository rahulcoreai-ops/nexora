import {
  clamp01,
  normalizeLandmarks,
  type RiverLandmarkBand,
} from "@/components/river/river-spline";
import type { RiverStageId } from "@/components/river/river-stage-config";

export interface RiverDomMeasurements {
  bands: readonly RiverLandmarkBand[];
  /** Normalized vertical coordinate where #get-started ends / footer begins. */
  footerStartNorm: number;
  /** Optional measured normalized X centers of the 4 workflow cards in #how-it-works. */
  distributionBranchXs: readonly [number, number, number, number] | null;
}

const STAGE_SELECTOR_MAP: readonly { id: RiverStageId; selectors: readonly string[] }[] = [
  { id: "hero", selectors: ['[data-river-stage="hero"]', "#top"] },
  { id: "distribution", selectors: ['[data-river-stage="distribution"]', "#how-it-works"] },
  { id: "convergence", selectors: ['[data-river-stage="convergence"]', "#adaptive-intelligence"] },
  {
    id: "application",
    selectors: ['[data-river-stage="application"]', "#workspace", "#academy", "#devices"],
  },
  { id: "experimentation", selectors: ['[data-river-stage="experimentation"]', "#playground"] },
  { id: "clarity", selectors: ['[data-river-stage="clarity"]', "#pricing"] },
  { id: "continuation", selectors: ['[data-river-stage="continuation"]', "#get-started"] },
];

const WORKFLOW_STEP_SELECTORS = [
  '[data-testid="workflow-step-01"]',
  '[data-testid="workflow-step-02"]',
  '[data-testid="workflow-step-03"]',
  '[data-testid="workflow-step-04"]',
] as const;

/**
 * Measures actual rendered [data-river-stage] section vertical bounds and workflow
 * column centers into normalized [0, 1] coordinates for ResizeObserver synchronization.
 */
export function measureRiverDomLandmarks(
  docHeight: number,
  viewWidth: number,
  scrollY: number,
): RiverDomMeasurements {
  if (typeof document === "undefined") {
    return {
      bands: normalizeLandmarks(),
      footerStartNorm: 0.94,
      distributionBranchXs: null,
    };
  }

  const safeDocH = Math.max(docHeight, 1);
  const safeViewW = Math.max(viewWidth, 1);
  const collected: RiverLandmarkBand[] = [];

  for (const item of STAGE_SELECTOR_MAP) {
    let minTop = Number.POSITIVE_INFINITY;
    let maxBottom = 0;

    for (const selector of item.selectors) {
      const elements = document.querySelectorAll(selector);
      for (let i = 0; i < elements.length; i += 1) {
        const rect = elements[i].getBoundingClientRect();
        if (rect.height <= 0) continue;
        const top = rect.top + scrollY;
        const bottom = rect.bottom + scrollY;
        if (top < minTop) minTop = top;
        if (bottom > maxBottom) maxBottom = bottom;
      }
    }

    if (Number.isFinite(minTop) && maxBottom > minTop) {
      collected.push({
        id: item.id,
        yStart: clamp01(minTop / safeDocH),
        yEnd: clamp01(maxBottom / safeDocH),
      });
    }
  }

  const bands = normalizeLandmarks(collected);

  // Measure footer boundary so Continuation horizon fades naturally before footer content.
  let footerStartNorm = 0.94;
  const footerEl = document.querySelector("footer");
  if (footerEl) {
    const rect = footerEl.getBoundingClientRect();
    if (rect.height > 0) {
      footerStartNorm = clamp01((rect.top + scrollY) / safeDocH);
    }
  }

  // Measure workflow step centers on desktop/tablet when cards are visibly laid out.
  let distributionBranchXs: readonly [number, number, number, number] | null = null;
  if (safeViewW >= 768) {
    const xs: number[] = [];
    for (const selector of WORKFLOW_STEP_SELECTORS) {
      const el = document.querySelector(selector);
      if (!el) break;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) break;
      xs.push(clamp01((rect.left + rect.width * 0.5) / safeViewW));
    }
    if (xs.length === 4) {
      distributionBranchXs = [xs[0], xs[1], xs[2], xs[3]];
    }
  }

  return {
    bands,
    footerStartNorm,
    distributionBranchXs,
  };
}
