"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { NexoraMark } from "@/components/brand/nexora-mark";
import {
  AuthPasswordField,
  AuthTextField,
} from "@/components/auth/auth-inputs";
import { AuthSocialRow } from "@/components/auth/auth-social-row";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import type { AuthMode, OAuthProvider } from "@/lib/auth/types";

interface AuthPanelProps {
  initialMode?: AuthMode;
  initialEmail?: string;
  initialToken?: string;
  callbackUrl?: string;
  variant?: "page" | "modal";
  onClose?: () => void;
  onSubmittingChange?: (submitting: boolean) => void;
}

type SignInMethod = "password" | "otp";

function evaluatePasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
} {
  if (!password) return { score: 0, label: "" };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  const labels = ["", "Weak", "Fair", "Good", "Strong"] as const;
  return {
    score: score as 0 | 1 | 2 | 3 | 4,
    label: labels[score] ?? "Weak",
  };
}

export function AuthPanel({
  initialMode = "sign-in",
  initialEmail = "",
  initialToken = "",
  callbackUrl = "",
  variant = "page",
  onClose,
  onSubmittingChange,
}: AuthPanelProps) {
  const router = useRouter();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [signInMethod, setSignInMethod] = useState<SignInMethod>("password");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [otpCode, setOtpCode] = useState("");
  const [verifyToken, setVerifyToken] = useState(initialToken);
  const [resetToken, setResetToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState("");
  const [resetRequested, setResetRequested] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [cooldownSec, setCooldownSec] = useState(0);
  const formContentRef = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number | "auto">("auto");

  const emailId = useId();
  const passwordId = useId();
  const confirmId = useId();
  const nameId = useId();
  const otpId = useId();
  const tokenId = useId();

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const t = window.setTimeout(() => setCooldownSec((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldownSec]);

  useEffect(() => {
    onSubmittingChange?.(submitting || Boolean(loadingProvider));
  }, [submitting, loadingProvider, onSubmittingChange]);

  useEffect(() => {
    const el = formContentRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const next = el.offsetHeight;
      if (next > 0) setMeasuredHeight(next);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mode, signInMethod, errorMessage, statusMessage]);

  const switchTopTab = (next: "sign-in" | "sign-up") => {
    if (next === "sign-in" && mode === "sign-up") {
      setPassword("");
      setConfirmPassword("");
    }
    setMode(next);
    setErrorMessage(null);
    setStatusMessage(null);
  };

  const handleOAuthClick = async (provider: OAuthProvider) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setLoadingProvider(provider);
    try {
      const res = await fetch(`/api/auth/oauth/${provider}`, {
        method: "GET",
      });
      if (res.redirected) {
        window.location.href = res.url;
        return;
      }
      const data = (await res.json()) as {
        error?: string;
        missingEnvVars?: string[];
      };
      const envHint = data.missingEnvVars?.length
        ? ` (Missing: ${data.missingEnvVars.join(", ")})`
        : "";
      setErrorMessage(
        `${data.error ?? "OAuth provider is not configured."}${envHint}`,
      );
    } catch {
      setErrorMessage("Unable to reach OAuth service. Please try again.");
    } finally {
      setLoadingProvider(null);
    }
  };

  const updateField =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      if (errorMessage) {
        setErrorMessage(null);
      }
    };

  const handleSignInSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage(null);
    setStatusMessage(null);

    if (!email.trim() || !email.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (signInMethod === "otp") {
      setSubmitting(true);
      try {
        const res = await fetch("/api/auth/otp/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          message?: string;
        };
        if (!res.ok) {
          setErrorMessage(
            data.error ?? "Could not send verification code.",
          );
          return;
        }
        setStatusMessage(
          data.message ?? "Verification code sent to your email.",
        );
        setCooldownSec(60);
        setMode("verify-otp");
      } catch {
        setErrorMessage("Network error while sending verification code.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/sign-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          keepSignedIn,
          callbackUrl,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        code?: string;
        redirectTo?: string;
      };
      if (!res.ok) {
        if (data.code === "EMAIL_NOT_VERIFIED") {
          setStatusMessage(
            "Your account is not verified yet. Verify your email below before signing in.",
          );
          setMode("verify-email");
          return;
        }
        setErrorMessage(data.error ?? "Invalid email address or password.");
        return;
      }
      router.push(data.redirectTo ?? "/dashboard");
    } catch {
      setErrorMessage("Unable to sign in right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage(null);
    setStatusMessage(null);

    if (fullName.trim().length < 2) {
      setErrorMessage("Please enter your full name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }
    if (!acceptedTerms) {
      setErrorMessage(
        "Please accept the Terms and Privacy Policy to create an account.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/sign-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName.trim(),
          email: email.trim(),
          password,
          confirmPassword,
          acceptedTerms,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
      };
      if (!res.ok) {
        setErrorMessage(data.error ?? "Could not create account.");
        return;
      }
      router.push(
        `/auth/verify-email?email=${encodeURIComponent(email.trim())}`,
      );
    } catch {
      setErrorMessage("Network error while creating your account.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage(null);
    setStatusMessage(null);
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setErrorMessage("Please enter the 6-digit verification code.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          code: otpCode.trim(),
          keepSignedIn,
          callbackUrl,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        redirectTo?: string;
      };
      if (!res.ok) {
        setErrorMessage(data.error ?? "Invalid verification code.");
        return;
      }
      router.push(data.redirectTo ?? "/dashboard");
    } catch {
      setErrorMessage("Unable to verify code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    if (!verifyToken.trim()) {
      setErrorMessage("Enter your verification token to activate your account.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", token: verifyToken.trim() }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setErrorMessage(data.error ?? "Invalid verification token.");
        return;
      }
      setStatusMessage(
        data.message ?? "Email verified. You may now sign in.",
      );
      setMode("sign-in");
    } catch {
      setErrorMessage("Unable to verify email right now.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (cooldownSec > 0 || !email.trim()) return;
    setErrorMessage(null);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resend", email: email.trim() }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setErrorMessage(data.error ?? "Could not resend verification.");
        return;
      }
      setStatusMessage(data.message ?? "Verification email requested.");
      setCooldownSec(60);
    } catch {
      setErrorMessage("Network error while resending verification.");
    }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    if (!email.trim() || !email.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setErrorMessage(data.error ?? "Unable to process reset request.");
        return;
      }
      setResetRequested(true);
      setStatusMessage(
        data.message ??
          "If an account exists for that email address, we've prepared a secure password reset link.",
      );
    } catch {
      setErrorMessage("Network error while requesting password reset.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    if (!resetToken.trim() || newPassword.length < 8) {
      setErrorMessage(
        "Enter your reset token and a new password (min 8 characters).",
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: resetToken.trim(),
          password: newPassword,
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setErrorMessage(data.error ?? "Could not reset password.");
        return;
      }
      setStatusMessage(data.message ?? "Password updated. You can now sign in.");
      setMode("sign-in");
    } catch {
      setErrorMessage("Network error while updating password.");
    } finally {
      setSubmitting(false);
    }
  };

  const passwordStrength = evaluatePasswordStrength(password);

  const heading =
    mode === "sign-up"
      ? "Create your NEXORA account"
      : mode === "verify-email"
        ? "Verify your email"
        : mode === "verify-otp"
          ? "Enter verification code"
          : mode === "forgot-password"
            ? "Reset your password"
            : "Welcome back";

  const subtitle =
    mode === "sign-up"
      ? "Start building, learning and creating with adaptive AI."
      : mode === "verify-email"
        ? "Your account is created in an unverified state. Verify your email before signing in."
        : mode === "verify-otp"
          ? `Enter the 6-digit code sent to ${email || "your email"}.`
          : mode === "forgot-password"
            ? "Enter your email address and we'll send you a secure password reset link."
            : "Sign in to continue to your NEXORA workspace.";

  return (
    <section
      data-testid="auth-panel"
      data-auth-mode={mode}
      className={`nx-auth-card-glass relative flex w-full flex-col rounded-[24px] p-5 sm:p-6 ${
        variant === "modal" ? "max-w-[500px]" : "max-w-[480px] lg:min-h-[680px]"
      }`}
    >
      {onClose ? (
        <button
          type="button"
          data-testid="auth-modal-close"
          onClick={onClose}
          disabled={submitting || Boolean(loadingProvider)}
          aria-label="Close authentication modal"
          className="absolute right-4 top-4 inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-nx-border-strong/70 bg-nx-surface/75 text-nx-text-secondary transition-colors hover:border-nx-accent/55 hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          <AnimatedIcon name="x" size={15} animated={false} />
        </button>
      ) : null}

      {/* 1. Authentication Header */}
      <div className="mb-3.5 flex shrink-0 flex-col items-center text-center">
        <Link
          href="/"
          onClick={() => onClose?.()}
          className="mb-2.5 inline-flex items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
        >
          <NexoraMark className="size-7" />
          <span className="font-heading text-sm font-semibold tracking-[0.14em] text-nx-text-primary">
            NEXORA
          </span>
        </Link>
        <h2
          id="nx-auth-panel-heading"
          className="font-heading text-[1.45rem] font-semibold tracking-[-0.02em] text-nx-text-primary sm:text-[1.58rem]"
        >
          {heading}
        </h2>
        <p className="mt-1 max-w-[340px] text-[12.5px] leading-[1.45] text-nx-text-secondary">
          {subtitle}
        </p>
      </div>

      {/* 2. Account Mode Selector */}
      {mode === "sign-in" || mode === "sign-up" ? (
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mb-4 grid shrink-0 grid-cols-2 rounded-full border border-nx-border-strong/75 bg-nx-bg-secondary/75 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "sign-in"}
            onClick={() => switchTopTab("sign-in")}
            className={`inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full text-[12.5px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
              mode === "sign-in"
                ? "bg-nx-accent text-nx-accent-contrast shadow-[0_0_20px_-6px_var(--nx-accent-glow)]"
                : "text-nx-text-secondary hover:text-nx-text-primary"
            }`}
          >
            <AnimatedIcon name="user-round" size={14} animated={false} />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "sign-up"}
            onClick={() => switchTopTab("sign-up")}
            className={`inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full text-[12.5px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
              mode === "sign-up"
                ? "bg-nx-accent text-nx-accent-contrast shadow-[0_0_20px_-6px_var(--nx-accent-glow)]"
                : "text-nx-text-secondary hover:text-nx-text-primary"
            }`}
          >
            <AnimatedIcon name="plus" size={14} animated={false} />
            <span>Create Account</span>
          </button>
        </div>
      ) : null}

      {/* Smooth Measured-Height Form Content Region */}
      <motion.div
        animate={{ height: measuredHeight }}
        transition={
          prefersReducedMotion || measuredHeight === "auto"
            ? { duration: 0 }
            : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
        }
        className="relative overflow-hidden"
      >
        <div ref={formContentRef} className="flex flex-col justify-start">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={`${mode}-${mode === "sign-in" ? signInMethod : "form"}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0, transition: { duration: 0 } }
                  : {
                      opacity: 0,
                      y: -6,
                      transition: { duration: 0.14, ease: [0.4, 0, 1, 1] },
                    }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.21, ease: [0.22, 1, 0.36, 1] }
              }
            >
            {/* Feedback Alerts */}
            {errorMessage ? (
              <div
                role="alert"
                className="mb-3 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-[12px] text-red-300"
              >
                {errorMessage}
              </div>
            ) : null}
            {statusMessage ? (
              <div
                role="status"
                className="mb-3 rounded-xl border border-nx-accent/45 bg-nx-accent/10 px-3.5 py-2 text-[12px] text-nx-text-primary"
              >
                {statusMessage}
              </div>
            ) : null}

      {/* SIGN IN FORM */}
      {mode === "sign-in" ? (
        <form onSubmit={handleSignInSubmit} className="space-y-3.5" noValidate>
          <AuthTextField
            id={emailId}
            label="Email address"
            type="email"
            autoComplete="email"
            value={email}
            onChange={updateField(setEmail)}
            placeholder="you@company.com"
            icon="mail"
            isValid={email.includes("@") && email.includes(".")}
          />

          {signInMethod === "password" ? (
            <AuthPasswordField
              id={passwordId}
              label="Password"
              autoComplete="current-password"
              value={password}
              onChange={updateField(setPassword)}
              showPassword={showPassword}
              onToggleShowPassword={() => setShowPassword((v) => !v)}
              placeholder="••••••••"
              rightSlot={
                <Link
                  href="/auth/forgot-password"
                  onClick={(e) => {
                    e.preventDefault();
                    setErrorMessage(null);
                    setStatusMessage(null);
                    setMode("forgot-password");
                  }}
                  className="text-[11.5px] font-medium text-nx-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
                >
                  Forgot password?
                </Link>
              }
            />
          ) : null}

          <div className="flex items-center justify-between gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-nx-text-secondary">
              <input
                type="checkbox"
                checked={keepSignedIn}
                onChange={(e) => setKeepSignedIn(e.target.checked)}
                className="size-4 rounded border-nx-border-strong accent-[var(--nx-accent)] transition-transform duration-150 active:scale-90"
              />
              <span>Keep me signed in</span>
            </label>

            {signInMethod === "otp" ? (
              <button
                type="button"
                onClick={() => {
                  setSignInMethod("password");
                  setErrorMessage(null);
                  setStatusMessage(null);
                }}
                className="cursor-pointer text-[11.5px] font-medium text-nx-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
              >
                Use Password instead
              </button>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-nx-accent px-5 text-[13.5px] font-semibold text-nx-accent-contrast shadow-[0_0_24px_-6px_var(--nx-accent-glow)] transition-[background-color,transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-nx-accent-hover active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent disabled:cursor-not-allowed disabled:opacity-65"
          >
            <span>
              {submitting
                ? "Please wait..."
                : signInMethod === "otp"
                  ? "Send verification code"
                  : "Sign In"}
            </span>
            {!submitting ? (
              <AnimatedIcon name="arrow-right" size={15} animated={false} />
            ) : null}
          </button>
        </form>
      ) : null}

      {/* CREATE ACCOUNT FORM */}
      {mode === "sign-up" ? (
        <form onSubmit={handleSignUpSubmit} className="space-y-2.5" noValidate>
          <AuthTextField
            id={nameId}
            label="Full Name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={updateField(setFullName)}
            placeholder="Alex Rivera"
          />

          <AuthTextField
            id={emailId}
            label="Email address"
            type="email"
            autoComplete="email"
            value={email}
            onChange={updateField(setEmail)}
            placeholder="you@company.com"
            isValid={email.includes("@") && email.includes(".")}
          />

          <AuthPasswordField
            id={passwordId}
            label="Password"
            autoComplete="new-password"
            value={password}
            onChange={updateField(setPassword)}
            showPassword={showPassword}
            onToggleShowPassword={() => setShowPassword((v) => !v)}
            placeholder="At least 8 characters"
            strength={passwordStrength}
          />

          <AuthPasswordField
            id={confirmId}
            label="Confirm Password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={updateField(setConfirmPassword)}
            showPassword={showPassword}
            onToggleShowPassword={() => setShowPassword((v) => !v)}
            placeholder="Re-enter password"
          />

          <label className="flex cursor-pointer items-start gap-2 text-[11.5px] leading-[1.4] text-nx-text-secondary">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 size-4 shrink-0 rounded border-nx-border-strong accent-[var(--nx-accent)] transition-transform duration-150 active:scale-90"
            />
            <span>
              I agree to the NEXORA Terms of Service and Privacy Policy.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-nx-accent px-5 text-[13.5px] font-semibold text-nx-accent-contrast shadow-[0_0_24px_-6px_var(--nx-accent-glow)] transition-[background-color,transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-nx-accent-hover active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent disabled:cursor-not-allowed disabled:opacity-65"
          >
            <span>{submitting ? "Creating..." : "Create Account"}</span>
            {!submitting ? (
              <AnimatedIcon name="arrow-right" size={15} animated={false} />
            ) : null}
          </button>
        </form>
      ) : null}

      {/* EMAIL OTP VERIFICATION FORM */}
      {mode === "verify-otp" ? (
        <form onSubmit={handleVerifyOtpSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor={otpId}
              className="block text-[12px] font-medium text-nx-text-secondary"
            >
              6-digit verification code
            </label>
            <input
              id={otpId}
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otpCode}
              onChange={(e) =>
                updateField(setOtpCode)(e.target.value.replace(/\D/g, ""))
              }
              placeholder="000000"
              className="h-11 w-full rounded-xl border border-nx-border-strong/80 bg-nx-bg-secondary/80 px-3.5 text-center font-mono text-lg tracking-[0.35em] text-nx-text-primary placeholder:text-nx-text-muted focus:border-nx-accent focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-nx-accent px-5 text-[13.5px] font-semibold text-nx-accent-contrast transition-colors hover:bg-nx-accent-hover disabled:opacity-65"
          >
            <span>{submitting ? "Verifying..." : "Verify & Sign In"}</span>
          </button>

          <div className="flex items-center justify-between text-[12px] text-nx-text-secondary">
            <button
              type="button"
              onClick={() => switchTopTab("sign-in")}
              className="cursor-pointer text-nx-accent hover:underline"
            >
              Change email
            </button>
            <span>
              {cooldownSec > 0
                ? `Resend in ${cooldownSec}s`
                : "Ready to resend"}
            </span>
          </div>
        </form>
      ) : null}

      {/* VERIFY EMAIL SCREEN */}
      {mode === "verify-email" ? (
        <form onSubmit={handleVerifyEmailSubmit} className="space-y-3.5" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor={tokenId}
              className="block text-[12px] font-medium text-nx-text-secondary"
            >
              Verification token
            </label>
            <input
              id={tokenId}
              type="text"
              value={verifyToken}
              onChange={(e) => setVerifyToken(e.target.value)}
              placeholder="Paste verification token from email"
              className="h-10 w-full rounded-xl border border-nx-border-strong/80 bg-nx-bg-secondary/80 px-3.5 text-[13px] text-nx-text-primary placeholder:text-nx-text-muted focus:border-nx-accent focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-nx-accent px-5 text-[13.5px] font-semibold text-nx-accent-contrast transition-colors hover:bg-nx-accent-hover disabled:opacity-65"
          >
            <span>{submitting ? "Verifying..." : "Verify Email"}</span>
          </button>

          <div className="flex items-center justify-between text-[12px] text-nx-text-secondary">
            <button
              type="button"
              disabled={cooldownSec > 0}
              onClick={handleResendVerification}
              className="cursor-pointer text-nx-accent hover:underline disabled:cursor-not-allowed disabled:opacity-55"
            >
              {cooldownSec > 0
                ? `Resend verification (${cooldownSec}s)`
                : "Resend verification email"}
            </button>
            <button
              type="button"
              onClick={() => switchTopTab("sign-in")}
              className="cursor-pointer hover:text-nx-text-primary"
            >
              Back to Sign In
            </button>
          </div>
        </form>
      ) : null}

      {/* FORGOT PASSWORD SCREEN */}
      {mode === "forgot-password" ? (
        <div className="space-y-4">
          <form onSubmit={handleForgotSubmit} className="space-y-3.5" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor={emailId}
                className="block text-[12px] font-medium text-nx-text-secondary"
              >
                Email address
              </label>
              <input
                id={emailId}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="h-10 w-full rounded-xl border border-nx-border-strong/80 bg-nx-bg-secondary/80 px-3.5 text-[13px] text-nx-text-primary placeholder:text-nx-text-muted focus:border-nx-accent focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-nx-accent px-5 text-[13.5px] font-semibold text-nx-accent-contrast transition-colors hover:bg-nx-accent-hover disabled:opacity-65"
            >
              <span>{submitting ? "Sending..." : "Send reset link"}</span>
            </button>
          </form>

          {resetRequested || initialToken ? (
            <form
              onSubmit={handleCompleteResetSubmit}
              className="space-y-3 border-t border-nx-border/75 pt-3.5"
              noValidate
            >
              <input
                type="text"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Reset token"
                aria-label="Reset token"
                className="h-10 w-full rounded-xl border border-nx-border-strong/80 bg-nx-bg-secondary/80 px-3.5 text-[13px] text-nx-text-primary placeholder:text-nx-text-muted focus:border-nx-accent focus:outline-none"
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 8 characters)"
                aria-label="New password"
                className="h-10 w-full rounded-xl border border-nx-border-strong/80 bg-nx-bg-secondary/80 px-3.5 text-[13px] text-nx-text-primary placeholder:text-nx-text-muted focus:border-nx-accent focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-full border border-nx-accent/60 bg-nx-accent/15 text-[12.5px] font-semibold text-nx-accent hover:bg-nx-accent/25"
              >
                Update Password
              </button>
            </form>
          ) : null}

          <div className="text-center">
            <button
              type="button"
              onClick={() => switchTopTab("sign-in")}
              className="cursor-pointer text-[12px] text-nx-accent hover:underline"
            >
              Back to Sign In
            </button>
          </div>
        </div>
      ) : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* 4. Alternative Authentication Section — BOTTOM */}
      {mode === "sign-in" || mode === "sign-up" ? (
        <div
          data-testid="auth-alternative-section"
          className="mt-4 space-y-2.5 pt-1"
        >
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-nx-border/75" />
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-nx-text-muted">
              OR CONTINUE WITH
            </span>
            <span className="h-px flex-1 bg-nx-border/75" />
          </div>

          <AuthSocialRow
            disabled={submitting}
            loadingProvider={loadingProvider}
            onSelectProvider={handleOAuthClick}
            showEmailOtp={mode === "sign-in"}
            isEmailOtpActive={signInMethod === "otp"}
            onToggleEmailOtp={() => {
              setSignInMethod((prev) =>
                prev === "password" ? "otp" : "password",
              );
              setErrorMessage(null);
              setStatusMessage(null);
            }}
          />
        </div>
      ) : null}

      {/* J. Security Footer */}
      <div
        data-testid="auth-security-footer"
        className={`flex shrink-0 items-center justify-center gap-2 text-[11px] text-nx-text-secondary/85 ${
          variant === "page" ? "mt-auto pt-4" : "mt-3.5"
        }`}
      >
        <AnimatedIcon
          name="shield-check"
          size={14}
          animated={false}
          className="shrink-0 text-nx-accent"
        />
        <span>Your account is protected with enterprise-grade security.</span>
      </div>
    </section>
  );
}
