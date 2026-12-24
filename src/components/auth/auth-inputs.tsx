"use client";

import { useState, type ChangeEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AnimatedIcon, type AnimatedIconName } from "@/components/ui/animated-icon";

interface AuthTextFieldProps {
  id: string;
  label: string;
  type: "email" | "text";
  autoComplete?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  icon?: AnimatedIconName;
  required?: boolean;
  disabled?: boolean;
  isValid?: boolean;
  isInvalid?: boolean;
}

export function AuthTextField({
  id,
  label,
  type,
  autoComplete,
  value,
  onChange,
  placeholder,
  icon,
  required = true,
  disabled = false,
  isValid = false,
  isInvalid = false,
}: AuthTextFieldProps) {
  const [focused, setFocused] = useState(false);

  const borderClass = isInvalid
    ? "border-red-400/80 ring-2 ring-red-400/15"
    : focused
      ? "border-nx-accent ring-2 ring-nx-accent/15"
      : isValid
        ? "border-nx-accent/45"
        : "border-nx-border-strong/80 hover:border-nx-border-strong";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className="block text-[12px] font-medium text-nx-text-secondary"
        >
          {label}
        </label>
        {isValid && !focused ? (
          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1 font-mono text-[10px] text-nx-accent"
          >
            <AnimatedIcon name="check" size={11} animated={false} />
            <span>Valid</span>
          </span>
        ) : null}
      </div>
      <div className="relative flex items-center">
        {icon ? (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-3.5 transition-colors duration-150 ${
              focused ? "text-nx-accent" : "text-nx-text-muted"
            }`}
          >
            <AnimatedIcon name={icon} size={15} animated={false} />
          </span>
        ) : null}
        <input
          id={id}
          type={type}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          aria-invalid={isInvalid || undefined}
          className={`h-10 w-full rounded-xl border bg-nx-bg-secondary/80 ${
            icon ? "pl-10" : "pl-3.5"
          } pr-3.5 text-[13px] text-nx-text-primary transition-[border-color,box-shadow,background-color] duration-150 placeholder:text-nx-text-muted placeholder:transition-opacity placeholder:duration-200 focus:bg-nx-bg-secondary focus:outline-none focus:placeholder:opacity-55 disabled:cursor-not-allowed disabled:opacity-60 ${borderClass}`}
        />
      </div>
    </div>
  );
}

interface AuthPasswordFieldProps {
  id: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  value: string;
  onChange: (value: string) => void;
  showPassword: boolean;
  onToggleShowPassword: () => void;
  placeholder: string;
  disabled?: boolean;
  rightSlot?: React.ReactNode;
  strength?: { score: 0 | 1 | 2 | 3 | 4; label: string };
}

export function AuthPasswordField({
  id,
  label,
  autoComplete,
  value,
  onChange,
  showPassword,
  onToggleShowPassword,
  placeholder,
  disabled = false,
  rightSlot,
  strength,
}: AuthPasswordFieldProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [focused, setFocused] = useState(false);
  const [entryPulse, setEntryPulse] = useState(0);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEntryPulse((p) => p + 1);
    onChange(e.target.value);
  };

  const strengthColor =
    strength?.score === 4
      ? "bg-nx-accent"
      : strength?.score === 3
        ? "bg-nx-accent/80"
        : strength?.score === 2
          ? "bg-amber-400/80"
          : "bg-red-400/80";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className="text-[12px] font-medium text-nx-text-secondary"
        >
          {label}
        </label>
        {rightSlot}
      </div>

      <div className="relative flex items-center">
        <motion.span
          key={entryPulse}
          aria-hidden="true"
          initial={
            prefersReducedMotion || entryPulse === 0
              ? false
              : { scale: 1.14, opacity: 0.75 }
          }
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className={`pointer-events-none absolute left-3.5 transition-colors duration-150 ${
            focused || value.length > 0 ? "text-nx-accent" : "text-nx-text-muted"
          }`}
        >
          <AnimatedIcon name="shield-check" size={15} animated={false} />
        </motion.span>

        <input
          id={id}
          type={showPassword ? "text" : "password"}
          autoComplete={autoComplete}
          required
          disabled={disabled}
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className={`h-10 w-full rounded-xl border bg-nx-bg-secondary/80 pl-10 pr-10 text-[13px] text-nx-text-primary transition-[border-color,box-shadow,background-color] duration-150 placeholder:text-nx-text-muted placeholder:transition-opacity placeholder:duration-200 focus:bg-nx-bg-secondary focus:outline-none focus:placeholder:opacity-55 disabled:cursor-not-allowed disabled:opacity-60 ${
            focused
              ? "border-nx-accent ring-2 ring-nx-accent/15 shadow-[0_0_18px_-8px_var(--nx-accent-glow)]"
              : "border-nx-border-strong/80 hover:border-nx-border-strong"
          }`}
        />

        <motion.button
          type="button"
          onClick={onToggleShowPassword}
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
          className="absolute right-2.5 inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-nx-text-muted transition-colors hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
        >
          <motion.span
            key={showPassword ? "visible" : "masked"}
            initial={prefersReducedMotion ? false : { opacity: 0.4, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.15 }}
            className="inline-flex items-center justify-center"
          >
            <AnimatedIcon name="eye" size={15} animated={false} />
          </motion.span>
        </motion.button>
      </div>

      {strength && value.length > 0 ? (
        <div
          data-testid="password-strength-meter"
          className="flex items-center gap-2 pt-0.5"
        >
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-nx-border/70">
            <div
              className={`h-full rounded-full transition-[width,background-color] duration-200 ${strengthColor}`}
              style={{ width: `${(strength.score / 4) * 100}%` }}
            />
          </div>
          <span className="font-mono text-[10px] text-nx-text-secondary">
            {strength.label}
          </span>
        </div>
      ) : null}
    </div>
  );
}
