import type { RiverThemeMode } from "@/components/river/river-stage-config";

export interface RiverThemePalette {
  mode: RiverThemeMode;
  background: string;
  backgroundSecondary: string;
  surface: string;
  accent: string;
  accentHover: string;
  textPrimary: string;
  /** Soft halo secondary tint blended toward surface/accent without introducing off-brand hues. */
  haloTint: string;
}

export interface RiverSpriteSet {
  microDot: CanvasImageSource;
  coreSpark: CanvasImageSource;
  softTrail: CanvasImageSource;
  ambientNode: CanvasImageSource;
}

export interface RiverThemeAtlas {
  cacheKey: string;
  mode: RiverThemeMode;
  palette: RiverThemePalette;
  backend: "offscreen-canvas" | "html-canvas" | "descriptor-fallback";
  sprites: RiverSpriteSet | null;
}

/** Minimal fallback signature matching `src/styles/tokens.css` CSS variable names. */
const TOKEN_FALLBACK_DEFAULTS: Record<RiverThemeMode, RiverThemePalette> = {
  dark: {
    mode: "dark",
    background: "#0b0d0c",
    backgroundSecondary: "#101411",
    surface: "#141816",
    accent: "#c7f36b",
    accentHover: "#d5f995",
    textPrimary: "#f3f5f2",
    haloTint: "#8fb846",
  },
  light: {
    mode: "light",
    background: "#f6f7f3",
    backgroundSecondary: "#f0f2ed",
    surface: "#ffffff",
    accent: "#526b2d",
    accentHover: "#405522",
    textPrimary: "#171b17",
    haloTint: "#7c9457",
  },
};

function readCssVar(styles: CSSStyleDeclaration, name: string, fallback: string): string {
  const val = styles.getPropertyValue(name).trim();
  return val.length > 0 ? val : fallback;
}

/**
 * Resolves live theme colors from existing CSS tokens (`src/styles/tokens.css`)
 * without duplicating a separate hardcoded theme system.
 */
export function resolveRiverThemePalette(
  mode: RiverThemeMode,
  rootElement?: Element | null,
): RiverThemePalette {
  const base = TOKEN_FALLBACK_DEFAULTS[mode];

  if (typeof window === "undefined" || typeof document === "undefined") {
    return { ...base };
  }

  const target = rootElement ?? document.documentElement;
  const styles = window.getComputedStyle(target);

  return {
    mode,
    background: readCssVar(styles, "--nx-bg", base.background),
    backgroundSecondary: readCssVar(
      styles,
      "--nx-bg-secondary",
      base.backgroundSecondary,
    ),
    surface: readCssVar(styles, "--nx-surface", base.surface),
    accent: readCssVar(styles, "--nx-accent", base.accent),
    accentHover: readCssVar(styles, "--nx-accent-hover", base.accentHover),
    textPrimary: readCssVar(styles, "--nx-text-primary", base.textPrimary),
    haloTint: base.haloTint,
  };
}

/**
 * Converts hex (`#RGB` / `#RRGGBB`) or `rgb(...)` into `rgba(r, g, b, alpha)` for Canvas gradients.
 */
export function colorWithAlpha(color: string, alpha: number): string {
  const clampedAlpha = Math.max(0, Math.min(1, Number.isFinite(alpha) ? alpha : 1));
  const raw = color.trim();

  if (raw.startsWith("#")) {
    const hex = raw.slice(1);
    if (hex.length === 3) {
      const r = Number.parseInt(hex[0] + hex[0], 16);
      const g = Number.parseInt(hex[1] + hex[1], 16);
      const b = Number.parseInt(hex[2] + hex[2], 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return `rgba(${r}, ${g}, ${b}, ${clampedAlpha})`;
      }
    }
    if (hex.length === 6) {
      const r = Number.parseInt(hex.slice(0, 2), 16);
      const g = Number.parseInt(hex.slice(2, 4), 16);
      const b = Number.parseInt(hex.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return `rgba(${r}, ${g}, ${b}, ${clampedAlpha})`;
      }
    }
  }

  const rgbMatch = raw.match(
    /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)/i,
  );
  if (rgbMatch) {
    return `rgba(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}, ${clampedAlpha})`;
  }

  return `rgba(199, 243, 107, ${clampedAlpha})`;
}

interface CanvasSurfaceAllocation {
  canvas: OffscreenCanvas | HTMLCanvasElement;
  backend: "offscreen-canvas" | "html-canvas";
}

