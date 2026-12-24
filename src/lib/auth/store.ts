import crypto from "node:crypto";
import {
  generateOpaqueToken,
  generateSixDigitOtp,
  hashPassword,
  hashSecretToken,
  verifyPassword,
} from "@/lib/auth/security";
import type { AuthRole, AuthUserPublic } from "@/lib/auth/types";

interface StoredUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: AuthRole;
  emailVerified: boolean;
  createdAt: number;
}

interface VerificationRecord {
  tokenHash: string;
  email: string;
  expiresAt: number;
}

interface OtpRecord {
  codeHash: string;
  email: string;
  expiresAt: number;
  attempts: number;
}

interface ResetRecord {
  tokenHash: string;
  email: string;
  expiresAt: number;
  used: boolean;
}

const globalForAuth = globalThis as typeof globalThis & {
  __nexoraAuthStore?: {
    usersByEmail: Map<string, StoredUser>;
    verificationsByTokenHash: Map<string, VerificationRecord>;
    otpsByEmail: Map<string, OtpRecord>;
    resetsByTokenHash: Map<string, ResetRecord>;
  };
};

function getAuthStore() {
  if (!globalForAuth.__nexoraAuthStore) {
    globalForAuth.__nexoraAuthStore = {
      usersByEmail: new Map<string, StoredUser>(),
      verificationsByTokenHash: new Map<string, VerificationRecord>(),
      otpsByEmail: new Map<string, OtpRecord>(),
      resetsByTokenHash: new Map<string, ResetRecord>(),
    };
  }
  return globalForAuth.__nexoraAuthStore;
}

const {
  usersByEmail,
  verificationsByTokenHash,
  otpsByEmail,
  resetsByTokenHash,
} = getAuthStore();

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 30 * 60 * 1000;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function toPublicUser(user: StoredUser): AuthUserPublic {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    emailVerified: user.emailVerified,
  };
}

/**
 * Resolves the authoritative server-side role for an email.
 * Never trusts client-supplied role values.
 */
function resolveServerAssignedRole(email: string): AuthRole {
  const adminAllowlist = (process.env.NEXORA_ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (adminAllowlist.includes(email)) {
    return "admin";
  }
  return "aspirant";
}

export function createPendingAccount(params: {
  name: string;
  email: string;
  password: string;
}): { ok: true; user: AuthUserPublic } | { ok: false; error: string } {
  const email = normalizeEmail(params.email);
  if (usersByEmail.has(email)) {
    return {
      ok: false,
      error: "An account with this email address already exists.",
    };
  }

  const user: StoredUser = {
    id: crypto.randomUUID(),
    email,
    name: params.name.trim(),
    passwordHash: hashPassword(params.password),
    role: resolveServerAssignedRole(email),
    emailVerified: false,
    createdAt: Date.now(),
  };
  usersByEmail.set(email, user);

  const rawToken = generateOpaqueToken(32);
  verificationsByTokenHash.set(hashSecretToken(rawToken), {
    tokenHash: hashSecretToken(rawToken),
    email,
    expiresAt: Date.now() + VERIFICATION_TTL_MS,
  });

  return { ok: true, user: toPublicUser(user) };
}

export function issueEmailVerificationToken(emailInput: string): boolean {
  const email = normalizeEmail(emailInput);
  const user = usersByEmail.get(email);
  if (!user || user.emailVerified) return false;

  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashSecretToken(rawToken);
  verificationsByTokenHash.set(tokenHash, {
    tokenHash,
    email,
    expiresAt: Date.now() + VERIFICATION_TTL_MS,
  });
  return true;
}

export function verifyEmailWithToken(
  rawToken: string,
): { ok: true; user: AuthUserPublic } | { ok: false; error: string } {
  const tokenHash = hashSecretToken(rawToken.trim());
  const record = verificationsByTokenHash.get(tokenHash);
  if (!record || record.expiresAt <= Date.now()) {
    return { ok: false, error: "Verification link is invalid or has expired." };
  }
  const user = usersByEmail.get(record.email);
  if (!user) {
    return { ok: false, error: "Account not found." };
  }

  user.emailVerified = true;
  verificationsByTokenHash.delete(tokenHash);
  return { ok: true, user: toPublicUser(user) };
}

export function isDemoSeedAllowed(): boolean {
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.NEXORA_ENABLE_DEMO_SEED === "true"
  );
}

export function seedDemoCustomerAccount(options?: {
  id?: string;
  email?: string;
  name?: string;
  password?: string;
  createdAtMs?: number;
}):
  | { seeded: true; created: boolean; user: AuthUserPublic }
  | { seeded: false; reason: string } {
  if (!isDemoSeedAllowed()) {
    return {
      seeded: false,
      reason: "Demo seeding is disabled in production.",
    };
  }

  const email = normalizeEmail(options?.email ?? "rahul.coreai@gmail.com");
  const existing = usersByEmail.get(email);
  if (existing) {
    return { seeded: true, created: false, user: toPublicUser(existing) };
  }

  const rawPassword = options?.password ?? process.env.NEXORA_DEMO_USER_PASSWORD;
  if (!rawPassword || rawPassword.length < 8) {
    return {
      seeded: false,
      reason:
        "NEXORA_DEMO_USER_PASSWORD is not configured (min 8 characters). Set it in .env.local.",
    };
  }

  const user: StoredUser = {
    id: options?.id ?? "demo-customer-rahul",
    email,
    name: options?.name ?? "Rahul Karmakar",
    passwordHash: hashPassword(rawPassword),
    role: "student",
    emailVerified: true,
    createdAt: options?.createdAtMs ?? Date.parse("2026-08-14T09:30:00.000Z"),
  };
  usersByEmail.set(email, user);
  return { seeded: true, created: true, user: toPublicUser(user) };
}

