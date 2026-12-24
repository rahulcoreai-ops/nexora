import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Verify Email — NEXORA",
  description: "Verify your email address to activate your NEXORA account.",
};

interface VerifyEmailPageProps {
  searchParams: Promise<{ email?: string; token?: string }>;
}

export default async function VerifyEmailPage({
  searchParams,
}: VerifyEmailPageProps) {
  const params = await searchParams;
  const target = new URLSearchParams({ auth: "verify-email" });
  if (params.email) target.set("email", params.email);
  if (params.token) target.set("token", params.token);
  redirect(`/?${target.toString()}`);
}
