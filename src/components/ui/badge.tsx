import type { ReactNode } from "react";

export type BadgeVariant = "neutral" | "accent" | "outline";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    "border-nx-border bg-nx-surface-elevated text-nx-text-secondary",
  accent:
    "border-nx-accent/35 bg-nx-accent-subtle text-nx-accent",
  outline:
    "border-nx-border-strong bg-transparent text-nx-text-primary",
};

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}

export function Badge({
  variant = "neutral",
  className = "",
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium tracking-tight ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