export function authenticateWithPassword(
  emailInput: string,
  password: string,
):
  | { ok: true; user: AuthUserPublic }
  | {
      ok: false;
      code:
        | "INVALID_CREDENTIALS"
        | "EMAIL_NOT_VERIFIED"
        | "DEMO_NOT_CONFIGURED";
      error: string;
    } {
  const email = normalizeEmail(emailInput);
  if (email === "rahul.coreai@gmail.com" && !usersByEmail.has(email)) {
    const seedResult = seedDemoCustomerAccount();
    if (!seedResult.seeded) {
      console.warn(
        "[auth] Demo customer initialization unavailable:",
        seedResult.reason,
      );
      return {
        ok: false,
        code: "DEMO_NOT_CONFIGURED",
        error:
          "Demo account is not configured in this environment. Set NEXORA_DEMO_USER_PASSWORD in .env.local and restart the server.",
      };
    }
  }
  const user = usersByEmail.get(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return {
      ok: false,
      code: "INVALID_CREDENTIALS",
      error: "Invalid email address or password.",
    };
  }
  if (!user.emailVerified) {
    return {
      ok: false,
      code: "EMAIL_NOT_VERIFIED",
      error: "Please verify your email address before signing in.",
    };
  }
  return { ok: true, user: toPublicUser(user) };
}

export function createOtpChallenge(emailInput: string): {
  issued: boolean;
} {
  const email = normalizeEmail(emailInput);
  if (email === "rahul.coreai@gmail.com" && !usersByEmail.has(email)) {
    seedDemoCustomerAccount();
  }
  const user = usersByEmail.get(email);
  if (!user || !user.emailVerified) {
    // Do not reveal whether the account exists or is unverified
    return { issued: false };
  }
  const otp = generateSixDigitOtp();
  otpsByEmail.set(email, {
    codeHash: hashSecretToken(`${email}:${otp}`),
    email,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
  });
  return { issued: true };
}

export function verifyOtpChallenge(
  emailInput: string,
  codeInput: string,
): { ok: true; user: AuthUserPublic } | { ok: false; error: string } {
  const email = normalizeEmail(emailInput);
  const record = otpsByEmail.get(email);
  if (!record || record.expiresAt <= Date.now()) {
    otpsByEmail.delete(email);
    return { ok: false, error: "Verification code is invalid or has expired." };
  }
  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    otpsByEmail.delete(email);
    return {
      ok: false,
      error: "Too many failed attempts. Please request a new code.",
    };
  }
  record.attempts += 1;

  const candidateHash = hashSecretToken(`${email}:${codeInput.trim()}`);
  const a = Buffer.from(candidateHash);
  const b = Buffer.from(record.codeHash);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, error: "Invalid verification code." };
  }

  const user = usersByEmail.get(email);
  if (!user || !user.emailVerified) {
    return { ok: false, error: "Account is not verified." };
  }

  otpsByEmail.delete(email);
  return { ok: true, user: toPublicUser(user) };
}

export function createPasswordResetChallenge(emailInput: string): {
  issued: boolean;
} {
  const email = normalizeEmail(emailInput);
  const user = usersByEmail.get(email);
  if (!user) {
    return { issued: false };
  }
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashSecretToken(rawToken);
  resetsByTokenHash.set(tokenHash, {
    tokenHash,
    email,
    expiresAt: Date.now() + RESET_TTL_MS,
    used: false,
  });
  return { issued: true };
}

export function completePasswordReset(
  rawToken: string,
  newPassword: string,
): { ok: true } | { ok: false; error: string } {
  const tokenHash = hashSecretToken(rawToken.trim());
  const record = resetsByTokenHash.get(tokenHash);
  if (!record || record.used || record.expiresAt <= Date.now()) {
    return { ok: false, error: "Password reset link is invalid or expired." };
  }
  const user = usersByEmail.get(record.email);
  if (!user) {
    return { ok: false, error: "Account not found." };
  }
  user.passwordHash = hashPassword(newPassword);
  record.used = true;
  resetsByTokenHash.delete(tokenHash);
  return { ok: true };
}

/**
 * Test-only helper for deterministic unit testing without exposing raw tokens in production routes.
 */
export function _getAuthStoreTestHelpers() {
  return {
    reset: () => {
      usersByEmail.clear();
      verificationsByTokenHash.clear();
      otpsByEmail.clear();
      resetsByTokenHash.clear();
    },
    seedVerifiedUser: (params: {
      email: string;
      name: string;
      password: string;
      role?: AuthRole;
    }) => {
      const email = normalizeEmail(params.email);
      usersByEmail.set(email, {
        id: crypto.randomUUID(),
        email,
        name: params.name,
        passwordHash: hashPassword(params.password),
        role: params.role ?? "student",
        emailVerified: true,
        createdAt: Date.now(),
      });
    },
    getUser: (email: string) => usersByEmail.get(normalizeEmail(email)),
  };
}
