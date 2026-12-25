import type { AIStreamEvent } from "@/lib/ai/ai-provider";
import { createServerApproval } from "@/lib/ai/approvals/approval-store";
import { buildModelContext } from "@/lib/ai/context-manager";
import { AIGatewayError, sanitizeErrorMessage } from "@/lib/ai/errors/ai-error";
import { resolveModelSpec } from "@/lib/ai/model-registry";
import { getProviderAdapter } from "@/lib/ai/provider-registry";
import {
  checkAIRateLimit,
  MAX_PROMPT_CHARS,
} from "@/lib/ai/security/ai-security";
import { getServerTool } from "@/lib/ai/tools/tool-registry";

export interface AIChatGatewayInput {
  userId: string;
  prompt: string;
  modelId?: string;
  toolId?: string | null;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  signal: AbortSignal;
}

export async function* executeAIChatGateway(
  input: AIChatGatewayInput,
): AsyncIterable<AIStreamEvent> {
  const rate = checkAIRateLimit(`ai-chat:${input.userId}`, 30, 60_000);
  if (!rate.allowed) {
    throw new AIGatewayError(
      "RATE_LIMITED",
      "Rate limit exceeded. Please wait before sending another request.",
    );
  }

  const prompt = input.prompt?.trim();
  if (!prompt) {
    throw new AIGatewayError("INVALID_REQUEST", "Prompt cannot be empty.");
  }
  if (prompt.length > MAX_PROMPT_CHARS) {
    throw new AIGatewayError(
      "VALIDATION_ERROR",
      `Prompt exceeds maximum length of ${MAX_PROMPT_CHARS} characters.`,
    );
  }

  const modelSpec = resolveModelSpec(input.modelId);
  const adapter = getProviderAdapter(modelSpec.providerId);
  if (!adapter.isConfigured()) {
    throw new AIGatewayError(
      "PROVIDER_NOT_CONFIGURED",
      `Live AI provider (${modelSpec.providerId}) is not configured. Set the required API key in .env.local or switch to Demo Mode.`,
    );
  }

  let toolContextNote = "";
  if (input.toolId) {
    const tool = getServerTool(input.toolId);
    if (tool) {
      yield {
        type: "status",
        state: "Running a tool",
        detail: `Executing ${tool.label}…`,
      };
      const toolResult = await tool.execute({
        query: prompt,
        userId: input.userId,
        signal: input.signal,
      });
      yield { type: "tool-execution", execution: toolResult.execution };
      if (toolResult.citations && toolResult.citations.length > 0) {
        yield {
          type: "citations",
          citations: toolResult.citations,
          query: prompt,
        };
      }
      if (toolResult.contextNote) {
        toolContextNote = `\n\nVerified tool context:\n${toolResult.contextNote}`;
      }
      if (tool.permission === "requires-approval") {
        const approval = createServerApproval({
          userId: input.userId,
          title: `Confirm ${tool.label} action`,
          summary: `Review generated ${tool.label.toLowerCase()} output before applying.`,
          targetLabel: tool.label,
          riskLevel: tool.id === "code" ? "medium" : "low",
        });
        yield { type: "approval", approval };
      }
    }
  }

  const history = [...(input.history ?? []), { role: "user" as const, content: prompt + toolContextNote }];
  const { messages } = buildModelContext({
    history,
    contextWindowTokens: modelSpec.contextWindowTokens,
    maxOutputTokens: modelSpec.maxOutputTokens,
  });

  yield {
    type: "status",
    state: "Preparing response",
    detail: `Streaming from ${modelSpec.label}…`,
  };

  try {
    for await (const event of adapter.streamChat({
      model: modelSpec.providerModel,
      messages,
      signal: input.signal,
      maxTokens: modelSpec.maxOutputTokens,
    })) {
      yield event;
    }
  } catch (err) {
    if (input.signal.aborted) {
      yield {
        type: "error",
        code: "CANCELLED",
        message: "Generation stopped by user.",
      };
      return;
    }
    const msg =
      err instanceof Error ? sanitizeErrorMessage(err.message) : "Provider error";
    yield {
      type: "error",
      code: err instanceof AIGatewayError ? err.code : "PROVIDER_ERROR",
      message: msg,
    };
  }
}
