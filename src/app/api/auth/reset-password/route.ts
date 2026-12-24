import { NextResponse } from "next/server";
import { validateSameOrigin } from "@/lib/auth/security";
import { completePasswordReset } from "@/lib/auth/store";

export async function POST(request: Request) {
  if (!validateSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body: { token?: string; password?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!token || password.length < 8) {
    return NextResponse.json(
      { error: "A valid reset token and password (min 8 characters) are required." },
      { status: 400 },
    );
  }

  const result = completePasswordReset(token, password);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    message: "Your password has been updated. You can now sign in.",
  });
}
