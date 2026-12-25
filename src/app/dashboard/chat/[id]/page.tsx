import { redirect } from "next/navigation";
import { DashboardWorkspaceApp } from "@/components/dashboard/dashboard-workspace-app";
import { getServerSession } from "@/lib/auth/session-cookie";

export const dynamic = "force-dynamic";

interface ChatDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ChatDetailPage({ params }: ChatDetailPageProps) {
  const { id } = await params;
  const session = await getServerSession();
  if (!session) {
    redirect(`/auth/sign-in?callbackUrl=${encodeURIComponent(`/dashboard/chat/${id}`)}`);
  }

  return (
    <DashboardWorkspaceApp
      userName={session.name}
      userEmail={session.email}
      initialConversationId={id}
    />
  );
}
