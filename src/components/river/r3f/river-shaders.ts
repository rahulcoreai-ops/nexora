import * as THREE from "three";
import { WAKE_TRAIL_SLOTS, createWakeTrailState } from "@/components/river/r3f/river-wake-3d";

export const LUT_COLS = 128;
export const LUT_ROWS = 4;

export const RIVER_VERTEX_SHADER = /* glsl */ `
  uniform sampler2D uSplineLut;
  uniform float uTime;
  uniform float uFlowOffset;
  uniform float uViewTopNorm;
  uniform float uViewSpanNorm;
  uniform float uDpr;
  uniform float uSizeScale;
  uniform float uWorldHalfW;
  uniform float uWorldHalfH;
  uniform float uBreath;
  uniform float uPulseStageCode;
  uniform float uPulseIntensity;
  uniform float uIsMobile;
  uniform float uEnableForeground;
  uniform float uIsDark;
  uniform float uFormationProgress;
  uniform float uMorphProgress;
  uniform float uGlobeRotation;
  uniform float uGlobePulse;
  uniform vec2 uGlobeCenter;
  uniform float uGlobeRadius;
  uniform float uGlobeAlphaScale;
  uniform vec4 uWakePos[${WAKE_TRAIL_SLOTS}];
  uniform vec4 uWakeVel[${WAKE_TRAIL_SLOTS}];
  uniform vec2 uPointerNdc;
  uniform float uPointerWake;
  uniform float uHasActiveWake;

  attribute float aYNorm;
  attribute float aSlot;
  attribute float aLayer;
  attribute float aStrand;
  attribute float aCross;
  attribute float aPhase;
  attribute float aSize;
  attribute float aAlpha;
  attribute float aSpeed;
  attribute float aKeep;
  attribute float aZSeed;
  attribute float aGlobeSeed;

  varying float vAlpha;
  varying float vLayer;
  varying float vTint;
  varying float vDepthNorm;

  float smoothstep01(float e0, float e1, float x) {
    float t = clamp((x - e0) / max(1e-5, e1 - e0), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  vec4 sampleLutRow(float rowIdx, float yNorm) {
    float f = clamp(yNorm, 0.0, 1.0) * float(${LUT_COLS - 1});
    float i0 = floor(f);
    float i1 = min(float(${LUT_COLS - 1}), i0 + 1.0);
    float frac = f - i0;
    float u0 = (i0 + 0.5) / float(${LUT_COLS});
    float u1 = (i1 + 0.5) / float(${LUT_COLS});
    float vCoord = (rowIdx + 0.5) / float(${LUT_ROWS});
    return mix(
      texture2D(uSplineLut, vec2(u0, vCoord)),
      texture2D(uSplineLut, vec2(u1, vCoord)),
      frac
    );
  }

  void main() {
    // 0=Core, 1=Secondary, 2=Foreground, 3=AccentSpark, 4=AtmosphericMist
    float isCore = step(aLayer, 0.5);
    float isSecondary = step(0.5, aLayer) * step(aLayer, 1.5);
    float isForeground = step(1.5, aLayer) * step(aLayer, 2.5);
    float isSpark = step(2.5, aLayer) * step(aLayer, 3.5);
    float isMist = step(3.5, aLayer);

    if (isForeground > 0.5 && uEnableForeground < 0.5) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      return;
    }

    // Continuous world-space wrap across [0, 1]
    float yNorm = fract(aYNorm + uFlowOffset * aSpeed);
    float relY = (yNorm - uViewTopNorm) / max(1e-4, uViewSpanNorm);
    float inViewport = step(-0.07, relY) * step(relY, 1.07);
    bool isRiverActive = uMorphProgress >= 0.999;

    // Fast-exit viewport cull once morph into River is complete
    if (isRiverActive && inViewport < 0.5) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      return;
    }

    // Fast-path pure Globe stages (skip 4 LUT fetches & River branch math during formation/hold)
    if (uMorphProgress <= 0.001) {
      float formLocal = clamp((uFormationProgress - aGlobeSeed * 0.26) / 0.74, 0.0, 1.0);
      float formEase = 1.0 - pow(1.0 - formLocal, 3.0);
      float layerSpinRate = mix(1.0, -0.45, isSecondary) * (1.0 + isForeground * 0.38 + isSpark * 0.18);
      float orbitDrift = (0.07 * isCore + 0.14 * isSecondary + 0.12 * isForeground + 0.10 * isSpark) * uGlobePulse;
      float meridionalNode = sin(uGlobePulse * 0.75 + aPhase * 1.7 + position.y * 2.4) * (0.07 + 0.10 * isSpark);
      float pointerSpin = uPointerNdc.x * (0.24 + isForeground * 0.12);
      float rotAngle = uGlobeRotation * layerSpinRate + orbitDrift + meridionalNode + pointerSpin;
      float cR = cos(rotAngle);
      float sR = sin(rotAngle);
      vec3 gRot = vec3(
        position.x * cR + position.z * sR,
        position.y,
        -position.x * sR + position.z * cR
      );
      float tiltPitch = 0.24 - uPointerNdc.y * 0.11;
      float tiltC = cos(tiltPitch);
      float tiltS = sin(tiltPitch);
      vec3 gTilted = vec3(
        gRot.x,
        gRot.y * tiltC - gRot.z * tiltS,
        gRot.y * tiltS + gRot.z * tiltC
      );
      float breathScale = 1.0 + 0.058 * sin(uGlobePulse * 0.72 + aPhase * 0.85) + 0.02 * cos(uGlobePulse * 1.1 + position.y * 2.6);
      float swirlAngle = (1.0 - formEase) * (0.42 + (aGlobeSeed - 0.5) * 0.35);
      float cSw = cos(swirlAngle);
      float sSw = sin(swirlAngle);
      vec3 gSwirl = vec3(
        gTilted.x * cSw - gTilted.z * sSw,
        gTilted.y,
        gTilted.x * sSw + gTilted.z * cSw
      );
      vec3 subtleDrift = vec3(
        cos(aPhase + uGlobeRotation * 0.4),
        sin(aPhase * 1.2),
        sin(aZSeed * 3.14159)
      ) * (0.065 * (1.0 - formEase));
      vec3 gTarget = gSwirl * breathScale * mix(0.76, 1.0, formEase) + subtleDrift;
      vec3 gWorld = vec3(
        uGlobeCenter.x + gTarget.x * uGlobeRadius,
        uGlobeCenter.y + gTarget.y * uGlobeRadius,
        gTarget.z * uGlobeRadius
      );

      vec4 mvGlobe = modelViewMatrix * vec4(gWorld, 1.0);
      gl_Position = projectionMatrix * mvGlobe;

      float meridianWave = pow(max(0.0, 0.5 + 0.5 * cos(gTilted.y * 3.2 - uGlobePulse * 1.35)), 2.0);
      float globeWaveBoost = 1.0 + (meridianWave * 0.40 + uPointerWake * 0.16) * (1.0 - isMist);
      float globeFormationFade = 0.68 + 0.32 * smoothstep01(0.0, 0.55, formEase);
      float themeGlobeScale = uIsDark > 0.5 ? (uIsMobile > 0.5 ? 0.82 : 0.84) : (uIsMobile > 0.5 ? 0.54 : 0.62);
      float mistCalm = isMist > 0.5 ? (uIsMobile > 0.5 ? 0.42 : 0.65) : 1.0;
      float camDistG = max(1.5, -mvGlobe.z);
      float distAttenG = 10.2 / camDistG;
      float sizeG = mix(0.76, 0.74, uIsMobile) * (1.0 + meridianWave * 0.16 * isCore);
      float ptG = aSize * uDpr * uSizeScale * distAttenG * sizeG;
      if (isMist > 0.5) {
        ptG = min(ptG, (uIsMobile > 0.5 ? 24.0 : 44.0) * uDpr);
      }
      gl_PointSize = ptG;
      vDepthNorm = clamp((camDistG - 8.2) / 4.0, 0.0, 1.0);
      float depthFadeG = mix(1.0, 0.58, vDepthNorm);
      vAlpha = clamp(aAlpha * uGlobeAlphaScale * themeGlobeScale * globeWaveBoost * mistCalm * globeFormationFade * depthFadeG, 0.0, 0.88);
      vLayer = aLayer;
      vTint = fract(aPhase * 1.618);
      return;
    }

    float evalYNorm = inViewport > 0.5
      ? yNorm
      : clamp(uViewTopNorm + (relY < 0.0 ? -0.02 : uViewSpanNorm * 1.03), 0.0, 1.0);

    vec4 rowBranches = sampleLutRow(0.0, evalYNorm); // b0, b1, b2, b3
    vec4 rowProps = sampleLutRow(1.0, evalYNorm);    // opacity*glow, flowWidth, density, pointerInfluence
    vec4 rowWeights = sampleLutRow(2.0, evalYNorm);  // distW, appW, expW, contW
    vec4 row3D = sampleLutRow(3.0, evalYNorm);       // horizonT, footerFade, zDepthSpan, stageCode

    float keepThresh = min(1.0, rowProps.z * mix(1.15, 1.65, uIsMobile) + row3D.x * 0.72);
    if (isRiverActive && aKeep > keepThresh) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      return;
    }

    float branchX = rowBranches.x;
    if (aSlot > 2.5) branchX = rowBranches.w;
    else if (aSlot > 1.5) branchX = rowBranches.z;
    else if (aSlot > 0.5) branchX = rowBranches.y;

    float distW = rowWeights.x;
    float appW = rowWeights.y;
    float expW = rowWeights.z;
    float contW = rowWeights.w;
    float horizonT = row3D.x;
    float footerFade = row3D.y;
    float zSpan = row3D.z;

    if (isRiverActive && footerFade <= 0.005) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      return;
    }

    // Smooth branch-aware local ribbon width across desktop, tablet, and responsive mobile braids
    float branchCompression = mix(
      1.0 + distW * 8.6 + appW * 2.8 + expW * 4.8,
      1.0 + distW * 2.2 + expW * 1.6,
      uIsMobile
    );
    float localHalfWidthNorm = max(
      mix(0.014, 0.098, uIsMobile),
      (rowProps.y / branchCompression) * (mix(0.36, 0.78, uIsMobile) + contW * 1.15)
    );

    // Layer-specific strand layout
    float strandCount = mix(4.0, 2.0, isCore + isSpark + isMist);
    if (isForeground > 0.5) strandCount = 3.0;
    float strandIdx = floor(aStrand * strandCount);
    float strandFrac = (strandIdx / max(1.0, strandCount - 1.0)) * 2.0 - 1.0;
    float strandPhi = (strandIdx / strandCount) * 6.28318;

    float waveA = sin(evalYNorm * 46.0 - uTime * 0.95 + strandPhi);
    float waveB = cos(evalYNorm * 22.0 + uTime * 0.52 - strandPhi * 1.25);

    float spreadRatio = mix(0.56, 0.72, uIsMobile);
    float waveRatio = mix(0.40, 0.52, uIsMobile);
    float scatterWeight = mix(0.24, 0.30, uIsMobile);

    if (isCore > 0.5 || isSpark > 0.5) {
      spreadRatio = mix(0.18, 0.44, uIsMobile);
      waveRatio = mix(0.24, 0.42, uIsMobile);
      scatterWeight = mix(0.055, 0.14, uIsMobile);
    } else if (isForeground > 0.5) {
      spreadRatio = 0.72;
      waveRatio = 0.46;
      scatterWeight = 0.34;
    } else if (isMist > 0.5) {
      spreadRatio = 0.05;
      waveRatio = 0.14;
      scatterWeight = 0.06;
    }

    float strandCenter = strandFrac * spreadRatio + (waveA * 0.7 + waveB * 0.3) * waveRatio;
    float lateralNorm = (strandCenter + aCross * scatterWeight) * localHalfWidthNorm;
    float xNorm = clamp(branchX + lateralNorm, 0.0, 1.0);

    // Map River destination to 3D world space
    float riverX = (xNorm - 0.5) * 2.0 * uWorldHalfW;
    float riverY = inViewport > 0.5
      ? (0.5 - relY) * 2.0 * uWorldHalfH
      : (relY < 0.0
          ? (0.55 + min(1.4, -relY * 0.4)) * 2.0 * uWorldHalfH
          : (-0.58 - min(1.6, (relY - 1.0) * 0.48)) * 2.0 * uWorldHalfH);

    // Act 05 (Playground): coherent 3D orbital eddies across desktop & responsive mobile
    if (expW > 0.02) {
      float eddyAngle = uTime * 0.85 + aPhase + evalYNorm * 32.0;
      float eddyR = (0.18 + abs(aCross) * 0.28) * expW * mix(1.0, 0.72, uIsMobile);
      riverX += cos(eddyAngle) * eddyR;
      riverY += sin(eddyAngle) * eddyR * 0.45;
    }

    // Act 07 (Continuation / Final CTA): fan smoothly into wide undulating horizontal horizon
    if (horizonT > 0.005) {
      float horizonTargetX = ((0.06 + aStrand * 0.88) + (aSlot - 1.5) * 0.04 - 0.5) * 2.0 * uWorldHalfW;
      riverX = mix(riverX, horizonTargetX, horizonT * 0.85);
      float xNormH = clamp(riverX / (2.0 * max(0.1, uWorldHalfW)) + 0.5, 0.0, 1.0);
      riverY += sin(xNormH * 9.42 - uTime * 0.75 + strandPhi * 0.45) * 0.32 * horizonT;
    }

    // True volumetric 3D Z-depth across the 5 layers
    float zWave = sin(aPhase + evalYNorm * 20.0 - uTime * 0.65) * 0.35 + aZSeed * 0.65;
    float riverZ = zWave * 0.18 * zSpan;
    if (isSecondary > 0.5) {
      riverZ = (zWave * 0.65 - 0.18) * zSpan;
    } else if (isForeground > 0.5) {
      riverZ = (0.52 + abs(zWave) * 0.48) * zSpan;
    } else if (isSpark > 0.5) {
      riverZ = (0.16 + zWave * 0.14) * zSpan;
    } else if (isMist > 0.5) {
      riverZ = (-0.55 + zWave * 0.22) * zSpan;
    }

    // Persistent 10-tap 3D spatial wake trail with fluid parting & subtle energy shimmer
    float wakeActiveMask = smoothstep01(0.35, 0.95, uMorphProgress);
    float wakeGlowBoost = 0.0;
    if (uHasActiveWake > 0.5 && rowProps.w > 0.02 && wakeActiveMask > 0.01) {
      vec2 wakeSumXY = vec2(0.0);
      float wakeSumZ = 0.0;
      float wakeRadius = 1.95;
      for (int k = 0; k < ${WAKE_TRAIL_SLOTS}; k += 1) {
        vec4 wp = uWakePos[k];
        if (wp.w > 0.01) {
          vec4 wv = uWakeVel[k];
          vec2 diff = vec2(riverX - wp.x, riverY - wp.y);
          float dist = length(diff);
          if (dist > 0.005 && dist < wakeRadius) {
            float env = 0.5 * (1.0 + cos(3.14159 * dist / wakeRadius));
            vec2 dir = diff / dist;
            vec2 tang = vec2(-dir.y, dir.x);
            float swirlSign = (wv.x * dir.y - wv.y * dir.x) >= 0.0 ? 1.0 : -1.0;
            float str = env * wp.w * rowProps.w * wakeActiveMask;
            wakeSumXY += dir * (0.24 * str) + tang * (0.18 * (0.3 + wv.z) * str * swirlSign);
            wakeSumZ += sin(dist * 3.0 - wv.w * 4.2) * 0.24 * str;
            wakeGlowBoost = max(wakeGlowBoost, str * 0.16);
          }
        }
      }
      // Bounded displacement matching PointerField safety guarantees
      float mag = length(wakeSumXY);
      if (mag > 0.48) {
        wakeSumXY *= 0.48 / mag;
      }
      riverX += wakeSumXY.x;
      riverY += wakeSumXY.y * 0.78;
      riverZ += clamp(wakeSumZ, -0.34, 0.34);
    }

    vec3 worldPos = vec3(riverX, riverY, riverZ);

    // River opacity & sizing
    float sparkBreath = isSpark > 0.5
      ? (0.68 + 0.32 * (0.5 + 0.5 * sin(uTime * 0.92 + aPhase * 1.7)))
      : 1.0;
    float pulseBoost = abs(row3D.w - uPulseStageCode) < 0.4 ? uPulseIntensity * 0.25 : 0.0;
    float baseStageOpacity = rowProps.x + pulseBoost + wakeGlowBoost;
    float horizonLift = smoothstep01(0.05, 0.72, horizonT);
    float stageOpacity = mix(baseStageOpacity, max(baseStageOpacity, 0.76), horizonLift);
    float mobileHeroCalm = mix(1.0, 0.86, uIsMobile * step(row3D.w, 0.4));
    float riverAlpha = aAlpha * stageOpacity * sparkBreath * footerFade * uBreath * mobileHeroCalm;
    float sizeFactor = 1.0;
    float keepMask = 1.0;

    if (!isRiverActive) {
      // Stage A-D: Globe Formation -> Active Breathing Rotation -> Swirling GPU Morph into River
      float formLocal = clamp((uFormationProgress - aGlobeSeed * 0.26) / 0.74, 0.0, 1.0);
      float formEase = 1.0 - pow(1.0 - formLocal, 3.0);

      // Rotate unit sphere smoothly with multi-layer orbital differential and ~14 deg axial tilt
      float layerSpinRate = mix(1.0, -0.45, isSecondary) * (1.0 + isForeground * 0.38 + isSpark * 0.18);
      float orbitDrift = (0.07 * isCore + 0.14 * isSecondary + 0.12 * isForeground + 0.10 * isSpark) * uGlobePulse;
      float meridionalNode = sin(uGlobePulse * 0.75 + aPhase * 1.7 + position.y * 2.4) * (0.07 + 0.10 * isSpark);
      float rotAngle = uGlobeRotation * layerSpinRate + orbitDrift + meridionalNode;
      float cR = cos(rotAngle);
      float sR = sin(rotAngle);
      vec3 gRot = vec3(
        position.x * cR + position.z * sR,
        position.y,
        -position.x * sR + position.z * cR
      );
      float tiltC = 0.970; // cos(0.24)
      float tiltS = 0.242; // sin(0.24)
      vec3 gTilted = vec3(
        gRot.x,
        gRot.y * tiltC - gRot.z * tiltS,
        gRot.y * tiltS + gRot.z * tiltC
      );

      float breathScale = 1.0 + 0.058 * sin(uGlobePulse * 0.72 + aPhase * 0.85) + 0.02 * cos(uGlobePulse * 1.1 + position.y * 2.6);
      float swirlAngle = (1.0 - formEase) * (0.42 + (aGlobeSeed - 0.5) * 0.35);
      float cSw = cos(swirlAngle);
      float sSw = sin(swirlAngle);
      vec3 gSwirl = vec3(
        gTilted.x * cSw - gTilted.z * sSw,
        gTilted.y,
        gTilted.x * sSw + gTilted.z * cSw
      );
      vec3 subtleDrift = vec3(
        cos(aPhase + uGlobeRotation * 0.4),
        sin(aPhase * 1.2),
        sin(aZSeed * 3.14159)
      ) * (0.065 * (1.0 - formEase));
      vec3 gTarget = gSwirl * breathScale * mix(0.76, 1.0, formEase) + subtleDrift;
      vec3 globeWorld = vec3(
        uGlobeCenter.x + gTarget.x * uGlobeRadius,
        uGlobeCenter.y + gTarget.y * uGlobeRadius,
        gTarget.z * uGlobeRadius
      );

      // Per-particle staggered morph interpolation with swirling streamline arc
      float morphDelay = aGlobeSeed * 0.24;
      float localMorph = clamp((uMorphProgress - morphDelay) / 0.76, 0.0, 1.0);
      float morphEase = localMorph * localMorph * (3.0 - 2.0 * localMorph);

      float arcBell = sin(3.14159 * morphEase);
      vec3 flowSwirl = vec3(
        cos(uGlobeRotation + aPhase * 1.5) * 0.48 - 0.18 * gTilted.x,
        -0.22 * arcBell,
        sin(uGlobeRotation + aPhase * 1.5) * 0.42
      ) * (arcBell * uGlobeRadius * 0.38);

      worldPos = mix(globeWorld, worldPos, morphEase) + flowSwirl;

      // Internal intelligence energy wave traveling meridionally across the sphere
      float meridianWave = pow(max(0.0, 0.5 + 0.5 * cos(gTilted.y * 3.2 - uGlobePulse * 1.35)), 2.0);
      float globeWaveBoost = 1.0 + (meridianWave * 0.40 + uPointerWake * 0.16) * (1.0 - isMist);
      float globeFormationFade = 0.68 + 0.32 * smoothstep01(0.0, 0.55, formEase);
      float themeGlobeScale = uIsDark > 0.5 ? (uIsMobile > 0.5 ? 0.82 : 0.84) : (uIsMobile > 0.5 ? 0.54 : 0.62);
      float mistCalm = isMist > 0.5 ? (uIsMobile > 0.5 ? 0.42 : 0.65) : 1.0;
      float globeAlpha = clamp(aAlpha * uGlobeAlphaScale * themeGlobeScale * globeWaveBoost * mistCalm, 0.0, 0.88) * globeFormationFade;

      // Smoothly dissolve particles whose River target sits out-of-viewport as morph completes
      float offscreenExitFade = inViewport > 0.5
        ? 1.0
        : 1.0 - smoothstep01(0.28, 0.94, localMorph);
      float keepFilter = aKeep <= keepThresh ? 1.0 : (1.0 - smoothstep01(0.55, 0.98, localMorph));

      keepMask = offscreenExitFade * keepFilter;
      riverAlpha = mix(globeAlpha, riverAlpha, morphEase) * keepMask;
      sizeFactor = mix(mix(0.76, 0.74, uIsMobile) * (1.0 + meridianWave * 0.16 * isCore), 1.0, morphEase);
    } else if (keepMask < 0.005) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      return;
    }

    vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float camDist = max(1.5, -mvPos.z);
    float distAtten = 10.2 / camDist;
    float ptSize = aSize * uDpr * uSizeScale * distAtten * sizeFactor * mix(1.0, 1.24, uIsMobile);
    if (isMist > 0.5) {
      ptSize = min(ptSize, (uIsMobile > 0.5 ? 24.0 : 44.0) * uDpr);
    }
    gl_PointSize = ptSize;

    // Camera-relative depth attenuation
    vDepthNorm = clamp((camDist - 8.2) / 4.0, 0.0, 1.0);
    float depthFade = mix(1.0, 0.62, vDepthNorm);

    vAlpha = clamp(riverAlpha * depthFade, 0.0, 0.98);
    vLayer = aLayer;
    vTint = fract(aPhase * 1.618);
  }
`;

