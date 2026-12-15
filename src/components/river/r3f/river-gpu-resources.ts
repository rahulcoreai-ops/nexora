import * as THREE from "three";
import { populateGlobeAttributes } from "@/components/river/r3f/river-globe-geometry";
import { LUT_COLS, LUT_ROWS } from "@/components/river/r3f/river-shaders";
import type { RiverDomMeasurements } from "@/components/river/river-landmarks";
import { seededUnit } from "@/components/river/river-particle-pool";
import {
  RIVER_SECTION_3D_PROFILES,
} from "@/components/river/river-section-config";
import {
  clamp01,
  evaluateFieldProfile,
  sampleRiverPoint,
  smoothstep,
} from "@/components/river/river-spline";
import type {
  RiverStageId,
  RiverThemeMode,
  RiverViewportTier,
} from "@/components/river/river-stage-config";

export interface RiverThemeColors3D {
  coreColor: string;
  sparkColor: string;
  haloColor: string;
  alphaGain: number;
}

export const RIVER_3D_THEME_PALETTES: Record<RiverThemeMode, RiverThemeColors3D> = {
  dark: {
    coreColor: "#c7f36b",
    sparkColor: "#fbfff0",
    haloColor: "#98c24a",
    alphaGain: 1.38,
  },
  light: {
    coreColor: "#526b2d",
    sparkColor: "#263511",
    haloColor: "#6e8747",
    alphaGain: 1.34,
  },
};

/**
 * Allocates deterministic BufferGeometry with 5 true 3D depth layers:
 * 0=Core Current (~56%), 1=Secondary Strands (~22%), 2=Foreground (~9%),
 * 3=Accent Sparks (~8%), 4=Atmospheric Mist (~5%).
 */
export function createRiverParticleGeometry(count: number): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const aYNorm = new Float32Array(count);
  const aSlot = new Float32Array(count);
  const aLayer = new Float32Array(count);
  const aStrand = new Float32Array(count);
  const aCross = new Float32Array(count);
  const aPhase = new Float32Array(count);
  const aSize = new Float32Array(count);
  const aAlpha = new Float32Array(count);
  const aSpeed = new Float32Array(count);
  const aKeep = new Float32Array(count);
  const aZSeed = new Float32Array(count);
  const aGlobeSeed = new Float32Array(count);

  let coreSeq = 0;
  let secSeq = 0;
  let fgSeq = 0;

  for (let i = 0; i < count; i += 1) {
    const r1 = seededUnit(i, 1);
    const r3 = seededUnit(i, 3);
    const r4 = seededUnit(i, 4);
    const r5 = seededUnit(i, 5);
    const r6 = seededUnit(i, 6);
    const r7 = seededUnit(i, 7);
    const r8 = seededUnit(i, 8);

    aYNorm[i] = (i + 0.3 + r1 * 0.4) / count;
    aSlot[i] = i % 4;
    aZSeed[i] = (r8 - 0.5) * 2;

    // Layer distribution (~56% Core, ~22% Secondary, ~9% Foreground, ~8% Accent, ~5% Mist)
    let layerId = 0;
    if (i % 20 === 0) {
      layerId = 4; // Mist
    } else if (i % 13 === 4) {
      layerId = 3; // Accent Spark
    } else if (i % 11 === 2) {
      layerId = 2; // Foreground parallax
    } else if (i % 4 === 1) {
      layerId = 1; // Secondary braided strands
    }
    aLayer[i] = layerId;

    if (layerId === 0 || layerId === 3) {
      aStrand[i] = ((coreSeq % 2) + 0.5) / 2;
      coreSeq += 1;
    } else if (layerId === 1) {
      aStrand[i] = ((secSeq % 4) + 0.5) / 4;
      secSeq += 1;
    } else if (layerId === 2) {
      aStrand[i] = ((fgSeq % 3) + 0.5) / 3;
      fgSeq += 1;
    } else {
      aStrand[i] = 0.5;
    }

    const bell = (r3 + r4 + r5) / 3 - 0.5;
    aCross[i] = bell * (layerId === 1 || layerId === 2 ? 1.45 : 0.45);
    aPhase[i] = r6 * Math.PI * 2;
    aKeep[i] = r7;

    if (layerId === 0) {
      aSize[i] = 4.4 + r4 * 2.6;
      aAlpha[i] = 0.74 + r3 * 0.26;
      aSpeed[i] = 0.88 + r1 * 0.28;
    } else if (layerId === 1) {
      aSize[i] = 5.0 + r4 * 5.8;
      aAlpha[i] = 0.26 + r3 * 0.26;
      aSpeed[i] = 0.68 + r1 * 0.28;
    } else if (layerId === 2) {
      aSize[i] = 7.5 + r4 * 5.5;
      aAlpha[i] = 0.22 + r3 * 0.22;
      aSpeed[i] = 1.02 + r1 * 0.34;
    } else if (layerId === 3) {
      aSize[i] = 8.2 + r4 * 4.4;
      aAlpha[i] = 0.82 + r3 * 0.18;
      aSpeed[i] = 0.94 + r1 * 0.3;
    } else {
      aSize[i] = 44 + r4 * 28;
      aAlpha[i] = 0.08 + r3 * 0.06;
      aSpeed[i] = 0.58 + r1 * 0.2;
    }
  }

  populateGlobeAttributes(positions, aGlobeSeed, aLayer, count);

  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aYNorm", new THREE.BufferAttribute(aYNorm, 1));
  geo.setAttribute("aSlot", new THREE.BufferAttribute(aSlot, 1));
  geo.setAttribute("aLayer", new THREE.BufferAttribute(aLayer, 1));
  geo.setAttribute("aStrand", new THREE.BufferAttribute(aStrand, 1));
  geo.setAttribute("aCross", new THREE.BufferAttribute(aCross, 1));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(aPhase, 1));
  geo.setAttribute("aSize", new THREE.BufferAttribute(aSize, 1));
  geo.setAttribute("aAlpha", new THREE.BufferAttribute(aAlpha, 1));
  geo.setAttribute("aSpeed", new THREE.BufferAttribute(aSpeed, 1));
  geo.setAttribute("aKeep", new THREE.BufferAttribute(aKeep, 1));
  geo.setAttribute("aZSeed", new THREE.BufferAttribute(aZSeed, 1));
  geo.setAttribute("aGlobeSeed", new THREE.BufferAttribute(aGlobeSeed, 1));

  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 60);
  return geo;
}

