import { NextResponse } from "next/server";
import { checkRateLimit, validateSameOrigin } from "@/lib/auth/security";
import { createPasswordResetChallenge } from "@/lib/auth/store";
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

  const rl = checkRateLimit(`forgot:${email.toLowerCase()}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rl.retryAfterSec}s.` },
      { status: 429 },
    );
  }

  createPasswordResetChallenge(email);
  return NextResponse.json({
    ok: true,
    emailDeliveryConfigured: isEmailTransportConfigured(),
    message:
      "If an account exists for that email address, we've prepared a secure password reset link.",
  });
}
