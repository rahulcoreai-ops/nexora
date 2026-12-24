import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session-cookie";
import {
  resolveDashboardPathForRole,
  sanitizeCallbackUrl,
} from "@/lib/auth/types";

export const metadata: Metadata = {
  title: "Create Account — NEXORA",
  description: "Create your NEXORA Adaptive AI Workspace account.",
};

interface SignUpPageProps {
  searchParams: Promise<{ callbackUrl?: string }>;
}

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const params = await searchParams;
  const callbackUrl = sanitizeCallbackUrl(params.callbackUrl);
  const session = await getServerSession();
  if (session) {
    redirect(callbackUrl ?? resolveDashboardPathForRole(session.role));
  }

  const target = new URLSearchParams({ auth: "sign-up" });
  if (callbackUrl) {
    target.set("callbackUrl", callbackUrl);
  }
  redirect(`/?${target.toString()}`);
}