export const RIVER_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uCoreColor;
  uniform vec3 uSparkColor;
  uniform vec3 uHaloColor;
  uniform float uThemeAlpha;
  uniform float uIsDark;

  varying float vAlpha;
  varying float vLayer;
  varying float vTint;
  varying float vDepthNorm;

  void main() {
    if (vAlpha < 0.014) discard;

    vec2 uv = gl_PointCoord - vec2(0.5);
    float r = length(uv) * 2.0;
    if (r > 1.0) discard;

    float isCore = step(vLayer, 0.5);
    float isSecondary = step(0.5, vLayer) * step(vLayer, 1.5);
    float isForeground = step(1.5, vLayer) * step(vLayer, 2.5);
    float isSpark = step(2.5, vLayer) * step(vLayer, 3.5);
    float isMist = step(3.5, vLayer);

    float coreMask = smoothstep(0.64, 0.0, r);
    float haloMask = exp(-r * r * mix(2.7, 1.9, isMist));
    float shapeAlpha = haloMask * 0.68;

    if (isCore > 0.5 || isSpark > 0.5) {
      shapeAlpha = max(coreMask * 1.0, haloMask * 0.78);
    } else if (isForeground > 0.5) {
      // Soft near-camera bokeh circle
      shapeAlpha = smoothstep(1.0, 0.2, r) * 0.54;
    } else if (isMist > 0.5) {
      shapeAlpha = exp(-r * r * 1.95) * (uIsDark > 0.5 ? 0.36 : 0.24);
    }

    vec3 col = mix(uHaloColor, uCoreColor, clamp(coreMask + isCore * 0.65, 0.0, 1.0));
    col = mix(col, uSparkColor, isSpark * coreMask * 0.88 + vTint * isCore * 0.14);
    if (isSecondary > 0.5) {
      col = mix(uHaloColor, uCoreColor, 0.45);
    }

    gl_FragColor = vec4(col, shapeAlpha * vAlpha * uThemeAlpha);
  }
