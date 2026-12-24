import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session-cookie";
import {
  listUserNotifications,
  markUserNotificationRead,
} from "@/lib/dashboard/store";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    notifications: listUserNotifications(session.sub),
  });
}

export async function PATCH(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: { id?: string } = {};
  try {
    body = (await req.json()) as { id?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!body.id) {
    return NextResponse.json({ error: "Missing notification id" }, { status: 400 });
  }
  const notifications = markUserNotificationRead(session.sub, body.id);
  return NextResponse.json({ notifications });
}
