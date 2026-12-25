import type { AIProviderId } from "@/lib/ai/ai-provider";

export interface AIModelSpec {
  id: string;
  label: string;
  providerId: AIProviderId;
  providerModel: string;
  contextWindowTokens: number;
  maxOutputTokens: number;
  supportsTools: boolean;
  supportsStreaming: boolean;
}

export const AI_MODEL_REGISTRY: Record<string, AIModelSpec> = {
  "nexora-adaptive": {
    id: "nexora-adaptive",
    label: "NEXORA Adaptive",
    providerId: "openai-compatible",
    providerModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
    contextWindowTokens: 32_000,
    maxOutputTokens: 2_048,
    supportsTools: true,
    supportsStreaming: true,
  },
  "gpt-4o": {
    id: "gpt-4o",
    label: "GPT-4o",
    providerId: "openai-compatible",
    providerModel: "gpt-4o",
    contextWindowTokens: 64_000,
    maxOutputTokens: 4_096,
    supportsTools: true,
    supportsStreaming: true,
  },
  "gemini-2.5-flash": {
    id: "gemini-2.5-flash",
    label: "Gemini 2.5 Flash",
    providerId: "gemini",
    providerModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    contextWindowTokens: 64_000,
    maxOutputTokens: 4_096,
    supportsTools: true,
    supportsStreaming: true,
  },
};

export function resolveModelSpec(modelId?: string): AIModelSpec {
  if (modelId && AI_MODEL_REGISTRY[modelId]) {
    return AI_MODEL_REGISTRY[modelId];
  }
  return AI_MODEL_REGISTRY["nexora-adaptive"];
}