export function createRiverLutTexture(): THREE.DataTexture {
  const data = new Float32Array(LUT_COLS * LUT_ROWS * 4);
  const tex = new THREE.DataTexture(
    data,
    LUT_COLS,
    LUT_ROWS,
    THREE.RGBAFormat,
    THREE.FloatType,
  );
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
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

/**
 * Updates the 128x4 FloatType GPU LUT from current DOM landmark measurements and theme.
 */
export function updateRiverLutTexture(
  tex: THREE.DataTexture,
  measurements: RiverDomMeasurements,
  tier: RiverViewportTier,
  themeMode: RiverThemeMode,
): void {
  const data = tex.image.data as Float32Array;
  const bands = measurements.bands;
  const distBand = bands.find((b) => b.id === "distribution") ?? bands[0];
  const appBand = bands.find((b) => b.id === "application") ?? bands[0];
  const expBand = bands.find((b) => b.id === "experimentation") ?? bands[0];
  const contBand = bands.find((b) => b.id === "continuation") ?? bands[0];

  const footerFadeStart = Math.max(0.75, measurements.footerStartNorm - 0.008);
  const footerFadeEnd = Math.max(
    footerFadeStart + 0.008,
    measurements.footerStartNorm + 0.014,
  );
  const horizonStart = Math.max(0.7, measurements.footerStartNorm - 0.068);
  const horizonFull = Math.max(
    horizonStart + 0.015,
    measurements.footerStartNorm - 0.016,
  );
  const cardXs = measurements.distributionBranchXs;
  const themeBoost = themeMode === "dark" ? 1.65 : 2.02;

  for (let c = 0; c < LUT_COLS; c += 1) {
    const y = c / (LUT_COLS - 1);
    const profile = evaluateFieldProfile(y, tier, themeMode, bands);
    const b0 = sampleRiverPoint(y, 0, tier, 0, themeMode, bands);
    const b1 = sampleRiverPoint(y, 1, tier, 0, themeMode, bands);
    const b2 = sampleRiverPoint(y, 2, tier, 0, themeMode, bands);
    const b3 = sampleRiverPoint(y, 3, tier, 0, themeMode, bands);

    const distRise = smoothstep(distBand.yStart - 0.012, distBand.yStart + 0.042, y);
    const distFall = 1 - smoothstep(distBand.yEnd - 0.035, distBand.yEnd + 0.045, y);
    const distW = clamp01(distRise * distFall);
    const appW = bellWeight(y, appBand.yStart, appBand.yEnd, 0.055);
    const expW = bellWeight(y, expBand.yStart, expBand.yEnd, 0.05);
    const contW = bellWeight(y, contBand.yStart, contBand.yEnd, 0.045);

    const r0 = c * 4;
    if (cardXs && tier === "desktop" && distW > 0.01) {
      const blend = distW * 0.92;
      data[r0] = b0.x * (1 - blend) + cardXs[0] * blend;
      data[r0 + 1] = b1.x * (1 - blend) + cardXs[1] * blend;
      data[r0 + 2] = b2.x * (1 - blend) + cardXs[2] * blend;
      data[r0 + 3] = b3.x * (1 - blend) + cardXs[3] * blend;
    } else {
      data[r0] = b0.x;
      data[r0 + 1] = b1.x;
      data[r0 + 2] = b2.x;
      data[r0 + 3] = b3.x;
    }

    const r1 = (LUT_COLS + c) * 4;
    data[r1] = profile.opacityMultiplier * profile.themeGlowGain * themeBoost;
    data[r1 + 1] = profile.flowWidth;
    data[r1 + 2] = profile.densityMultiplier;
    data[r1 + 3] = profile.pointerInfluence;

    const r2 = (LUT_COLS * 2 + c) * 4;
    data[r2] = distW;
    data[r2 + 1] = appW;
    data[r2 + 2] = expW;
    data[r2 + 3] = contW;

    const horizonT = smoothstep(horizonStart, horizonFull, y);
    const footerFade = 1 - smoothstep(footerFadeStart, footerFadeEnd, y);
    const zSpan = RIVER_SECTION_3D_PROFILES[profile.dominantStageId].zDepthSpan;

    const r3 = (LUT_COLS * 3 + c) * 4;
    data[r3] = horizonT;
    data[r3 + 1] = footerFade;
    data[r3 + 2] = zSpan;
    data[r3 + 3] = stageIdToCode(profile.dominantStageId);
  }

  tex.needsUpdate = true;
}

export function disposeRiverGpuResources(
  geometry?: THREE.BufferGeometry | null,
  material?: THREE.Material | null,
  texture?: THREE.Texture | null,
): void {
  geometry?.dispose();
  material?.dispose();
  texture?.dispose();
}
