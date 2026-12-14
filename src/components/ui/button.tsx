import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { LoaderCircleIcon } from "@animateicons/react/lucide/loader-circle-icon";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-nx-accent text-nx-accent-contrast border border-transparent hover:bg-nx-accent-hover shadow-xs",
  secondary:
    "bg-nx-surface text-nx-text-primary border border-nx-border hover:border-nx-border-strong hover:bg-nx-surface-elevated",
  ghost:
    "bg-transparent text-nx-text-secondary border border-transparent hover:bg-nx-surface-elevated hover:text-nx-text-primary",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3.5 py-1.5 text-xs gap-1.5 rounded-full",
  md: "min-h-10 px-4 py-2 text-sm gap-2 rounded-full",
  lg: "min-h-11 px-5.5 py-2.5 text-sm sm:text-base gap-2 rounded-full",
};

export function getButtonClassName(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className = "",
): string {
  return [
    "inline-flex items-center justify-center font-medium whitespace-nowrap",
    "transition-[background-color,border-color,color,transform] duration-150 ease-out",
    "active:translate-y-px disabled:pointer-events-none disabled:opacity-50",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={getButtonClassName(variant, size, className)}
      {...props}
    >
      {loading ? (
        <span aria-hidden="true" className="inline-flex animate-spin motion-reduce:animate-none">
          <LoaderCircleIcon size={16} color="currentColor" isAnimated={false} />
        </span>
      ) : null}
      {children}
    </button>
  );
}

export interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={getButtonClassName(variant, size, className)}
      {...props}
    >
      {children}
    </Link>
  );
}
