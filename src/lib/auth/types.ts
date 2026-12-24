export type AuthRole = "admin" | "expert" | "aspirant" | "student";

export type OAuthProvider = "google" | "github" | "microsoft";

export type AuthMode =
  | "sign-in"
  | "sign-up"
  | "verify-email"
  | "verify-otp"
  | "forgot-password";

export interface AuthUserPublic {
  id: string;
  email: string;
  name: string;
  role: AuthRole;
  emailVerified: boolean;
}

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: AuthRole;
  iat: number;
  exp: number;
}

export interface OAuthProviderStatus {
  provider: OAuthProvider;
  label: string;
  configured: boolean;
  missingEnvVars: string[];
}

export function resolveDashboardPathForRole(role: AuthRole): string {
  switch (role) {
    case "admin":
      return "/dashboard?view=admin";
    case "expert":
      return "/dashboard?view=expert";
    case "student":
      return "/dashboard?view=student";
    case "aspirant":
    default:
      return "/dashboard?view=aspirant";
  }
}

export function sanitizeCallbackUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/")) return null;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\") || trimmed.includes("://")) {
    return null;
  }
  // Prevent redirect loops back into auth pages
  if (trimmed.startsWith("/auth/")) return null;
  return trimmed;
}

export function getOAuthProviderStatus(
  provider: OAuthProvider,
): OAuthProviderStatus {
  const envMap: Record<
    OAuthProvider,
    { label: string; idKey: string; secretKey: string }
  > = {
    google: {
      label: "Google",
      idKey: "GOOGLE_CLIENT_ID",
      secretKey: "GOOGLE_CLIENT_SECRET",
    },
    github: {
      label: "GitHub",
      idKey: "GITHUB_CLIENT_ID",
      secretKey: "GITHUB_CLIENT_SECRET",
    },
    microsoft: {
      label: "Microsoft",
      idKey: "MICROSOFT_CLIENT_ID",
      secretKey: "MICROSOFT_CLIENT_SECRET",
    },
  };

  const entry = envMap[provider];
  const missingEnvVars: string[] = [];
  if (!process.env[entry.idKey]) missingEnvVars.push(entry.idKey);
  if (!process.env[entry.secretKey]) missingEnvVars.push(entry.secretKey);

  return {
    provider,
    label: entry.label,
    configured: missingEnvVars.length === 0,
    missingEnvVars,
  };
}

export function isEmailTransportConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST ||
      process.env.RESEND_API_KEY ||
      process.env.POSTMARK_SERVER_TOKEN,
  );
}
