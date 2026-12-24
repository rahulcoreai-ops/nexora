import type { ReactNode } from "react";
import { getServerSession } from "@/lib/auth/session-cookie";
import { DemoUserProvider } from "@/lib/demo/demo-user-context";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getServerSession();
  return (
    <DemoUserProvider initialUserId={session?.sub ?? null}>
      {children}
    </DemoUserProvider>
  );
}
