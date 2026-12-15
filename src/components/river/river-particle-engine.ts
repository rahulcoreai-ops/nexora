import { RIVER_ART_DIRECTION } from "@/components/river/river-art-direction";
import type { RiverDomMeasurements } from "@/components/river/river-landmarks";
import {
  LAYER_MICRO,
  LAYER_MID,
  LAYER_MIST,
  LAYER_SPARK,
  getActivePoolCount,
  type RiverParticlePool,
} from "@/components/river/river-particle-pool";
import {
  computePointerDeflection,
  type PointerDeflection,
  type PointerFieldState,
} from "@/components/river/river-pointer-field";
import {
  clamp01,
  evaluateFieldProfile,
  sampleRiverPoint,
  smoothstep,
  type RiverLandmarkBand,
} from "@/components/river/river-spline";
import type {
  RiverStageId,
  RiverThemeMode,
  RiverViewportTier,
} from "@/components/river/river-stage-config";
import {
  colorWithAlpha,
  type RiverThemeAtlas,
} from "@/components/river/river-theme-atlas";

const LUT_ROWS = 56;

export interface RiverEngineConfig {
  viewWidth: number;
  viewHeight: number;
  docHeight: number;
  scrollY: number;
  velocityPxSec: number;
  /** Smooth attention-aware flow multiplier (1.0 normal, ~0.17 reading idle, ~0.06 extended idle). */
  flowSpeedFactor: number;
  /** Subtle ambient breathing scalar for extended idle. */
  ambientBreathFactor: number;
  timeSec: number;
  tier: RiverViewportTier;
  themeMode: RiverThemeMode;
  isStaticMode: boolean;
  pulseStageId: RiverStageId | null;
  pulseIntensity: number;
}

export interface RiverRenderMetrics {
  drawnCount: number;
  visibleInViewport: number;
}

export class RiverParticleEngine {
  private readonly lutCenterX = new Float32Array(LUT_ROWS);
  private readonly lutBranch0 = new Float32Array(LUT_ROWS);
  private readonly lutBranch1 = new Float32Array(LUT_ROWS);
  private readonly lutBranch2 = new Float32Array(LUT_ROWS);
  private readonly lutBranch3 = new Float32Array(LUT_ROWS);
  private readonly lutOpacity = new Float32Array(LUT_ROWS);
  private readonly lutFlowWidth = new Float32Array(LUT_ROWS);
  private readonly lutDensity = new Float32Array(LUT_ROWS);
  private readonly lutPointer = new Float32Array(LUT_ROWS);
  private readonly lutGlowGain = new Float32Array(LUT_ROWS);
  private readonly lutDistWeight = new Float32Array(LUT_ROWS);
  private readonly lutAppWeight = new Float32Array(LUT_ROWS);
  private readonly lutExpWeight = new Float32Array(LUT_ROWS);
  private readonly lutContWeight = new Float32Array(LUT_ROWS);
  private readonly lutStageCode = new Uint8Array(LUT_ROWS);
  private readonly pointerScratch: PointerDeflection = { dx: 0, dy: 0 };

  /**
   * Advances particle positions and per-particle pointer wake relaxation in-place.
   * Zero allocations per frame.
   */
  stepParticles(
    pool: RiverParticlePool,
    tier: RiverViewportTier,
    dtSec: number,
    flowSpeedFactor: number,
    scrollFlowBias: number,
  ): void {
    const count = Math.min(pool.capacity, getActivePoolCount(tier));
    const safeDt = Math.min(0.032, Math.max(0.0005, dtSec));
    const baseRate =
      0.0135 * Math.max(0.03, flowSpeedFactor + scrollFlowBias);
    const wakeDecay = Math.exp(-safeDt * 2.9);

    for (let i = 0; i < count; i += 1) {
      let ny = pool.yNorm[i] + baseRate * pool.speedJitter[i] * safeDt;
      if (ny > 1.02) {
        ny -= 1.04;
      } else if (ny < -0.02) {
        ny += 1.04;
      }
      pool.yNorm[i] = ny;

      if (Math.abs(pool.wakeDx[i]) > 0.01 || Math.abs(pool.wakeDy[i]) > 0.01) {
        pool.wakeDx[i] *= wakeDecay;
        pool.wakeDy[i] *= wakeDecay;
      } else {
        pool.wakeDx[i] = 0;
        pool.wakeDy[i] = 0;
      }
    }
  }

