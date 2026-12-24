"use client";

import { computeGlobePoint } from "@/components/river/r3f/river-globe-geometry";
import type { RiverLifecycleStateId } from "@/components/river/river-loading-controller";
import type { RiverMotionStateId } from "@/components/river/river-motion-state";

interface SvgGlobeDot {
  x: number;
  y: number;
  r: number;
  o: number;
  accent: boolean;
  halo: boolean;
}

function projectGlobeDots(
  count: number,
  cx: number,
  cy: number,
  radiusPx: number,
): readonly SvgGlobeDot[] {
  const dots: SvgGlobeDot[] = [];
  const rotY = 0.42;
  const tiltX = 0.24;
  const cosR = Math.cos(rotY);
  const sinR = Math.sin(rotY);
  const cosT = Math.cos(tiltX);
  const sinT = Math.sin(tiltX);

  for (let i = 0; i < count; i += 1) {
    const layer = i % 20 === 0 ? 4 : i % 13 === 4 ? 3 : i % 4 === 1 ? 1 : 0;
    const pt = computeGlobePoint(i, count, layer);

    const rx = pt.x * cosR + pt.z * sinR;
    const rz0 = -pt.x * sinR + pt.z * cosR;
    const ry = pt.y * cosT - rz0 * sinT;
    const rz = pt.y * sinT + rz0 * cosT;

    const perspective = 6.2 / Math.max(2.5, 6.2 - rz);
    const sx = +(cx + rx * radiusPx * perspective).toFixed(1);
    const sy = +(cy - ry * radiusPx * perspective).toFixed(1);
    const depth = Math.max(0, Math.min(1, (rz + 1.15) / 2.3));
    const limb = Math.max(0, Math.min(1, Math.hypot(rx, ry)));
    const limbBoost = limb > 0.68 ? (limb - 0.68) * 0.72 : 0;

    if (layer === 4) {
      dots.push({
        x: sx,
        y: sy,
        r: +(3.6 + depth * 2.4).toFixed(2),
        o: +(0.045 + depth * 0.055).toFixed(3),
        accent: true,
        halo: false,
      });
      continue;
    }

    const rBase = layer === 3 ? 2.05 : layer === 0 ? 1.48 : 1.12;
    const r = +(rBase * (0.76 + depth * 0.58)).toFixed(2);
    const baseAlpha = rz >= 0 ? 0.36 + depth * 0.52 : 0.16 + depth * 0.28;
    const o = +Math.max(0.18, Math.min(0.92, baseAlpha + limbBoost)).toFixed(2);

    dots.push({
      x: sx,
      y: sy,
      r,
      o,
      accent: layer !== 1 || depth > 0.52,
      halo: layer === 3 && rz > -0.15,
    });
  }

  return dots;
}

const DESKTOP_GLOBE_DOTS = projectGlobeDots(1050, 524, 246, 127);
const TABLET_GLOBE_DOTS = projectGlobeDots(720, 588, 339, 143);
const MOBILE_GLOBE_DOTS = projectGlobeDots(600, 312, 136, 66);

function renderSvgGlobeDots(dots: readonly SvgGlobeDot[]) {
  return dots.flatMap((d, idx) => {
    const fill = d.accent ? "var(--nx-accent)" : "var(--nx-text-secondary)";
    if (!d.halo) {
      return (
        <circle key={idx} cx={d.x} cy={d.y} r={d.r} fill={fill} opacity={d.o} />
      );
    }
    return [
      <circle
        key={`${idx}-h`}
        cx={d.x}
        cy={d.y}
        r={+(d.r * 2.55).toFixed(2)}
        fill="var(--nx-accent)"
        opacity={+(d.o * 0.22).toFixed(3)}
      />,
      <circle key={idx} cx={d.x} cy={d.y} r={d.r} fill={fill} opacity={d.o} />,
    ];
  });
}

export interface RiverStaticFallbackProps {
  variant?: "globe-bootstrap" | "river-static";
  mode?: "reduced-static" | "animated";
  motionState?: RiverMotionStateId;
  lifecycle?: RiverLifecycleStateId;
  engineLabel?: string;
  exposeTestId?: boolean;
  fadingOut?: boolean;
}

