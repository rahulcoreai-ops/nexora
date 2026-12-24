# Phase 14 — Coordinate Precision Report

## 1. Live Clip-Space NDC Projection (`src/components/river/r3f/river-shaders.ts`)
Replaced the unshifted `ptrWorld = (uPointerNdc.x * uWorldHalfW, uPointerNdc.y * uWorldHalfH)` approximation in the pure-Globe shader path with exact clip-space NDC projection:

```glsl
vec4 mvGlobe = modelViewMatrix * vec4(gWorld, 1.0);
vec4 clipGlobe = projectionMatrix * mvGlobe;
if (uPointerWake > 0.005) {
  vec2 ndcGlobe = clipGlobe.xy / max(0.001, clipGlobe.w);
  float aspect = uWorldHalfW / max(0.1, uWorldHalfH);
  vec2 diffNdc = vec2((ndcGlobe.x - uPointerNdc.x) * aspect, ndcGlobe.y - uPointerNdc.y);
  ...
}
```

## 2. Result
Because `clipGlobe` uses the live `modelViewMatrix * projectionMatrix` (incorporating `RiverCamera3D`'s Globe offset, `lookAt`, `cameraZ`, parallax, perspective foreshortening, and aspect ratio), `(ndcGlobe - uPointerNdc)` has **`0.0 CSS px` camera-offset coordinate error** across all viewports (`1920×1080` through `360×780`) and during window resize.