function allocateSpriteSurface(size: number): CanvasSurfaceAllocation | null {
  if (typeof OffscreenCanvas !== "undefined") {
    return {
      canvas: new OffscreenCanvas(size, size),
      backend: "offscreen-canvas",
    };
  }
  if (typeof document !== "undefined" && typeof document.createElement === "function") {
    const el = document.createElement("canvas");
    el.width = size;
    el.height = size;
    return {
      canvas: el,
      backend: "html-canvas",
    };
  }
  return null;
}

function paintRadialSprite(
  size: number,
  stops: readonly [number, string][],
): CanvasSurfaceAllocation | null {
  const allocation = allocateSpriteSurface(size);
  if (!allocation) return null;

  try {
    const ctx = allocation.canvas.getContext("2d") as
      | OffscreenCanvasRenderingContext2D
      | CanvasRenderingContext2D
      | null;
    if (!ctx) return null;

    const half = size * 0.5;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    for (let i = 0; i < stops.length; i += 1) {
      grad.addColorStop(stops[i][0], stops[i][1]);
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return allocation;
  } catch {
    return null;
  }
}

export function buildAtlasCacheKey(palette: RiverThemePalette): string {
  return `${palette.mode}|${palette.accent}|${palette.accentHover}|${palette.background}`;
}

/**
 * Generates and caches theme sprite stamps for Canvas 2D drawImage() stamping.
 * Reuses cached atlas across calls when mode and CSS theme tokens remain unchanged.
 */
export class RiverThemeAtlasCache {
  private cachedAtlas: RiverThemeAtlas | null = null;

  getAtlas(
    mode: RiverThemeMode,
    rootElement?: Element | null,
  ): RiverThemeAtlas {
    const palette = resolveRiverThemePalette(mode, rootElement);
    const cacheKey = buildAtlasCacheKey(palette);

    if (this.cachedAtlas && this.cachedAtlas.cacheKey === cacheKey) {
      return this.cachedAtlas;
    }

    const isDark = mode === "dark";
    const micro = paintRadialSprite(16, [
      [0, colorWithAlpha(isDark ? "#f8ffe8" : palette.accentHover, isDark ? 1 : 0.98)],
      [0.42, colorWithAlpha(palette.accentHover, isDark ? 0.98 : 0.92)],
      [0.68, colorWithAlpha(palette.accent, isDark ? 0.62 : 0.46)],
      [0.88, colorWithAlpha(palette.accent, isDark ? 0.14 : 0.08)],
      [1, colorWithAlpha(palette.accent, 0)],
    ]);
    const core = paintRadialSprite(32, [
      [0, colorWithAlpha(isDark ? "#ffffff" : palette.accentHover, isDark ? 1 : 0.96)],
      [0.22, colorWithAlpha(palette.accentHover, isDark ? 0.96 : 0.84)],
      [0.48, colorWithAlpha(palette.accent, isDark ? 0.56 : 0.38)],
      [1, colorWithAlpha(palette.accent, 0)],
    ]);
    const trail = paintRadialSprite(48, [
      [0, colorWithAlpha(palette.accent, isDark ? 0.6 : 0.44)],
      [0.38, colorWithAlpha(palette.haloTint, isDark ? 0.26 : 0.18)],
      [1, colorWithAlpha(palette.background, 0)],
    ]);
    const node = paintRadialSprite(64, [
      [0, colorWithAlpha(palette.accent, isDark ? 0.32 : 0.2)],
      [0.46, colorWithAlpha(palette.haloTint, isDark ? 0.14 : 0.08)],
      [1, colorWithAlpha(palette.background, 0)],
    ]);

    if (micro && core && trail && node) {
      this.cachedAtlas = {
        cacheKey,
        mode,
        palette,
        backend: core.backend,
        sprites: {
          microDot: micro.canvas,
          coreSpark: core.canvas,
          softTrail: trail.canvas,
          ambientNode: node.canvas,
        },
      };
    } else {
      this.cachedAtlas = {
        cacheKey,
        mode,
        palette,
        backend: "descriptor-fallback",
        sprites: null,
      };
    }

    return this.cachedAtlas;
  }

  invalidate(): void {
    this.cachedAtlas = null;
  }

  getCachedKey(): string | null {
    return this.cachedAtlas?.cacheKey ?? null;
  }
}
