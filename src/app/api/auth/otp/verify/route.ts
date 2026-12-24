import { NextResponse } from "next/server";
import { checkRateLimit, validateSameOrigin } from "@/lib/auth/security";
import { attachSessionCookie } from "@/lib/auth/session-cookie";
import { verifyOtpChallenge } from "@/lib/auth/store";
import {
  resolveDashboardPathForRole,
  sanitizeCallbackUrl,
} from "@/lib/auth/types";

export async function POST(request: Request) {
  if (!validateSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body: {
    email?: string;
    code?: string;
    keepSignedIn?: boolean;
    callbackUrl?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const code = typeof body.code === "string" ? body.code.trim() : "";
  const keepSignedIn = Boolean(body.keepSignedIn);

  if (!email || !email.includes("@") || !/^\d{6}$/.test(code)) {
    return NextResponse.json(
      { error: "Enter a valid email and 6-digit verification code." },
      { status: 400 },
    );
  }

  const rl = checkRateLimit(`otp-verify:${email.toLowerCase()}`, 8, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many verification attempts. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 },
    );
  }

  const verified = verifyOtpChallenge(email, code);
  if (!verified.ok) {
    return NextResponse.json({ error: verified.error }, { status: 401 });
  }

  const redirectTo =
    sanitizeCallbackUrl(body.callbackUrl) ??
    resolveDashboardPathForRole(verified.user.role);
  const response = NextResponse.json({
    ok: true,
    user: verified.user,
    redirectTo,
  });
  attachSessionCookie(response, verified.user, keepSignedIn);
  return response;
}
