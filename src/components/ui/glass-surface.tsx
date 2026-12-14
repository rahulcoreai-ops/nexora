import type { ElementType, HTMLAttributes, ReactNode } from "react";

export type GlassVariant = "nav" | "shell" | "panel" | "pill";

const VARIANT_CLASSES: Record<GlassVariant, string> = {
  nav: "nx-glass-nav",
  shell: "nx-glass-shell",
  panel: "nx-glass-panel",
  pill: "nx-glass-pill",
};

interface GlassSurfaceProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  variant?: GlassVariant;
  className?: string;
  as?: ElementType;
}

/**
 * Selective Liquid Glass surface with tiered depth and progressive enhancement.
 * Falls back cleanly to solid surface colors when backdrop-filter is unsupported
 * or prefers-reduced-transparency is enabled.
 */
export function GlassSurface({
  children,
  variant = "panel",
  className = "",
  as: Component = "div",
  ...props
}: GlassSurfaceProps) {
  return (
    <Component
      className={`${VARIANT_CLASSES[variant]} ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}
