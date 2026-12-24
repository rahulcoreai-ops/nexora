import { NextResponse } from "next/server";
import { checkRateLimit, validateSameOrigin } from "@/lib/auth/security";
import { createOtpChallenge } from "@/lib/auth/store";
import { isEmailTransportConfigured } from "@/lib/auth/types";

export async function POST(request: Request) {
  if (!validateSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body: { email?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!email || !email.includes("@")) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  const rl = checkRateLimit(`otp-send:${email.toLowerCase()}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many OTP requests. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 },
    );
  }

  if (!isEmailTransportConfigured()) {
    return NextResponse.json(
      {
        error:
          "Email OTP delivery is not configured yet (missing SMTP_HOST or RESEND_API_KEY).",
        code: "EMAIL_TRANSPORT_NOT_CONFIGURED",
      },
      { status: 503 },
    );
  }

  createOtpChallenge(email);
  return NextResponse.json({
    ok: true,
    message:
      "If a verified account exists for this email, a 6-digit verification code has been sent.",
  });
}
