import { notFound, redirect } from "next/navigation";
import { DashboardWorkspaceApp } from "@/components/dashboard/dashboard-workspace-app";
import { getServerSession } from "@/lib/auth/session-cookie";
import { getUserConversation } from "@/lib/dashboard/store";

export const dynamic = "force-dynamic";

interface ChatDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ChatDetailPage({ params }: ChatDetailPageProps) {
  const session = await getServerSession();
  if (!session) {
    redirect("/auth/sign-in?callbackUrl=/dashboard");
  }

  const { id } = await params;
  const conversation = getUserConversation(session.sub, id);
  if (!conversation) {
    notFound();
  }

  return (
    <DashboardWorkspaceApp
      userName={session.name}
      userEmail={session.email}
      initialConversation={conversation}
    />
  );
}