  /**
   * Builds a pre-allocated LUT across the currently visible viewport slice so
   * per-particle sampling requires zero spline array/object allocations.
   */
  private buildViewportLut(
    viewTopNorm: number,
    viewBottomNorm: number,
    config: RiverEngineConfig,
    measurements: RiverDomMeasurements,
  ): void {
    const bands = measurements.bands;
    const distBand = findBand(bands, "distribution");
    const appBand = findBand(bands, "application");
    const expBand = findBand(bands, "experimentation");
    const contBand = findBand(bands, "continuation");
    const span = Math.max(1e-5, viewBottomNorm - viewTopNorm);

    for (let r = 0; r < LUT_ROWS; r += 1) {
      const y = clamp01(viewTopNorm + (r / (LUT_ROWS - 1)) * span);
      const profile = evaluateFieldProfile(
        y,
        config.tier,
        config.themeMode,
        bands,
      );

      this.lutCenterX[r] = profile.centerX;
      this.lutOpacity[r] = profile.opacityMultiplier;
      this.lutFlowWidth[r] = profile.flowWidth;
      this.lutDensity[r] = profile.densityMultiplier;
      this.lutPointer[r] = profile.pointerInfluence;
      this.lutGlowGain[r] = profile.themeGlowGain;
      this.lutStageCode[r] = stageIdToCode(profile.dominantStageId);

      // Delay distribution fan-out slightly until crossing into #how-it-works so Hero -> Distribution reads as one continuous current
      const distRise = smoothstep(distBand.yStart - 0.012, distBand.yStart + 0.042, y);
      const distFall = 1 - smoothstep(distBand.yEnd - 0.035, distBand.yEnd + 0.045, y);
      const distW = clamp01(distRise * distFall);

      const appW = bellWeight(y, appBand.yStart, appBand.yEnd, 0.055);
      const expW = bellWeight(y, expBand.yStart, expBand.yEnd, 0.05);
      const contW = bellWeight(y, contBand.yStart, contBand.yEnd, 0.045);

      this.lutDistWeight[r] = distW;
      this.lutAppWeight[r] = appW;
      this.lutExpWeight[r] = expW;
      this.lutContWeight[r] = contW;

      const p0 = sampleRiverPoint(y, 0, config.tier, config.timeSec, config.themeMode, bands);
      const p1 = sampleRiverPoint(y, 1, config.tier, config.timeSec, config.themeMode, bands);
      const p2 = sampleRiverPoint(y, 2, config.tier, config.timeSec, config.themeMode, bands);
      const p3 = sampleRiverPoint(y, 3, config.tier, config.timeSec, config.themeMode, bands);

      const cardXs = measurements.distributionBranchXs;
      if (cardXs && config.tier === "desktop" && distW > 0.01) {
        const blend = distW * 0.92;
        this.lutBranch0[r] = p0.x * (1 - blend) + cardXs[0] * blend;
        this.lutBranch1[r] = p1.x * (1 - blend) + cardXs[1] * blend;
        this.lutBranch2[r] = p2.x * (1 - blend) + cardXs[2] * blend;
        this.lutBranch3[r] = p3.x * (1 - blend) + cardXs[3] * blend;
      } else {
        this.lutBranch0[r] = p0.x;
        this.lutBranch1[r] = p1.x;
        this.lutBranch2[r] = p2.x;
        this.lutBranch3[r] = p3.x;
      }
    }
  }

