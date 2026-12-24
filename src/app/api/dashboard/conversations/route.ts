import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session-cookie";
import {
  createUserConversation,
  listUserConversations,
} from "@/lib/dashboard/store";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const conversations = listUserConversations(session.sub);
  return NextResponse.json({ conversations });
}

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { title?: string; prompt?: string; modelId?: string } = {};
  try {
    body = (await req.json()) as {
      title?: string;
      prompt?: string;
      modelId?: string;
    };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const derivedTitle =
    body.title?.trim() ||
    body.prompt?.trim().split(/\s+/).slice(0, 6).join(" ") ||
    "New Conversation";

  const conversation = createUserConversation(
    session.sub,
    derivedTitle,
    body.prompt
      ? { content: body.prompt, modelId: body.modelId }
      : undefined,
  );

  return NextResponse.json({ conversation }, { status: 201 });
}
