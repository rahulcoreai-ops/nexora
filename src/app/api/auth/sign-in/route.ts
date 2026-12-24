import { NextResponse } from "next/server";
import { checkRateLimit, validateSameOrigin } from "@/lib/auth/security";
import { attachSessionCookie } from "@/lib/auth/session-cookie";
import { authenticateWithPassword } from "@/lib/auth/store";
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
    password?: string;
    keepSignedIn?: boolean;
    callbackUrl?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const keepSignedIn = Boolean(body.keepSignedIn);

  if (!email || !email.includes("@") || password.length < 8) {
    return NextResponse.json(
      { error: "Please enter a valid email address and password (min 8 characters)." },
      { status: 400 },
    );
  }

  const rl = checkRateLimit(`signin:${email.toLowerCase()}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many sign-in attempts. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 },
    );
  }

  const result = authenticateWithPassword(email, password);
  if (!result.ok) {
    const status =
      result.code === "DEMO_NOT_CONFIGURED"
        ? 503
        : result.code === "EMAIL_NOT_VERIFIED"
          ? 403
          : 401;
    return NextResponse.json(
      { error: result.error, code: result.code },
      { status },
    );
  }

  const redirectTo =
    sanitizeCallbackUrl(body.callbackUrl) ??
    resolveDashboardPathForRole(result.user.role);
  const response = NextResponse.json({
    ok: true,
    user: result.user,
    redirectTo,
  });
  attachSessionCookie(response, result.user, keepSignedIn);
  return response;
}
