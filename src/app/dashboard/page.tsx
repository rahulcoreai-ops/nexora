import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashboardWorkspaceApp } from "@/components/dashboard/dashboard-workspace-app";
import { getServerSession } from "@/lib/auth/session-cookie";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard — NEXORA",
  description: "NEXORA Chat-First Adaptive AI Workspace.",
};

export default async function DashboardPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/auth/sign-in?callbackUrl=/dashboard");
  }

  return (
    <DashboardWorkspaceApp
      userName={session.name}
      userEmail={session.email}
    />
  );
}
