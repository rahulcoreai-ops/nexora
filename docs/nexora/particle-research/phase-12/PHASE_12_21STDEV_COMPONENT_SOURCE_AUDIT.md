# Phase 12 — 21st.dev Component Source Audit

## 1. Upstream Attribution & License
- **Listing:** 21st.dev Globe Collection — Globe by `@ln-dev7` (`https://dev.21st.dev/@ln-dev7/components/globe`)
- **Official Registry Source:** `https://threecn.dev/r/globe.json`
- **License:** MIT (per listing)
- **Registry Files Inspected:**
  - `components/threecn/globe.tsx`
  - `components/threecn/scene-container.tsx`
  - `components/hooks/use-shadcn-theme.ts`
- **Declared Upstream Dependencies:** `three`, `@react-three/fiber`, `@react-three/drei`.

## 2. Architecture & Visual Techniques Extracted
1. **Fibonacci Dotted Surface (`fibonacciSphere`):** Uniform `y = 1 - (i / (count - 1)) * 2`, `r = sqrt(1 - y^2)`, `theta = golden * i` (`Math.PI * (3 - Math.sqrt(5))`), avoiding random clustering or polar holes.
2. **Faint Inner Depth Sphere:** `sphereGeometry` at `0.985 * R` (`32×32` segments) with translucent `meshBasicMaterial` (`opacity: 0.06`) to give front-hemisphere dots crisp visual separation from back-hemisphere dots.
3. **Dual Tilted Orbital Rings:**
   - Primary ring: `torusGeometry` at `1.175 * R` (`2.35 / 2.0`), rotated `[Math.PI / 2, 0, 0]`, `primaryColor`, `opacity: 0.4`.
   - Secondary ring: `torusGeometry` at `1.30 * R` (`2.6 / 2.0`), rotated `[Math.PI / 2.4, 0.6, 0]`, `mutedColor`, `opacity: 0.3`.
4. **Axial Tilt & Continuous Rotation:** Group `rotation={[0.4, 0, 0.15]}` with smooth `rotation.y` increment in `useFrame`.

## 3. Why `SceneContainer` Was Not Mounted Directly
`SceneContainer` mounts a standalone `<Canvas>`, `@react-three/drei` `OrbitControls`, and multi-light `Rig`. Mounting it directly would violate NEXORA's single-`<Canvas>`, single-`THREE.Points` architecture and break Globe-to-River morphing. Instead, only the compatible visual geometry, tilt, hemisphere depth, and orbit-ring techniques were adapted into `RiverScene3D`, `river-globe-geometry.ts`, `river-shaders.ts`, and `river-globe-rings.tsx` with zero new npm dependencies.
