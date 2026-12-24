import { NextResponse } from "next/server";
import { checkRateLimit, validateSameOrigin } from "@/lib/auth/security";
import { createPendingAccount } from "@/lib/auth/store";
import { isEmailTransportConfigured } from "@/lib/auth/types";

export async function POST(request: Request) {
  if (!validateSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body: {
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    acceptedTerms?: boolean;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const confirmPassword =
    typeof body.confirmPassword === "string" ? body.confirmPassword : "";
  const acceptedTerms = Boolean(body.acceptedTerms);

  if (name.length < 2) {
    return NextResponse.json(
      { error: "Please enter your full name." },
      { status: 400 },
    );
  }
  if (!email || !email.includes("@")) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 400 },
    );
  }
  if (password !== confirmPassword) {
    return NextResponse.json(
      { error: "Passwords do not match." },
      { status: 400 },
    );
  }
  if (!acceptedTerms) {
    return NextResponse.json(
      { error: "Please accept the Terms and Privacy Policy to continue." },
      { status: 400 },
    );
  }

  const rl = checkRateLimit(`signup:${email.toLowerCase()}`, 6, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rl.retryAfterSec}s.` },
      { status: 429 },
    );
  }

  const created = createPendingAccount({ name, email, password });
  if (!created.ok) {
    return NextResponse.json({ error: created.error }, { status: 409 });
  }

  const emailDeliveryConfigured = isEmailTransportConfigured();
  return NextResponse.json(
    {
      ok: true,
      requiresVerification: true,
      emailDeliveryConfigured,
      email: created.user.email,
      message: emailDeliveryConfigured
        ? "Account created in an unverified state. Check your inbox to verify your email."
        : "Account created in an unverified state. Email delivery requires SMTP_HOST or RESEND_API_KEY configuration before live verification emails can be sent.",
    },
    { status: 201 },
  );
}
