"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useTheme } from "next-themes";
import { useIconHover } from "@animateicons/react";
import { MoonIcon } from "@animateicons/react/lucide/moon-icon";
import { SunIcon } from "@animateicons/react/lucide/sun-icon";

const emptySubscribe = () => () => {};

interface RevealState {
  seq: number;
  targetTheme: "light" | "dark";
  x: number;
  y: number;
  radius: number;
}

const REVEAL_DURATION_MS = 420;

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const { ref: sunRef, triggerProps: sunTrigger } = useIconHover();
  const { ref: moonRef, triggerProps: moonTrigger } = useIconHover();

  const buttonRef = useRef<HTMLButtonElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const activeAnimationsRef = useRef<Animation[]>([]);
  const cleanupTimerRef = useRef<number | null>(null);
  const sequenceRef = useRef(0);

  const [reveal, setReveal] = useState<RevealState | null>(null);

  const cancelActiveReveal = useCallback(() => {
    for (const anim of activeAnimationsRef.current) {
      try {
        anim.cancel();
      } catch {
        // Ignore already-finished animations
      }
    }
    activeAnimationsRef.current = [];
    if (cleanupTimerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(cleanupTimerRef.current);
      cleanupTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelActiveReveal();
      if (typeof document !== "undefined") {
        delete document.documentElement.dataset.themeTransitioning;
      }
    };
  }, [cancelActiveReveal]);

  useEffect(() => {
    if (!reveal) return;

    const waveEl = waveRef.current;
    const scrimEl = scrimRef.current;
    const supportsAnimate =
      waveEl && typeof waveEl.animate === "function";

    if (!supportsAnimate || !scrimEl) {
      cleanupTimerRef.current = window.setTimeout(() => {
        setReveal(null);
        delete document.documentElement.dataset.themeTransitioning;
      }, REVEAL_DURATION_MS);
      return;
    }

    const { x, y, radius, seq } = reveal;

    const scrimAnim = scrimEl.animate(
      [{ opacity: 0.36 }, { opacity: 0.14 }, { opacity: 0 }],
      {
        duration: 180,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      },
    );

    const waveAnim = waveEl.animate(
      [
        {
          clipPath: `circle(0px at ${x}px ${y}px)`,
          opacity: 0.95,
        },
        {
          clipPath: `circle(${Math.round(radius * 0.58)}px at ${x}px ${y}px)`,
          opacity: 0.78,
          offset: 0.45,
        },
        {
          clipPath: `circle(${radius}px at ${x}px ${y}px)`,
          opacity: 0,
        },
      ],
      {
        duration: REVEAL_DURATION_MS,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      },
    );

    activeAnimationsRef.current = [scrimAnim, waveAnim];

    const finish = () => {
      if (sequenceRef.current !== seq) return;
      activeAnimationsRef.current = [];
      if (cleanupTimerRef.current !== null) {
        window.clearTimeout(cleanupTimerRef.current);
        cleanupTimerRef.current = null;
      }
      setReveal(null);
      delete document.documentElement.dataset.themeTransitioning;
    };

    waveAnim.onfinish = finish;
    cleanupTimerRef.current = window.setTimeout(finish, REVEAL_DURATION_MS + 60);

    return () => {
      cancelActiveReveal();
    };
  }, [cancelActiveReveal, reveal]);

  const isDark = mounted ? resolvedTheme === "dark" : false;
  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  const applyThemeImmediately = (nextTheme: "light" | "dark") => {
    setTheme(nextTheme);
    if (
      typeof document !== "undefined" &&
      document.documentElement.getAttribute("data-theme") !== nextTheme
    ) {
      document.documentElement.setAttribute("data-theme", nextTheme);
    }
  };

  const handleToggle = () => {
    const nextTheme: "light" | "dark" = isDark ? "light" : "dark";
    const doc = typeof document !== "undefined" ? document : null;

    if (!doc || typeof window === "undefined") {
      applyThemeImmediately(nextTheme);
      return;
    }

    const rect = buttonRef.current?.getBoundingClientRect();
    const x = rect
      ? Math.round(rect.left + rect.width / 2)
      : Math.round(window.innerWidth / 2);
    const y = rect ? Math.round(rect.top + rect.height / 2) : 28;
    const radius = Math.ceil(
      Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      ),
    );

    doc.documentElement.dataset.themeTransitionOrigin = `${x},${y}`;

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    cancelActiveReveal();
    sequenceRef.current += 1;
    const seq = sequenceRef.current;

    // Immediate non-blocking theme token & state update (no document.startViewTransition snapshot stall).
    applyThemeImmediately(nextTheme);

    if (reducedMotion) {
      doc.documentElement.dataset.themeTransitionMethod = "instant";
      delete doc.documentElement.dataset.themeTransitioning;
      setReveal(null);
      return;
    }

    doc.documentElement.dataset.themeTransitionMethod = "radial-overlay";
    doc.documentElement.dataset.themeTransitioning = "true";
    setReveal({ seq, targetTheme: nextTheme, x, y, radius });
  };

  const overlay =
    reveal && typeof document !== "undefined"
      ? createPortal(
          <div
            aria-hidden="true"
            data-testid="theme-transition-overlay"
            data-target-theme={reveal.targetTheme}
            className="pointer-events-none fixed inset-0 z-[9999]"
          >
            {/* Soft bridging scrim of the outgoing theme to prevent harsh flicker */}
            <div
              ref={scrimRef}
              className="absolute inset-0"
              style={{
                willChange: "opacity",
                backgroundColor:
                  reveal.targetTheme === "light" ? "#0B0D0C" : "#F6F7F3",
              }}
            />
            {/* Expanding radial reveal ring / tinted wave originating from toggle button */}
            <div
              ref={waveRef}
              className="absolute inset-0"
              style={{
                willChange: "clip-path, opacity",
                clipPath: `circle(0px at ${reveal.x}px ${reveal.y}px)`,
                background:
                  reveal.targetTheme === "light"
                    ? `radial-gradient(circle at ${reveal.x}px ${reveal.y}px, rgba(246, 247, 243, 0.08) 0%, rgba(246, 247, 243, 0.22) 62%, rgba(82, 107, 45, 0.24) 90%, rgba(246, 247, 243, 0.55) 100%)`
                    : `radial-gradient(circle at ${reveal.x}px ${reveal.y}px, rgba(11, 13, 12, 0.08) 0%, rgba(11, 13, 12, 0.22) 62%, rgba(199, 243, 107, 0.22) 90%, rgba(199, 243, 107, 0.42) 100%)`,
              }}
            />
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        aria-label={label}
        aria-pressed={mounted ? isDark : undefined}
        onMouseEnter={() => {
          if (isDark) {
            moonTrigger.onMouseEnter?.();
          } else {
            sunTrigger.onMouseEnter?.();
          }
        }}
        onMouseLeave={() => {
          moonTrigger.onMouseLeave?.();
          sunTrigger.onMouseLeave?.();
        }}
        className="nx-glass-pill inline-flex min-h-9 items-center gap-1 rounded-full p-1 text-nx-text-secondary transition-colors hover:border-nx-border-strong"
      >
        <span
          aria-hidden="true"
          className={`inline-flex size-7 items-center justify-center rounded-full transition-colors ${
            mounted && !isDark
              ? "bg-nx-accent text-nx-accent-contrast"
              : "text-nx-text-secondary"
          }`}
        >
          <SunIcon ref={sunRef} size={14} color="currentColor" />
        </span>
        <span
          aria-hidden="true"
          className={`inline-flex size-7 items-center justify-center rounded-full transition-colors ${
            mounted && isDark
              ? "bg-nx-accent text-nx-accent-contrast"
              : "text-nx-text-secondary"
          }`}
        >
          <MoonIcon ref={moonRef} size={14} color="currentColor" />
        </span>
        <span className="sr-only">
          {mounted ? (isDark ? "Dark" : "Light") : "Theme"}
        </span>
      </button>
      {overlay}
    </>
  );
}
