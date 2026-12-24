"use client";

import { AnimatedIcon } from "@/components/ui/animated-icon";
import type { OAuthProvider } from "@/lib/auth/types";

interface AuthSocialRowProps {
  disabled?: boolean;
  loadingProvider: OAuthProvider | null;
  onSelectProvider: (provider: OAuthProvider) => void;
  showEmailOtp?: boolean;
  isEmailOtpActive?: boolean;
  onToggleEmailOtp?: () => void;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4 shrink-0">
      <path
        fill="#4285F4"
        d="M18.6 10.2c0-.6-.1-1.3-.2-1.9H10v3.6h4.8c-.2 1.1-.9 2.1-1.9 2.7v2.3h3c1.8-1.6 2.7-4 2.7-6.7z"
      />
      <path
        fill="#34A853"
        d="M10 19c2.4 0 4.5-.8 6-2.2l-3-2.3c-.8.5-1.8.9-3 .9-2.3 0-4.3-1.6-5-3.7H2v2.4C3.5 17 6.5 19 10 19z"
      />
      <path
        fill="#FBBC05"
        d="M5 11.7c-.2-.5-.3-1.1-.3-1.7s.1-1.2.3-1.7V5.9H2C1.4 7.1 1 8.5 1 10s.4 2.9 1 4.1l3-2.4z"
      />
      <path
        fill="#EA4335"
        d="M10 4.6c1.3 0 2.5.5 3.4 1.3l2.6-2.6C14.5 1.8 12.4 1 10 1 6.5 1 3.5 3 2 5.9l3 2.4c.7-2.1 2.7-3.7 5-3.7z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10 1.5a8.5 8.5 0 0 0-2.69 16.56c.43.08.58-.18.58-.41v-1.45c-2.37.51-2.87-1.14-2.87-1.14-.39-.98-.94-1.24-.94-1.24-.77-.53.06-.52.06-.52.85.06 1.3.88 1.3.88.76 1.3 1.98.92 2.47.7.08-.55.3-.92.54-1.14-1.89-.21-3.88-.95-3.88-4.21 0-.93.33-1.69.88-2.29-.09-.22-.38-1.08.08-2.26 0 0 .72-.23 2.34.87a8.15 8.15 0 0 1 4.26 0c1.62-1.1 2.34-.87 2.34-.87.46 1.18.17 2.04.08 2.26.55.6.88 1.36.88 2.29 0 3.27-1.99 4-3.89 4.21.3.26.58.78.58 1.57v2.33c0 .23.15.49.59.41A8.5 8.5 0 0 0 10 1.5z"
      />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="size-3.5 shrink-0">
      <rect x="2" y="2" width="7.4" height="7.4" fill="#F25022" />
      <rect x="10.6" y="2" width="7.4" height="7.4" fill="#7FBA00" />
      <rect x="2" y="10.6" width="7.4" height="7.4" fill="#00A4EF" />
      <rect x="10.6" y="10.6" width="7.4" height="7.4" fill="#FFB900" />
    </svg>
  );
}

const PROVIDERS: readonly {
  id: OAuthProvider;
  label: string;
}[] = [
  { id: "google", label: "Google" },
  { id: "github", label: "GitHub" },
  { id: "microsoft", label: "Microsoft" },
] as const;

export function AuthSocialRow({
  disabled = false,
  loadingProvider,
  onSelectProvider,
  showEmailOtp = false,
  isEmailOtpActive = false,
  onToggleEmailOtp,
}: AuthSocialRowProps) {
  return (
    <div
      data-testid="auth-social-row"
      className={`grid gap-2 ${
        showEmailOtp ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"
      }`}
    >
      {PROVIDERS.map((provider) => {
        const isLoading = loadingProvider === provider.id;
        return (
          <button
            key={provider.id}
            type="button"
            disabled={disabled || Boolean(loadingProvider)}
            onClick={() => onSelectProvider(provider.id)}
            aria-label={`Continue with ${provider.label}`}
            data-testid={`oauth-btn-${provider.id}`}
            className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-nx-border-strong/75 bg-nx-surface/75 px-2.5 text-[11.5px] font-medium text-nx-text-primary transition-[border-color,background-color,transform] duration-150 hover:border-nx-accent/55 hover:bg-nx-surface-elevated/85 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            {provider.id === "google" ? (
              <GoogleIcon />
            ) : provider.id === "github" ? (
              <GitHubIcon />
            ) : (
              <MicrosoftIcon />
            )}
            <span className="truncate">{isLoading ? "..." : provider.label}</span>
          </button>
        );
      })}

      {showEmailOtp ? (
        <button
          type="button"
          disabled={disabled || Boolean(loadingProvider)}
          onClick={onToggleEmailOtp}
          aria-pressed={isEmailOtpActive}
          aria-label={
            isEmailOtpActive
              ? "Use Password instead of Email OTP"
              : "Sign in with Email OTP"
          }
          data-testid="auth-method-otp-btn"
          className={`inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border px-2.5 text-[11.5px] font-medium transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent disabled:cursor-not-allowed disabled:opacity-60 ${
            isEmailOtpActive
              ? "border-nx-accent/80 bg-nx-accent/15 text-nx-text-primary shadow-[0_0_14px_-6px_var(--nx-accent-glow)]"
              : "border-nx-border-strong/75 bg-nx-surface/75 text-nx-text-primary hover:border-nx-accent/55 hover:bg-nx-surface-elevated/85"
          }`}
        >
          <AnimatedIcon
            name="mail"
            size={13.5}
            animated={false}
            className={isEmailOtpActive ? "text-nx-accent" : "text-nx-text-secondary"}
          />
          <span className="truncate">Email OTP</span>
        </button>
      ) : null}
    </div>
  );
}
