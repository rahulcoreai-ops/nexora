export const EXPERIMENT_B_CURL_FLOW_DEFAULTS = {
  workspaceMaxNormWidth: 0.08,
  playgroundMaxNormWidth: 0.14,
} as const;

export const GLSL_CURL_FLOW_BLOCK = /* glsl */ `
  if (uExpCurlEnabled > 0.5) {
    float layerPhaseRate = mix(1.0, 0.72, isSecondary) * mix(1.0, 1.15, isForeground);
    float tCurl = uTime * 0.34 * layerPhaseRate;
    float pX = evalYNorm * 11.5 + strandPhi * 0.85;
    float pY = branchX * 7.2 - tCurl;

    float curlU = cos(pX + tCurl) * 0.58 + sin(pY * 1.7 + aPhase * 0.5) * 0.42;
    float curlV = -sin(pY - tCurl * 0.8) * 0.55 + cos(pX * 1.4 - strandPhi) * 0.45;

    float clarityGuard = 1.0 - smoothstep01(4.5, 5.4, row3D.w);
    float appOffset = clamp(curlU * 0.068 * uExpCurlAmplitude, -0.08, 0.08) * appW;
    float expOffset = clamp((curlU * 0.65 + curlV * 0.35) * 0.125 * uExpCurlAmplitude, -0.14, 0.14) * expW;

    xNorm = clamp(xNorm + (appOffset + expOffset) * clarityGuard * footerFade, 0.0, 1.0);
  }
`;
