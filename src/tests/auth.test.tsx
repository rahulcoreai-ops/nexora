import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthPanel } from "@/components/auth/auth-panel";
import { NexoraProviders } from "@/components/providers/nexora-providers";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth/security";
import {
  _getAuthStoreTestHelpers,
  authenticateWithPassword,
  createPendingAccount,
  createPasswordResetChallenge,
  seedDemoCustomerAccount,
} from "@/lib/auth/store";
import {
  resolveDashboardPathForRole,
  sanitizeCallbackUrl,
} from "@/lib/auth/types";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

describe("NEXORA Authentication & Security", () => {
  beforeEach(() => {
    _getAuthStoreTestHelpers().reset();
  });

  it("hashes and verifies passwords with scrypt and signs/verifies HMAC session tokens", () => {
    const hash = hashPassword("StrongPass#2026");
    expect(verifyPassword("StrongPass#2026", hash)).toBe(true);
    expect(verifyPassword("WrongPass", hash)).toBe(false);

    const token = signSessionToken(
      {
        sub: "user-1",
        email: "builder@nexora.example",
        name: "Builder",
        role: "student",
      },
      3600,
    );
    const verified = verifySessionToken(token);
    expect(verified?.email).toBe("builder@nexora.example");
    expect(verified?.role).toBe("student");
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
  });

  it("creates new accounts in an unverified state and blocks sign-in until verified", () => {
    const created = createPendingAccount({
      name: "Alex Rivera",
      email: "alex@nexora.example",
      password: "Password#123",
    });
    expect(created.ok).toBe(true);
    if (created.ok) {
      expect(created.user.emailVerified).toBe(false);
      expect(created.user.role).toBe("aspirant");
    }

    const loginAttempt = authenticateWithPassword(
      "alex@nexora.example",
      "Password#123",
    );
    expect(loginAttempt.ok).toBe(false);
    if (!loginAttempt.ok) {
      expect(loginAttempt.code).toBe("EMAIL_NOT_VERIFIED");
    }
  });

  it("resolves server-assigned RBAC dashboard paths and does not leak password reset existence", () => {
    expect(resolveDashboardPathForRole("admin")).toBe("/dashboard?view=admin");
    expect(resolveDashboardPathForRole("expert")).toBe("/dashboard?view=expert");
    expect(resolveDashboardPathForRole("aspirant")).toBe(
      "/dashboard?view=aspirant",
    );
    expect(resolveDashboardPathForRole("student")).toBe(
      "/dashboard?view=student",
    );

    const unknownReset = createPasswordResetChallenge("unknown@nexora.example");
    expect(unknownReset.issued).toBe(false);

    expect(sanitizeCallbackUrl("/dashboard")).toBe("/dashboard");
    expect(sanitizeCallbackUrl("https://evil.example")).toBeNull();
    expect(sanitizeCallbackUrl("//evil.example")).toBeNull();
    expect(sanitizeCallbackUrl("/auth/sign-in")).toBeNull();
  });

  it("renders AuthPanel with unified 4-method row and zero role selectors", () => {
    render(
      <NexoraProviders>
        <AuthPanel initialMode="sign-in" />
      </NexoraProviders>,
    );

    expect(screen.queryByTestId("auth-brand-showcase")).toBeNull();

    // Unified 4-method row in Sign In mode (Google, GitHub, Microsoft, Email OTP)
    const socialRow = screen.getByTestId("auth-social-row");
    expect(socialRow.querySelectorAll("button").length).toBe(4);
    expect(screen.getByTestId("oauth-btn-google")).toBeTruthy();
    expect(screen.getByTestId("oauth-btn-github")).toBeTruthy();
    expect(screen.getByTestId("oauth-btn-microsoft")).toBeTruthy();
    expect(screen.getByTestId("auth-method-otp-btn")).toBeTruthy();

    // Security footer has no border-t divider class beneath auth methods row
    const securityFooter = screen.getByTestId("auth-security-footer");
    expect(securityFooter.className).not.toContain("border-t");

    // Strictly zero role selector controls in UI
    expect(screen.queryByLabelText(/role/i)).toBeNull();
    expect(screen.queryByText(/select role/i)).toBeNull();

    // Type email + password in Sign In, verify visibility toggle & no strength meter in Sign In
    const emailInput = screen.getByLabelText(/email address/i) as HTMLInputElement;
    fireEvent.change(emailInput, { target: { value: "alex@nexora.ai" } });
    const signInPw = screen.getByLabelText(/^password$/i) as HTMLInputElement;
    expect(signInPw.type).toBe("password");
    fireEvent.change(signInPw, { target: { value: "Secret123!" } });
    expect(screen.queryByTestId("password-strength-meter")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /show password/i }));
    expect(signInPw.type).toBe("text");
    fireEvent.click(screen.getByRole("button", { name: /hide password/i }));
    expect(signInPw.type).toBe("password");

    // Switch Sign In -> Email OTP via unified row (preserves email)
    fireEvent.click(screen.getByTestId("auth-method-otp-btn"));
    expect(screen.getByRole("button", { name: /send verification code/i })).toBeTruthy();
    expect((screen.getByLabelText(/email address/i) as HTMLInputElement).value).toBe("alex@nexora.ai");

    // Restore Password mode (preserves email)
    fireEvent.click(screen.getByRole("button", { name: /^use password instead$/i }));
    expect((screen.getByLabelText(/email address/i) as HTMLInputElement).value).toBe("alex@nexora.ai");

    // Switch Sign In -> Create Account (3 OAuth buttons, strength meter shown)
    fireEvent.click(screen.getByRole("tab", { name: /create account/i }));
    expect(screen.getByText("Create your NEXORA account")).toBeTruthy();
    expect(screen.getByTestId("auth-social-row").querySelectorAll("button").length).toBe(3);
    expect(screen.getByLabelText(/full name/i)).toBeTruthy();
    const signUpPw = screen.getByLabelText(/^password$/i) as HTMLInputElement;
    fireEvent.change(signUpPw, { target: { value: "StrongPass99!" } });
    expect(screen.getByTestId("password-strength-meter")).toBeTruthy();
    expect(screen.getByLabelText(/confirm password/i)).toBeTruthy();

    // Switch back Create Account -> Sign In (email preserved, password cleared)
    fireEvent.click(screen.getByRole("tab", { name: /sign in/i }));
    expect((screen.getByLabelText(/email address/i) as HTMLInputElement).value).toBe("alex@nexora.ai");
    expect((screen.getByLabelText(/^password$/i) as HTMLInputElement).value).toBe("");

    // Forgot password view
    fireEvent.click(screen.getByRole("link", { name: /forgot password\?/i }));
    expect(screen.getByText("Reset your password")).toBeTruthy();
  });

  it("opens and closes AuthModal via NexoraProviders with dialog semantics, scroll lock, Escape, and outside click", async () => {
    const { useAuthModal } = await import("@/components/auth/auth-modal-provider");
    function ModalTriggers() {
      const { openAuthModal } = useAuthModal();
      return (
        <div>
          <button type="button" onClick={() => openAuthModal({ mode: "sign-in" })}>
            Open Sign In
          </button>
          <button type="button" onClick={() => openAuthModal({ mode: "sign-up" })}>
            Open Create Account
          </button>
        </div>
      );
    }

    render(
      <NexoraProviders>
        <ModalTriggers />
      </NexoraProviders>,
    );

    // Open in Sign In mode (single dialog instance, no legacy showcase)
    fireEvent.click(screen.getByRole("button", { name: "Open Sign In" }));
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.queryByTestId("auth-brand-showcase")).toBeNull();
    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(screen.getByText("Welcome back")).toBeTruthy();
    expect(document.body.style.overflow).toBe("hidden");

    // Escape closes and unlocks scroll
    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.body.style.overflow).toBe("");

    // Open in Create Account mode and close via backdrop click
    fireEvent.click(screen.getByRole("button", { name: "Open Create Account" }));
    expect(screen.getByText("Create your NEXORA account")).toBeTruthy();
    fireEvent.mouseDown(screen.getByTestId("auth-modal-backdrop"));
    expect(document.body.style.overflow).toBe("");
  });

  it("authenticates demo customer with env password, normalizes email, guards missing config, and never leaks hashes", () => {
    const prevPw = process.env.NEXORA_DEMO_USER_PASSWORD;
    const prevEnable = process.env.NEXORA_ENABLE_DEMO_SEED;
    const prevEnv = process.env.NODE_ENV;

    try {
      // 1. Missing env config fails safely with DEMO_NOT_CONFIGURED
      delete process.env.NEXORA_DEMO_USER_PASSWORD;
      const missingRes = authenticateWithPassword(
        "rahul.coreai@gmail.com",
        "SomePass#2026!",
      );
      expect(missingRes.ok).toBe(false);
      if (!missingRes.ok) {
        expect(missingRes.code).toBe("DEMO_NOT_CONFIGURED");
        expect(missingRes.error).toContain("NEXORA_DEMO_USER_PASSWORD");
      }

      // 2. Configured demo password authenticates with email normalization
      process.env.NEXORA_DEMO_USER_PASSWORD = "UnitDemoPass#2026!";
      const okRes = authenticateWithPassword(
        "  Rahul.CoreAI@Gmail.com  ",
        "UnitDemoPass#2026!",
      );
      expect(okRes.ok).toBe(true);
      if (okRes.ok) {
        expect(okRes.user.email).toBe("rahul.coreai@gmail.com");
        expect(okRes.user.role).toBe("student");
        expect(okRes.user.emailVerified).toBe(true);
        expect("passwordHash" in okRes.user).toBe(false);
      }

      // 3. Repeated seeding is idempotent
      const secondSeed = seedDemoCustomerAccount();
      expect(secondSeed.seeded).toBe(true);
      if (secondSeed.seeded) {
        expect(secondSeed.created).toBe(false);
      }

      // 4. Wrong password and unknown email are rejected
      const wrongRes = authenticateWithPassword(
        "rahul.coreai@gmail.com",
        "WrongPass#999!",
      );
      expect(wrongRes).toEqual({
        ok: false,
        code: "INVALID_CREDENTIALS",
        error: "Invalid email address or password.",
      });
      const unknownRes = authenticateWithPassword(
        "unknown-user@nexora.example",
        "UnitDemoPass#2026!",
      );
      expect(unknownRes).toEqual({
        ok: false,
        code: "INVALID_CREDENTIALS",
        error: "Invalid email address or password.",
      });

      // 5. Production seed guard blocks unseeded demo account when NODE_ENV === production
      _getAuthStoreTestHelpers().reset();
      vi.stubEnv("NODE_ENV", "production");
      delete process.env.NEXORA_ENABLE_DEMO_SEED;
      const prodRes = authenticateWithPassword(
        "rahul.coreai@gmail.com",
        "UnitDemoPass#2026!",
      );
      expect(prodRes.ok).toBe(false);
      if (!prodRes.ok) {
        expect(prodRes.code).toBe("DEMO_NOT_CONFIGURED");
      }
    } finally {
      vi.unstubAllEnvs();
      if (prevPw === undefined) delete process.env.NEXORA_DEMO_USER_PASSWORD;
      else process.env.NEXORA_DEMO_USER_PASSWORD = prevPw;
      if (prevEnable === undefined) delete process.env.NEXORA_ENABLE_DEMO_SEED;
      else process.env.NEXORA_ENABLE_DEMO_SEED = prevEnable;
      if (prevEnv !== undefined) vi.stubEnv("NODE_ENV", prevEnv);
    }
  });

  it("clears stale AuthPanel errors when editing credentials or switching modes", () => {
    render(
      <NexoraProviders>
        <AuthPanel initialMode="sign-in" />
      </NexoraProviders>,
    );

    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/^password$/i);

    fireEvent.change(emailInput, { target: { value: "not-an-email" } });
    fireEvent.click(screen.getByRole("button", { name: /^sign in$/i }));
    expect(screen.getByRole("alert").textContent).toContain("valid email");

    // Editing email clears the stale error immediately
    fireEvent.change(emailInput, { target: { value: "rahul.coreai@gmail.com" } });
    expect(screen.queryByRole("alert")).toBeNull();

    // Short password triggers error, then editing password clears it
    fireEvent.change(passwordInput, { target: { value: "short" } });
    fireEvent.click(screen.getByRole("button", { name: /^sign in$/i }));
    expect(screen.getByRole("alert").textContent).toContain("8 characters");

    fireEvent.change(passwordInput, { target: { value: "LongEnough#1" } });
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("validates session secret config, preserves demo hash across repeated seeds, and sets/clears HttpOnly cookies safely", async () => {
    const { isSessionSecretConfigured, SESSION_COOKIE_NAME } = await import(
      "@/lib/auth/security"
    );
    const { attachSessionCookie } = await import("@/lib/auth/session-cookie");
    const { NextResponse } = await import("next/server");
    const { POST: signOutPost } = await import("@/app/api/auth/sign-out/route");

    const prevSecret = process.env.AUTH_SESSION_SECRET;
    const prevPw = process.env.NEXORA_DEMO_USER_PASSWORD;

    try {
      // Missing or short AUTH_SESSION_SECRET is detected cleanly
      delete process.env.AUTH_SESSION_SECRET;
      expect(isSessionSecretConfigured()).toBe(false);
      process.env.AUTH_SESSION_SECRET = "too-short";
      expect(isSessionSecretConfigured()).toBe(false);

      // Ephemeral secret still signs/verifies consistently in the same process
      const ephToken = signSessionToken(
        {
          sub: "demo-customer-rahul",
          email: "rahul.coreai@gmail.com",
          name: "Rahul Karmakar",
          role: "student",
        },
        600,
      );
      expect(verifySessionToken(ephToken)?.sub).toBe("demo-customer-rahul");

      // Valid secret >= 16 chars
      process.env.AUTH_SESSION_SECRET = "test-only-session-secret-key-32ch";
      expect(isSessionSecretConfigured()).toBe(true);

      // Repeated seeding does not regenerate existing passwordHash
      process.env.NEXORA_DEMO_USER_PASSWORD = "TestOnlyDemoPass#99";
      const first = seedDemoCustomerAccount();
      expect(first.seeded).toBe(true);
      const firstHash = _getAuthStoreTestHelpers().getUser(
        "rahul.coreai@gmail.com",
      )?.passwordHash;
      expect(typeof firstHash).toBe("string");

      const second = seedDemoCustomerAccount();
      expect(second.seeded).toBe(true);
      if (second.seeded) {
        expect(second.created).toBe(false);
      }
      const secondHash = _getAuthStoreTestHelpers().getUser(
        "rahul.coreai@gmail.com",
      )?.passwordHash;
      expect(secondHash).toBe(firstHash);

      // HttpOnly + SameSite=lax + Secure in production
      vi.stubEnv("NODE_ENV", "production");
      const res = NextResponse.json({ ok: true });
      attachSessionCookie(
        res,
        {
          id: "demo-customer-rahul",
          email: "rahul.coreai@gmail.com",
          name: "Rahul Karmakar",
          role: "student",
          emailVerified: true,
        },
        false,
      );
      const cookie = res.cookies.get(SESSION_COOKIE_NAME);
      expect(cookie).toBeTruthy();
      expect(cookie?.httpOnly).toBe(true);
      expect(cookie?.sameSite).toBe("lax");
      expect(cookie?.secure).toBe(true);
      expect(cookie?.path).toBe("/");

      // Sign-out invalidates cookie (maxAge: 0)
      const signOutRes = await signOutPost(
        new Request("http://127.0.0.1:3000/api/auth/sign-out", {
          method: "POST",
        }),
      );
      expect(signOutRes.status).toBe(200);
      const clearedCookie = signOutRes.cookies.get(SESSION_COOKIE_NAME);
      expect(clearedCookie?.value).toBe("");
      expect(clearedCookie?.maxAge).toBe(0);
    } finally {
      vi.unstubAllEnvs();
      if (prevSecret === undefined) delete process.env.AUTH_SESSION_SECRET;
      else process.env.AUTH_SESSION_SECRET = prevSecret;
      if (prevPw === undefined) delete process.env.NEXORA_DEMO_USER_PASSWORD;
      else process.env.NEXORA_DEMO_USER_PASSWORD = prevPw;
    }
  });
});
