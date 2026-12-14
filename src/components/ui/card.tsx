import type { HTMLAttributes, ReactNode } from "react";

export type CardVariant = "default" | "interactive" | "elevated";

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: "bg-nx-surface border-nx-border nx-card-shadow",
  interactive:
    "bg-nx-surface border-nx-border nx-card-shadow transition-[border-color,background-color,transform] duration-150 hover:border-nx-border-strong hover:bg-nx-surface-elevated/60",
  elevated: "bg-nx-surface-elevated border-nx-border-strong nx-card-shadow",
};

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: ReactNode;
}

export function Card({
  variant = "default",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border p-5 sm:p-6 ${VARIANT_CLASSES[variant]} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