`;

export interface RiverShaderUniformSeed {
  lutTexture: THREE.DataTexture;
  simTimeSec: number;
  flowOffset: number;
  viewTopNorm?: number;
  viewSpanNorm?: number;
  dpr: number;
  sizeScale: number;
  worldHalfW?: number;
  worldHalfH?: number;
  breath: number;
  pulseStageCode?: number;
  pulseIntensity?: number;
  isMobile: boolean;
  enableForeground: boolean;
  formationProgress: number;
  morphProgress: number;
  globeRotation: number;
  globePulse: number;
  globeCenterX: number;
  globeCenterY: number;
  globeRadius: number;
  globeAlphaScale: number;
  wakePositions: THREE.Vector4[];
  wakeVelocities: THREE.Vector4[];
  pointerNdcX?: number;
  pointerNdcY?: number;
  pointerWake?: number;
  hasActiveWake?: number;
  coreColor: string;
  sparkColor: string;
  haloColor: string;
  themeAlpha: number;
  isDark: boolean;
}

export interface RiverShaderUniformMap {
  [uniform: string]: THREE.IUniform<unknown>;
  uSplineLut: THREE.IUniform<THREE.DataTexture>;
  uTime: THREE.IUniform<number>;
  uFlowOffset: THREE.IUniform<number>;
  uViewTopNorm: THREE.IUniform<number>;
  uViewSpanNorm: THREE.IUniform<number>;
  uDpr: THREE.IUniform<number>;
  uSizeScale: THREE.IUniform<number>;
  uWorldHalfW: THREE.IUniform<number>;
  uWorldHalfH: THREE.IUniform<number>;
  uBreath: THREE.IUniform<number>;
  uPulseStageCode: THREE.IUniform<number>;
  uPulseIntensity: THREE.IUniform<number>;
  uIsMobile: THREE.IUniform<number>;
  uEnableForeground: THREE.IUniform<number>;
  uFormationProgress: THREE.IUniform<number>;
  uMorphProgress: THREE.IUniform<number>;
  uGlobeRotation: THREE.IUniform<number>;
  uGlobePulse: THREE.IUniform<number>;
  uGlobeCenter: THREE.IUniform<THREE.Vector2>;
  uGlobeRadius: THREE.IUniform<number>;
  uGlobeAlphaScale: THREE.IUniform<number>;
  uWakePos: THREE.IUniform<THREE.Vector4[]>;
  uWakeVel: THREE.IUniform<THREE.Vector4[]>;
  uPointerNdc: THREE.IUniform<THREE.Vector2>;
  uPointerWake: THREE.IUniform<number>;
  uHasActiveWake: THREE.IUniform<number>;
  uCoreColor: THREE.IUniform<THREE.Color>;
  uSparkColor: THREE.IUniform<THREE.Color>;
  uHaloColor: THREE.IUniform<THREE.Color>;
  uThemeAlpha: THREE.IUniform<number>;
  uIsDark: THREE.IUniform<number>;
}

/**
 * Canonical ShaderMaterial uniform initializer guaranteeing 100% parity
 * with all uniforms declared in RIVER_VERTEX_SHADER & RIVER_FRAGMENT_SHADER.
 */
export function createRiverShaderUniforms(
  seed: RiverShaderUniformSeed,
): RiverShaderUniformMap {
  return {
    uSplineLut: { value: seed.lutTexture },
    uTime: { value: seed.simTimeSec },
    uFlowOffset: { value: seed.flowOffset },
    uViewTopNorm: { value: seed.viewTopNorm ?? 0 },
    uViewSpanNorm: { value: seed.viewSpanNorm ?? 0.14 },
    uDpr: { value: seed.dpr },
    uSizeScale: { value: seed.sizeScale },
    uWorldHalfW: { value: seed.worldHalfW ?? 5 },
    uWorldHalfH: { value: seed.worldHalfH ?? 3.8 },
    uBreath: { value: seed.breath },
    uPulseStageCode: { value: seed.pulseStageCode ?? 99 },
    uPulseIntensity: { value: seed.pulseIntensity ?? 0 },
    uIsMobile: { value: seed.isMobile ? 1 : 0 },
    uEnableForeground: { value: seed.enableForeground ? 1 : 0 },
    uFormationProgress: { value: seed.formationProgress },
    uMorphProgress: { value: seed.morphProgress },
    uGlobeRotation: { value: seed.globeRotation },
    uGlobePulse: { value: seed.globePulse },
    uGlobeCenter: { value: new THREE.Vector2(seed.globeCenterX, seed.globeCenterY) },
    uGlobeRadius: { value: seed.globeRadius },
    uGlobeAlphaScale: { value: seed.globeAlphaScale },
    uWakePos: { value: seed.wakePositions },
    uWakeVel: { value: seed.wakeVelocities },
    uPointerNdc: { value: new THREE.Vector2(seed.pointerNdcX ?? 0, seed.pointerNdcY ?? 0) },
    uPointerWake: { value: seed.pointerWake ?? 0 },
    uHasActiveWake: { value: seed.hasActiveWake ?? 0 },
    uCoreColor: { value: new THREE.Color(seed.coreColor) },
    uSparkColor: { value: new THREE.Color(seed.sparkColor) },
    uHaloColor: { value: new THREE.Color(seed.haloColor) },
    uThemeAlpha: { value: seed.themeAlpha },
    uIsDark: { value: seed.isDark ? 1 : 0 },
  };
}

/**
 * Ensures any recreated or HMR-preserved ShaderMaterial has every uniform key initialized.
 * Returns the typed uniform map so frame updates never dereference undefined uniform slots.
 */
export function ensureRiverShaderUniforms(
  uniforms: Record<string, THREE.IUniform<unknown>>,
  fallbackTex: THREE.DataTexture,
): RiverShaderUniformMap {
  let repaired = false;
  if (!uniforms.uSplineLut) {
    uniforms.uSplineLut = { value: fallbackTex };
    repaired = true;
  }
  if (!uniforms.uWakePos || !uniforms.uWakeVel) {
    const fallbackWake = createWakeTrailState();
    uniforms.uWakePos = uniforms.uWakePos ?? { value: fallbackWake.positions };
    uniforms.uWakeVel = uniforms.uWakeVel ?? { value: fallbackWake.velocities };
    repaired = true;
  }
  const vec2Defaults: readonly (readonly [string, number, number])[] = [
    ["uGlobeCenter", 0, 0],
    ["uPointerNdc", 0, 0],
  ];
  for (const [key, x, y] of vec2Defaults) {
    if (!uniforms[key]) {
      uniforms[key] = { value: new THREE.Vector2(x, y) };
      repaired = true;
    }
  }
  const colorDefaults: readonly (readonly [string, string])[] = [
    ["uCoreColor", "#c7f36b"],
    ["uSparkColor", "#f4ffe0"],
    ["uHaloColor", "#8fc441"],
  ];
  for (const [key, hex] of colorDefaults) {
    if (!uniforms[key]) {
      uniforms[key] = { value: new THREE.Color(hex) };
      repaired = true;
    }
  }
  const scalarDefaults: readonly (readonly [string, number])[] = [
    ["uTime", 0],
    ["uFlowOffset", 0],
    ["uViewTopNorm", 0],
    ["uViewSpanNorm", 0.14],
    ["uDpr", 1],
    ["uSizeScale", 1],
    ["uWorldHalfW", 5],
    ["uWorldHalfH", 3.8],
    ["uBreath", 1],
    ["uPulseStageCode", 99],
    ["uPulseIntensity", 0],
    ["uIsMobile", 0],
    ["uEnableForeground", 1],
    ["uFormationProgress", 1],
    ["uMorphProgress", 0],
    ["uGlobeRotation", 0],
    ["uGlobePulse", 0],
    ["uGlobeRadius", 1],
    ["uGlobeAlphaScale", 0.8],
    ["uPointerWake", 0],
    ["uHasActiveWake", 0],
    ["uThemeAlpha", 0.85],
    ["uIsDark", 1],
  ];
  for (const [key, val] of scalarDefaults) {
    if (!uniforms[key]) {
      uniforms[key] = { value: val };
      repaired = true;
    }
  }
  void repaired;
  return uniforms as RiverShaderUniformMap;
}
