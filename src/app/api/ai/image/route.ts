import { NextResponse } from "next/server";
import { AIGatewayError, sanitizeErrorMessage } from "@/lib/ai/errors/ai-error";
import { openAICompatibleAdapter } from "@/lib/ai/provider-registry";
import { checkAIRateLimit } from "@/lib/ai/security/ai-security";
import { getServerSession } from "@/lib/auth/session-cookie";

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", error: "Authentication required." },
      { status: 401 },
    );
  }

  const rate = checkAIRateLimit(`ai-image:${session.sub}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { code: "RATE_LIMITED", error: "Image generation rate limit exceeded." },
      { status: 429 },
    );
  }

  let body: {
    prompt?: string;
    size?: "512x512" | "1024x1024" | "1280x720";
    style?: string;
    count?: number;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { code: "INVALID_REQUEST", error: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const prompt = body.prompt?.trim();
  if (!prompt || prompt.length > 1000) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        error: "Prompt must be between 1 and 1000 characters.",
      },
      { status: 400 },
    );
  }

  if (!openAICompatibleAdapter.isConfigured() || !openAICompatibleAdapter.generateImages) {
    return NextResponse.json(
      {
        code: "PROVIDER_NOT_CONFIGURED",
        error:
          "Live Image Generation is not configured. Set OPENAI_API_KEY in .env.local or use Demo Preview.",
      },
      { status: 503 },
    );
  }

  try {
    const controller = new AbortController();
    const images = await openAICompatibleAdapter.generateImages({
      request: {
        prompt,
        size: body.size,
        style: body.style,
        count: body.count,
      },
      signal: controller.signal,
    });
    return NextResponse.json({ images });
  } catch (err) {
    const status = err instanceof AIGatewayError ? err.status : 502;
    const message =
      err instanceof Error
        ? sanitizeErrorMessage(err.message)
        : "Image generation failed.";
    return NextResponse.json({ code: "PROVIDER_ERROR", error: message }, { status });
  }
}
