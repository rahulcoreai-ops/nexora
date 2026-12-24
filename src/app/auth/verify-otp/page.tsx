import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Verify OTP — NEXORA",
  description: "Enter your 6-digit verification code to sign in to NEXORA.",
};

interface VerifyOtpPageProps {
  searchParams: Promise<{ email?: string }>;
}

export default async function VerifyOtpPage({
  searchParams,
}: VerifyOtpPageProps) {
  const params = await searchParams;
  const target = new URLSearchParams({ auth: "verify-otp" });
  if (params.email) target.set("email", params.email);
  redirect(`/?${target.toString()}`);
}
