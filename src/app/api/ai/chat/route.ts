import { NextResponse } from "next/server";
import { executeAIChatGateway } from "@/lib/ai/ai-gateway";
import { AIGatewayError, sanitizeErrorMessage } from "@/lib/ai/errors/ai-error";
import { getServerSession } from "@/lib/auth/session-cookie";

const REQUEST_TIMEOUT_MS = 45_000;

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", error: "Authentication required." },
      { status: 401 },
    );
  }

  let body: {
    prompt?: string;
    modelId?: string;
    toolId?: string | null;
    history?: Array<{ role: "user" | "assistant"; content: string }>;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { code: "INVALID_REQUEST", error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  req.signal.addEventListener("abort", () => controller.abort(), { once: true });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(streamController) {
      try {
        for await (const event of executeAIChatGateway({
          userId: session.sub,
          prompt: body.prompt ?? "",
          modelId: body.modelId,
          toolId: body.toolId,
          history: Array.isArray(body.history) ? body.history : [],
          signal: controller.signal,
        })) {
          streamController.enqueue(
            encoder.encode(`data: ${JSON.stringify(event)}\n\n`),
          );
        }
      } catch (err) {
        const code =
          err instanceof AIGatewayError ? err.code : "PROVIDER_ERROR";
        const message =
          err instanceof Error
            ? sanitizeErrorMessage(err.message)
            : "AI request failed.";
        streamController.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "error", code, message })}\n\n`,
          ),
        );
      } finally {
        clearTimeout(timeout);
        streamController.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
