import type {
  AIImageGenerationOutput,
  AIImageGenerationRequest,
  AIProviderAdapter,
  AIProviderId,
  AIProviderStatus,
  AIStreamEvent,
} from "@/lib/ai/ai-provider";
import { AIGatewayError } from "@/lib/ai/errors/ai-error";

function getOpenAIBaseUrl(): string {
  return (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(
    /\/+$/,
    "",
  );
}

export const openAICompatibleAdapter: AIProviderAdapter = {
  id: "openai-compatible",
  isConfigured() {
    return Boolean(process.env.OPENAI_API_KEY?.trim());
  },
  async *streamChat({ model, messages, tools, signal, maxTokens }) {
    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) {
      throw new AIGatewayError(
        "PROVIDER_NOT_CONFIGURED",
        "OPENAI_API_KEY is not configured on the server.",
      );
    }

    const body: Record<string, unknown> = {
      model,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      max_tokens: maxTokens,
      stream: true,
    };
    if (tools && tools.length > 0) {
      body.tools = tools.map((t) => ({
        type: "function",
        function: {
          name: t.id,
          description: t.description,
          parameters: t.parameters,
        },
      }));
    }

    const res = await fetch(`${getOpenAIBaseUrl()}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal,
    });

    if (!res.ok || !res.body) {
      throw new AIGatewayError(
        "PROVIDER_ERROR",
        `OpenAI-compatible provider returned HTTP ${res.status}.`,
      );
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (payload === "[DONE]") {
          yield { type: "done", finishReason: "stop" } satisfies AIStreamEvent;
          return;
        }
        try {
          const parsed = JSON.parse(payload) as {
            choices?: Array<{
              delta?: { content?: string };
              finish_reason?: string | null;
            }>;
          };
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) {
            yield { type: "text", delta } satisfies AIStreamEvent;
          }
        } catch {
          // Ignore malformed partial SSE frames
        }
      }
    }

    yield { type: "done", finishReason: "stop" } satisfies AIStreamEvent;
  },
  async generateImages({
    request,
    signal,
  }: {
    request: AIImageGenerationRequest;
    signal: AbortSignal;
  }): Promise<AIImageGenerationOutput[]> {
    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) {
      throw new AIGatewayError(
        "PROVIDER_NOT_CONFIGURED",
        "OPENAI_API_KEY is not configured for image generation.",
      );
    }
    const size =
      request.size === "512x512" || request.size === "1024x1024"
        ? request.size
        : "1024x1024";

    const res = await fetch(`${getOpenAIBaseUrl()}/images/generations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1",
        prompt: request.style
          ? `${request.prompt} (style: ${request.style})`
          : request.prompt,
        n: Math.min(Math.max(request.count ?? 1, 1), 4),
        size,
      }),
      signal,
    });

    if (!res.ok) {
      throw new AIGatewayError(
        "PROVIDER_ERROR",
        `Image provider returned HTTP ${res.status}.`,
      );
    }

    const json = (await res.json()) as {
      data?: Array<{ url?: string; b64_json?: string; revised_prompt?: string }>;
    };
    return (json.data ?? [])
      .map((item) => ({
        url:
          item.url ??
          (item.b64_json ? `data:image/png;base64,${item.b64_json}` : ""),
        revisedPrompt: item.revised_prompt,
      }))
      .filter((item) => Boolean(item.url));
  },
};

export const geminiAdapter: AIProviderAdapter = {
  id: "gemini",
  isConfigured() {
    return Boolean(process.env.GEMINI_API_KEY?.trim());
  },
  async *streamChat({ model, messages, signal, maxTokens }) {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new AIGatewayError(
        "PROVIDER_NOT_CONFIGURED",
        "GEMINI_API_KEY is not configured on the server.",
      );
    }

    const systemMsg = messages.find((m) => m.role === "system");
    const contents = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(systemMsg
            ? { systemInstruction: { parts: [{ text: systemMsg.content }] } }
            : {}),
          contents,
          generationConfig: { maxOutputTokens: maxTokens },
        }),
        signal,
      },
    );

    if (!res.ok || !res.body) {
      throw new AIGatewayError(
        "PROVIDER_ERROR",
        `Gemini provider returned HTTP ${res.status}.`,
      );
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith("data:")) continue;
        try {
          const parsed = JSON.parse(line.slice(5).trim()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };
          const text = parsed.candidates?.[0]?.content?.parts
            ?.map((p) => p.text ?? "")
            .join("");
          if (text) {
            yield { type: "text", delta: text } satisfies AIStreamEvent;
          }
        } catch {
          // Ignore partial SSE JSON
        }
      }
    }

    yield { type: "done", finishReason: "stop" } satisfies AIStreamEvent;
  },
};

export function getProviderAdapter(providerId: AIProviderId): AIProviderAdapter {
  if (providerId === "gemini") return geminiAdapter;
  return openAICompatibleAdapter;
}

export function getProviderStatuses(): AIProviderStatus[] {
  return [
    {
      id: "openai-compatible",
      label: "OpenAI-Compatible LLM & Image",
      configured: openAICompatibleAdapter.isConfigured(),
      capabilities: ["chat", "streaming", "tools", "structured-output", "image"],
      requiredEnvVars: ["OPENAI_API_KEY"],
      setupHint:
        "Add OPENAI_API_KEY (and optional OPENAI_BASE_URL / OPENAI_MODEL) to .env.local and restart the server.",
    },
    {
      id: "gemini",
      label: "Google Gemini",
      configured: geminiAdapter.isConfigured(),
      capabilities: ["chat", "streaming"],
      requiredEnvVars: ["GEMINI_API_KEY"],
      setupHint:
        "Add GEMINI_API_KEY (and optional GEMINI_MODEL) to .env.local and restart the server.",
    },
    {
      id: "tavily-search",
      label: "Tavily Live Web Search",
      configured: Boolean(process.env.TAVILY_API_KEY?.trim()),
      capabilities: ["web-search"],
      requiredEnvVars: ["TAVILY_API_KEY"],
      setupHint:
        "Add TAVILY_API_KEY to .env.local to enable live web research and verified source citations.",
    },
  ];
}
