# Phase 11 to Phase 12 Recommendations

Based strictly on Phase 11 observations:

1. **Software WebGL / SwiftShader Fallback Handling**:
   - Headed Chromium with forced `--use-angle=swiftshader` on macOS stalled WebGL at `INITIALIZING` (`62%`) beyond `12s`, whereas native GPU headed Chromium completed all `9/9` scenarios cleanly. Phase 12 should evaluate graceful degradation or reduced-complexity fallback behavior when software WebGL rendering is detected.
2. **Resolve Pre-Existing Lint Warnings**:
   - Clean up the `3` pre-existing `no-location-assign-relative-destination` warnings in `navigation-menu.tsx` and `prompt-library-app.tsx` so `npm run lint` reports `0` warnings as well as `0` errors.
3. **Preserve `agy` CLI Check for External Plugin Workflows**:
   - `tools-installer` noted `agy` is not currently installed (`agy not found`), blocking `agy plugin install https://github.com/obra/superpowers` while `@opengsd/gsd-core@1.25.0` (`73` `gsd-*` skills) installed cleanly. If Superpowers is needed in Phase 12, install the `agy` CLI first.
