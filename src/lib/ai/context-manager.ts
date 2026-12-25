import type { AIChatMessage } from "@/lib/ai/ai-provider";
import {
  MAX_HISTORY_MESSAGES,
  MAX_PROMPT_CHARS,
} from "@/lib/ai/security/ai-security";

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4) + 4;
}

export const DEFAULT_NEXORA_SYSTEM_PROMPT =
  "You are NEXORA, a calm, precise, helpful AI workspace assistant. Answer concisely and accurately. Never fabricate external search results, citations, or executed actions.";

export function buildModelContext(params: {
  history: ReadonlyArray<{ role: "user" | "assistant"; content: string }>;
  systemPrompt?: string;
  contextWindowTokens: number;
  maxOutputTokens: number;
}): {
  messages: AIChatMessage[];
  estimatedInputTokens: number;
  truncatedCount: number;
} {
  const systemContent = params.systemPrompt ?? DEFAULT_NEXORA_SYSTEM_PROMPT;
  const inputBudget = Math.max(
    1_024,
    params.contextWindowTokens - params.maxOutputTokens,
  );
  let usedTokens = estimateTokens(systemContent);

  const bounded = params.history
    .slice(-MAX_HISTORY_MESSAGES)
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, MAX_PROMPT_CHARS),
    }))
    .filter((m) => m.content.length > 0);

  const kept: AIChatMessage[] = [];
  let truncatedCount = 0;

  for (let i = bounded.length - 1; i >= 0; i -= 1) {
    const msg = bounded[i];
    const cost = estimateTokens(msg.content);
    if (kept.length > 0 && usedTokens + cost > inputBudget) {
      truncatedCount += i + 1;
      break;
    }
    usedTokens += cost;
    kept.unshift({ role: msg.role, content: msg.content });
  }

  return {
    messages: [{ role: "system", content: systemContent }, ...kept],
    estimatedInputTokens: usedTokens,
    truncatedCount,
  };
}
