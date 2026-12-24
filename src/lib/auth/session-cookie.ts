import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
} from "@/lib/auth/security";
import type { AuthUserPublic, SessionPayload } from "@/lib/auth/types";

export function attachSessionCookie(
  response: NextResponse,
  user: AuthUserPublic,
  keepSignedIn: boolean,
): void {
  const ttlSeconds = keepSignedIn ? 60 * 60 * 24 * 30 : 60 * 60 * 12;
  const token = signSessionToken(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    ttlSeconds,
  );

  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ttlSeconds,
  });
}

export async function getServerSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;
  return verifySessionToken(raw);
}
