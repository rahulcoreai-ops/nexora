import { NextResponse } from "next/server";
import { checkRateLimit, validateSameOrigin } from "@/lib/auth/security";
import {
  issueEmailVerificationToken,
  verifyEmailWithToken,
} from "@/lib/auth/store";
import { isEmailTransportConfigured } from "@/lib/auth/types";

export async function POST(request: Request) {
  if (!validateSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body: { action?: "verify" | "resend"; token?: string; email?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (body.action === "resend") {
    const email = typeof body.email === "string" ? body.email.trim() : "";
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 },
      );
    }

    const rl = checkRateLimit(`resend-verify:${email.toLowerCase()}`, 3, 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Please wait ${rl.retryAfterSec}s before resending.` },
        { status: 429 },
      );
    }

    issueEmailVerificationToken(email);
    return NextResponse.json({
      ok: true,
      emailDeliveryConfigured: isEmailTransportConfigured(),
      message: isEmailTransportConfigured()
        ? "If an unverified account exists for that email, a fresh verification link has been sent."
        : "Verification token rotated. Configure SMTP_HOST or RESEND_API_KEY to dispatch live verification emails.",
    });
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
  if (!token) {
    return NextResponse.json(
      { error: "Verification token is required." },
      { status: 400 },
    );
  }

  const verified = verifyEmailWithToken(token);
  if (!verified.ok) {
    return NextResponse.json({ error: verified.error }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    user: verified.user,
    message: "Email verified. You can now sign in to your NEXORA workspace.",
  });
}
