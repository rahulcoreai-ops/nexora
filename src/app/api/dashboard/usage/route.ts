import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session-cookie";
import { getUserUsageSnapshot } from "@/lib/dashboard/store";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const usage = getUserUsageSnapshot(session.sub);
  return NextResponse.json({ usage });
}
