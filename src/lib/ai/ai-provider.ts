import type {
  ApprovalRequest,
  SourceCitation,
  ToolExecution,
} from "@/components/dashboard/chat/chat-types";

export type AIProviderId = "openai-compatible" | "gemini" | "tavily-search";

export type AICapability =
  | "chat"
  | "streaming"
  | "tools"
  | "structured-output"
  | "image"
  | "web-search";

export interface AIProviderStatus {
  id: AIProviderId;
  label: string;
  configured: boolean;
  capabilities: readonly AICapability[];
  requiredEnvVars: readonly string[];
  setupHint: string;
}

export interface AIChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  name?: string;
}

export interface AIToolDefinition {
  id: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface AIToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
}

export type AIStreamEvent =
  | { type: "status"; state: string; detail: string }
  | { type: "text"; delta: string }
  | { type: "tool-execution"; execution: ToolExecution }
  | { type: "citations"; citations: SourceCitation[]; query: string }
  | { type: "approval"; approval: ApprovalRequest }
  | { type: "done"; finishReason: string }
  | { type: "error"; code: string; message: string };

export interface AIImageGenerationRequest {
  prompt: string;
  size?: "512x512" | "1024x1024" | "1280x720";
  style?: string;
  count?: number;
}

export interface AIImageGenerationOutput {
  url: string;
  revisedPrompt?: string;
}

export interface AIProviderAdapter {
  readonly id: AIProviderId;
  isConfigured(): boolean;
  streamChat(params: {
    model: string;
    messages: AIChatMessage[];
    tools?: AIToolDefinition[];
    signal: AbortSignal;
    maxTokens: number;
  }): AsyncIterable<AIStreamEvent>;
  generateImages?(params: {
    request: AIImageGenerationRequest;
    signal: AbortSignal;
  }): Promise<AIImageGenerationOutput[]>;
}