/**
 * SSR-safe visual backdrop:
 * - Default initial paint (`variant="globe-bootstrap"`) renders a lightweight 3D-projected
 *   SVG nano-particle Globe immediately so refresh/SSR/slow networks never show a blank background.
 * - Under `prefers-reduced-motion` (`variant="river-static"`), renders calm static River paths.
 */
export function RiverStaticFallback({
  variant = "globe-bootstrap",
  mode = "animated",
  motionState = "READING_IDLE",
  lifecycle = "BOOTSTRAP",
  engineLabel = "ssr-globe-bootstrap",
  exposeTestId = true,
  fadingOut = false,
}: RiverStaticFallbackProps) {
  const testIdProps = exposeTestId
    ? { "data-testid": "river-of-intelligence-canvas" }
    : { "data-river-bootstrap-overlay": fadingOut ? "fading" : "active" };

  return (
    <div
      {...testIdProps}
      data-river-engine={engineLabel}
      data-river-mode={mode}
      data-motion-state={motionState}
      data-river-lifecycle={lifecycle}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 h-full w-full transition-opacity duration-[420ms] ease-out ${fadingOut ? "opacity-0" : "opacity-100"
        }`}
    >
      {variant === "river-static" ? (
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="h-full w-full opacity-40"
          fill="none"
        >
          <path
            d="M 280 0 C 440 240, 740 440, 720 900"
            stroke="var(--nx-accent)"
            strokeWidth="2.4"
            strokeDasharray="2 10"
            strokeLinecap="round"
          />
          <path
            d="M 315 0 C 475 260, 780 460, 738 900"
            stroke="var(--nx-accent)"
            strokeWidth="1.4"
            strokeDasharray="2 14"
            strokeLinecap="round"
            opacity="0.55"
          />
        </svg>
      ) : (
        <div className="nx-globe-bootstrap-layer h-full w-full">
          {/* Desktop Globe Bootstrap */}
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            className="hidden h-full w-full lg:block"
            fill="none"
          >
            <defs>
              <radialGradient id="nx-globe-glow-lg" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="var(--nx-accent)" stopOpacity="0.24" />
                <stop offset="48%" stopColor="var(--nx-accent)" stopOpacity="0.09" />
                <stop offset="80%" stopColor="var(--nx-accent)" stopOpacity="0.025" />
                <stop offset="100%" stopColor="var(--nx-accent)" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx={524} cy={246} r={168} fill="url(#nx-globe-glow-lg)" />
            {renderSvgGlobeDots(DESKTOP_GLOBE_DOTS)}
          </svg>

          {/* Tablet Globe Bootstrap */}
          <svg
            viewBox="0 0 768 1024"
            preserveAspectRatio="xMidYMid slice"
            className="hidden h-full w-full md:block lg:hidden"
            fill="none"
          >
            <defs>
              <radialGradient id="nx-globe-glow-md" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="var(--nx-accent)" stopOpacity="0.24" />
                <stop offset="48%" stopColor="var(--nx-accent)" stopOpacity="0.09" />
                <stop offset="80%" stopColor="var(--nx-accent)" stopOpacity="0.025" />
                <stop offset="100%" stopColor="var(--nx-accent)" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx={588} cy={339} r={188} fill="url(#nx-globe-glow-md)" />
            {renderSvgGlobeDots(TABLET_GLOBE_DOTS)}
          </svg>

          {/* Mobile Globe Bootstrap */}
          <svg
            viewBox="0 0 390 844"
            preserveAspectRatio="xMidYMid slice"
            className="block h-full w-full md:hidden"
            fill="none"
          >
            <defs>
              <radialGradient id="nx-globe-glow-sm" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="var(--nx-accent)" stopOpacity="0.24" />
                <stop offset="48%" stopColor="var(--nx-accent)" stopOpacity="0.09" />
                <stop offset="80%" stopColor="var(--nx-accent)" stopOpacity="0.025" />
                <stop offset="100%" stopColor="var(--nx-accent)" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx={312} cy={136} r={90} fill="url(#nx-globe-glow-sm)" />
            {renderSvgGlobeDots(MOBILE_GLOBE_DOTS)}
          </svg>
        </div>
      )}
    </div>
  );
}
