import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Reset Password — NEXORA",
  description: "Reset your NEXORA account password.",
};

interface ForgotPasswordPageProps {
  searchParams: Promise<{ email?: string; token?: string }>;
}

export default async function ForgotPasswordPage({
  searchParams,
}: ForgotPasswordPageProps) {
  const params = await searchParams;
  const target = new URLSearchParams({ auth: "forgot-password" });
  if (params.email) target.set("email", params.email);
  if (params.token) target.set("token", params.token);
  redirect(`/?${target.toString()}`);
}
