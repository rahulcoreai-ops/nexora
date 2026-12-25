import { NextResponse } from "next/server";
import { resolveServerApproval } from "@/lib/ai/approvals/approval-store";
import { AIGatewayError, sanitizeErrorMessage } from "@/lib/ai/errors/ai-error";
import { getServerSession } from "@/lib/auth/session-cookie";

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", error: "Authentication required." },
      { status: 401 },
    );
  }

  let body: { approvalId?: string; decision?: "approve" | "cancel" };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { code: "INVALID_REQUEST", error: "Invalid JSON body." },
      { status: 400 },
    );
  }

  if (
    !body.approvalId ||
    (body.decision !== "approve" && body.decision !== "cancel")
  ) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        error: "approvalId and decision ('approve' | 'cancel') are required.",
      },
      { status: 400 },
    );
  }

  try {
    const approval = resolveServerApproval({
      approvalId: body.approvalId,
      userId: session.sub,
      decision: body.decision,
    });
    return NextResponse.json({ approval });
  } catch (err) {
    const status = err instanceof AIGatewayError ? err.status : 400;
    const message =
      err instanceof Error ? sanitizeErrorMessage(err.message) : "Approval failed.";
    return NextResponse.json({ error: message }, { status });
  }
}
