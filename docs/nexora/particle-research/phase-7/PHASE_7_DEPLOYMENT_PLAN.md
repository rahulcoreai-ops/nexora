# Phase 7 — Controlled Production Deployment Plan (Checkpoint H)

**Status:** Plan Ready (Not Executed — Awaiting Explicit Approval)

- **Runtime:** Node.js `>= 24.0.0` (`package.json`).
- **Build & Start:** `npm ci` -> `npm run build` (`next build`) -> `npm run start` (`next start`, or static/Next.js hosting adapter supporting `/`, `/prompt-library`, `/icon.svg`).
- **Environment Variables:** None required for the current static/client-side release (zero `process.env.*` references in `src/`).
- **HTTPS & Edge Security Headers:** Enforce HTTPS (TLS 1.2+) and configure `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Content-Security-Policy` at the hosting edge.
- **Health Check & Smoke Tests:** Verify HTTP `200` on `/` and `/prompt-library`, confirm `data-river-engine="r3f-webgl"` (or `"reduced-static"` under reduced motion), `canvasCount <= 1`, `Ask NEXORA` open/close, and zero console/network errors.
- **Monitoring:** Track Core Web Vitals (`FCP`, `LCP`, `CLS`, `INP`) and client-side `webglcontextlost` / ErrorBoundary telemetry after launch.