  /**
   * Renders the multi-layer particle river onto the 2D Canvas using pre-rendered sprite stamps:
   * A. Core Current, B. Secondary Braided Strands, C. Accent Particles, D. Atmospheric Mist.
   */
  render(
    ctx: CanvasRenderingContext2D,
    pool: RiverParticlePool,
    atlas: RiverThemeAtlas,
    pointer: PointerFieldState,
    measurements: RiverDomMeasurements,
    config: RiverEngineConfig,
  ): RiverRenderMetrics {
    const {
      viewWidth,
      viewHeight,
      docHeight,
      scrollY,
      timeSec,
      tier,
      themeMode,
      isStaticMode,
      ambientBreathFactor,
    } = config;
    const safeDocH = Math.max(docHeight, viewHeight, 1);

    ctx.clearRect(0, 0, viewWidth, viewHeight);

    const yPad = 84 / safeDocH;
    const viewTopNorm = clamp01(scrollY / safeDocH - yPad);
    const viewBottomNorm = clamp01((scrollY + viewHeight) / safeDocH + yPad);
    const viewSpanNorm = Math.max(1e-5, viewBottomNorm - viewTopNorm);

    this.buildViewportLut(viewTopNorm, viewBottomNorm, config, measurements);

    const activeCount = Math.min(pool.capacity, getActivePoolCount(tier));
    const scrollScale = isStaticMode
      ? 1
      : 1 + Math.min(0.14, Math.abs(config.velocityPxSec) * 0.0001);
    const pulseCode = config.pulseStageId ? stageIdToCode(config.pulseStageId) : 255;
    const isDark = themeMode === "dark";
    const footerFadeStart = Math.max(0.75, measurements.footerStartNorm - 0.016);
    const footerFadeEnd = Math.max(footerFadeStart + 0.008, measurements.footerStartNorm + 0.004);
    const horizonStart = Math.max(0.7, measurements.footerStartNorm - 0.068);
    const horizonFull = Math.max(horizonStart + 0.015, measurements.footerStartNorm - 0.018);

    const dir = RIVER_ART_DIRECTION;
    const themeGainBoost = dir.themeLuminanceGain[themeMode];
    const sprites = atlas.sprites;

    let visibleInViewport = 0;
    let drawnCount = 0;

    for (let i = 0; i < activeCount; i += 1) {
      const yNorm = pool.yNorm[i];
      if (yNorm < viewTopNorm || yNorm > viewBottomNorm) continue;
      visibleInViewport += 1;

      const lutPos = clamp01((yNorm - viewTopNorm) / viewSpanNorm) * (LUT_ROWS - 1);
      const r0 = Math.min(LUT_ROWS - 2, Math.floor(lutPos));
      const frac = lutPos - r0;
      const r1 = r0 + 1;

      const density =
        this.lutDensity[r0] + (this.lutDensity[r1] - this.lutDensity[r0]) * frac;
      const horizonT = smoothstep(horizonStart, horizonFull, yNorm);
      const keepThreshold = Math.min(1, density * 1.15 + horizonT * 0.72);
      if (pool.clarityKeep[i] > keepThreshold) continue;

      const opacityMult =
        this.lutOpacity[r0] + (this.lutOpacity[r1] - this.lutOpacity[r0]) * frac;
      const glowGain =
        this.lutGlowGain[r0] + (this.lutGlowGain[r1] - this.lutGlowGain[r0]) * frac;
      const stageCode = this.lutStageCode[r0];
      const pulseBoost =
        config.pulseIntensity > 0.01 && stageCode === pulseCode
          ? config.pulseIntensity * 0.28
          : 0;

      const footerFade = 1 - smoothstep(footerFadeStart, footerFadeEnd, yNorm);
      if (footerFade <= 0.005) continue;

      const distW =
        this.lutDistWeight[r0] + (this.lutDistWeight[r1] - this.lutDistWeight[r0]) * frac;
      const appW =
        this.lutAppWeight[r0] + (this.lutAppWeight[r1] - this.lutAppWeight[r0]) * frac;
      const expW =
        this.lutExpWeight[r0] + (this.lutExpWeight[r1] - this.lutExpWeight[r0]) * frac;
      const contW =
        this.lutContWeight[r0] + (this.lutContWeight[r1] - this.lutContWeight[r0]) * frac;

      const layer = pool.layer[i];
      let alpha =
        pool.baseAlpha[i] *
        (opacityMult * glowGain * themeGainBoost + pulseBoost) *
        footerFade *
        ambientBreathFactor;

      const contHorizonBoost = 1 + horizonT * 2.4;
      const mobileHeroCalm = tier === "mobile" && stageCode === 0 ? 0.56 : 1;
      alpha *= contHorizonBoost * mobileHeroCalm;

      if (layer === LAYER_SPARK) {
        const breath =
          0.5 + 0.5 * Math.sin(timeSec * 0.92 + pool.phase[i] * 1.7);
        alpha *= 0.68 + 0.42 * breath;
      } else if (layer === LAYER_MIST) {
        alpha *= isDark ? 0.92 : 0.65;
      } else if (layer === LAYER_MICRO) {
        alpha *= (isDark ? 1.28 : 1.2) * (pool.tintVariant[i] === 1 ? 1.12 : 0.94);
      }

      if (alpha < 0.015) continue;

      const slot = pool.slot[i];
      let branchX: number;
      if (slot === 0) {
        branchX = this.lutBranch0[r0] + (this.lutBranch0[r1] - this.lutBranch0[r0]) * frac;
      } else if (slot === 1) {
        branchX = this.lutBranch1[r0] + (this.lutBranch1[r1] - this.lutBranch1[r0]) * frac;
      } else if (slot === 2) {
        branchX = this.lutBranch2[r0] + (this.lutBranch2[r1] - this.lutBranch2[r0]) * frac;
      } else {
        branchX = this.lutBranch3[r0] + (this.lutBranch3[r1] - this.lutBranch3[r0]) * frac;
      }

      const flowWidth =
        this.lutFlowWidth[r0] + (this.lutFlowWidth[r1] - this.lutFlowWidth[r0]) * frac;

      const branchCompression =
        tier === "mobile"
          ? 1
          : tier === "tablet"
            ? 1 + distW * 2.5 + appW * 2.1 + expW * 2.4
            : 1 + distW * 8.6 + appW * 2.8 + expW * 4.8;

      const localHalfWidthPx = Math.max(
        tier === "mobile" ? 9 : 14,
        (flowWidth / branchCompression) * viewWidth * (0.36 + contW * 1.15),
      );

      // Separate Core Current (tight, dense spine) vs Secondary Braided Strands (wider depth)
      let strandFrac = 0;
      let strandPhi = 0;
      let spreadRatio = dir.wave.coreSpreadRatio;
      let waveRatio = dir.wave.coreWaveRatio;
      let scatterWeight = dir.layers.core.scatterWeight;

      if (layer === LAYER_MICRO || layer === LAYER_SPARK) {
        const coreCount = dir.coreStrands;
        const coreIdx = Math.floor(pool.strandNorm[i] * coreCount);
        strandFrac = coreCount > 1 ? (coreIdx / (coreCount - 1)) * 2 - 1 : 0;
        strandPhi = (coreIdx / coreCount) * Math.PI * 1.4;
        scatterWeight =
          layer === LAYER_SPARK ? dir.layers.accent.scatterWeight : dir.layers.core.scatterWeight;
      } else if (layer === LAYER_MID) {
        const secCount =
          tier === "mobile"
            ? dir.secondaryStrandsByBranch.mobile
            : distW > 0.35 || expW > 0.35
              ? dir.secondaryStrandsByBranch.multi
              : appW > 0.35
                ? dir.secondaryStrandsByBranch.twin
                : dir.secondaryStrandsByBranch.single;
        const secIdx = Math.floor(pool.strandNorm[i] * secCount);
        strandFrac = secCount > 1 ? (secIdx / (secCount - 1)) * 2 - 1 : 0;
        strandPhi = (secIdx / secCount) * Math.PI * 2 + 0.7;
        spreadRatio = dir.wave.secondarySpreadRatio;
        waveRatio = dir.wave.secondaryWaveRatio;
        scatterWeight = dir.layers.secondary.scatterWeight;
      } else {
        // Mist stays tightly anchored to the core center
        strandFrac = 0;
        strandPhi = 0;
        spreadRatio = 0.05;
        waveRatio = 0.14;
        scatterWeight = dir.layers.mist.scatterWeight;
      }

      const waveA = Math.sin(
        yNorm * dir.wave.primaryFreq - timeSec * dir.wave.primaryTimeRate + strandPhi,
      );
      const waveB = Math.cos(
        yNorm * dir.wave.secondaryFreq + timeSec * dir.wave.secondaryTimeRate - strandPhi * 1.25,
      );
      const strandCenter =
        strandFrac * spreadRatio + (waveA * 0.7 + waveB * 0.3) * waveRatio;

      const lateralOffsetPx =
        (strandCenter + pool.crossOffset[i] * scatterWeight) * localHalfWidthPx;

      const crossDriftPx =
        Math.sin(timeSec * 0.75 + pool.phase[i] + yNorm * 14) *
        (tier === "mobile" ? 1.0 : layer === LAYER_MID ? 3.5 : 1.1);

      let screenX = branchX * viewWidth + lateralOffsetPx + crossDriftPx;
      let screenY = yNorm * safeDocH - scrollY;

      // Act 05 (Playground): coherent elliptical orbital eddies framing comparison cards
      if (expW > 0.02 && tier !== "mobile") {
        const eddyAngle = timeSec * 0.85 + pool.phase[i] + yNorm * 32;
        const eddyR = (22 + Math.abs(pool.crossOffset[i]) * 34) * expW;
        screenX += Math.cos(eddyAngle) * eddyR;
        screenY += Math.sin(eddyAngle) * eddyR * 0.45;
      }

      // Act 07 (Continuation / Final CTA): fan smoothly into a wide, undulating horizontal horizon
      if (horizonT > 0.005) {
        const horizonPos = ((i % 97) / 96);
        const horizonTargetX =
          viewWidth * (0.06 + horizonPos * 0.88) +
          (slot - 1.5) * viewWidth * 0.04;
        const flareWeight = horizonT * 0.86;
        screenX = screenX * (1 - flareWeight) + horizonTargetX * flareWeight;

        const xNorm = clamp01(screenX / Math.max(1, viewWidth));
        const horizonWaveY =
          Math.sin(xNorm * Math.PI * 3.0 - timeSec * 0.75 + strandPhi * 0.45) *
          (tier === "mobile" ? 12 : 26) *
          horizonT;
        screenY += horizonWaveY;
      }

      // Fine-pointer laminar wake + smooth stream reconstruction
      if (!isStaticMode && pointer.finePointer) {
        const ptrInf =
          this.lutPointer[r0] + (this.lutPointer[r1] - this.lutPointer[r0]) * frac;
        computePointerDeflection(
          screenX,
          screenY,
          ptrInf,
          pointer,
          this.pointerScratch,
        );
        if (
          Math.abs(this.pointerScratch.dx) > 0.01 ||
          Math.abs(this.pointerScratch.dy) > 0.01
        ) {
          pool.wakeDx[i] += (this.pointerScratch.dx - pool.wakeDx[i]) * 0.34;
          pool.wakeDy[i] += (this.pointerScratch.dy - pool.wakeDy[i]) * 0.34;
        }
        screenX += pool.wakeDx[i];
        screenY += pool.wakeDy[i];
      }

      const tierScale = tier === "mobile" ? 0.82 : tier === "tablet" ? 0.92 : 1;
      const drawSize = pool.size[i] * tierScale * scrollScale;

      ctx.globalAlpha = Math.min(0.98, alpha);

      if (sprites) {
        const sprite =
          layer === LAYER_MICRO
            ? sprites.microDot
            : layer === LAYER_MID
              ? sprites.softTrail
              : layer === LAYER_SPARK
                ? sprites.coreSpark
                : sprites.ambientNode;

        ctx.drawImage(
          sprite,
          screenX - drawSize * 0.5,
          screenY - drawSize * 0.5,
          drawSize,
          drawSize,
        );
      } else {
        ctx.fillStyle = colorWithAlpha(
          pool.tintVariant[i] === 1 ? atlas.palette.accentHover : atlas.palette.accent,
          1,
        );
        ctx.beginPath();
        ctx.arc(screenX, screenY, Math.max(0.8, drawSize * 0.25), 0, Math.PI * 2);
        ctx.fill();
      }
      drawnCount += 1;
    }

    ctx.globalAlpha = 1;
    return { drawnCount, visibleInViewport };
  }
}

function findBand(
  bands: readonly RiverLandmarkBand[],
  id: RiverStageId,
): RiverLandmarkBand {
  for (let i = 0; i < bands.length; i += 1) {
    if (bands[i].id === id) return bands[i];
  }
  return bands[0];
}

function bellWeight(
  y: number,
  yStart: number,
  yEnd: number,
  margin: number,
): number {
  const span = Math.max(0.02, yEnd - yStart);
  const ramp = Math.min(margin, span * 0.45);
  const rise = smoothstep(yStart - ramp, yStart + ramp, y);
  const fall = 1 - smoothstep(yEnd - ramp, yEnd + ramp, y);
  return clamp01(rise * fall);
}

function stageIdToCode(id: RiverStageId): number {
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
  }
}
