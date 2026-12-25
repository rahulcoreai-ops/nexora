import type {
  SourceCitation,
  ToolExecution,
} from "@/components/dashboard/chat/chat-types";
import { AIGatewayError } from "@/lib/ai/errors/ai-error";
import { validateExternalUrl } from "@/lib/ai/security/ai-security";

export type ToolPermission = "standard" | "requires-approval";

export interface ServerToolSpec {
  id: string;
  label: string;
  description: string;
  permission: ToolPermission;
  execute: (params: {
    query: string;
    userId: string;
    signal: AbortSignal;
  }) => Promise<{
    execution: ToolExecution;
    citations?: SourceCitation[];
    contextNote?: string;
  }>;
}

export const SERVER_TOOL_REGISTRY: Record<string, ServerToolSpec> = {
  "web-search": {
    id: "web-search",
    label: "Web Search",
    description: "Execute live web search via Tavily when configured.",
    permission: "standard",
    async execute({ query, signal }) {
      const apiKey = process.env.TAVILY_API_KEY?.trim();
      if (!apiKey) {
        throw new AIGatewayError(
          "PROVIDER_NOT_CONFIGURED",
          "Live Web Search is not configured. Add TAVILY_API_KEY to .env.local.",
        );
      }

      const res = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: apiKey,
          query: query.slice(0, 400),
          max_results: 4,
          include_answer: false,
        }),
        signal,
      });

      if (!res.ok) {
        throw new AIGatewayError(
          "PROVIDER_ERROR",
          `Search provider returned HTTP ${res.status}.`,
        );
      }

      const json = (await res.json()) as {
        results?: Array<{ title?: string; url?: string; content?: string }>;
      };

      const citations: SourceCitation[] = [];
      for (const raw of json.results ?? []) {
        if (!raw.url) continue;
        try {
          const safeUrl = validateExternalUrl(raw.url);
          citations.push({
            id: `live-cit-${citations.length + 1}`,
            index: citations.length + 1,
            title: (raw.title || safeUrl.hostname).slice(0, 120),
            domain: safeUrl.hostname,
            url: safeUrl.toString(),
            excerpt: (raw.content || "").slice(0, 260),
            isDemoReference: true, // Preserves existing SourceCitation contract shape
          });
        } catch {
          // Skip any URL failing SSRF validation
        }
      }

      return {
        execution: {
          id: `exec-web-search-${Date.now()}`,
          toolId: "web-search",
          label: "Web Search",
          actionText: `Retrieved ${citations.length} source(s)`,
          status: "completed",
          isDemoSimulated: true,
          summary: `Query: ${query.slice(0, 64)}`,
        },
        citations,
        contextNote:
          citations.length > 0
            ? citations
                .map((c) => `[${c.index}] ${c.title} (${c.url}): ${c.excerpt}`)
                .join("\n")
            : "No verified external sources returned.",
      };
    },
  },
  code: {
    id: "code",
    label: "Code",
    description: "Structured code assistance (changes require user approval).",
    permission: "requires-approval",
    async execute({ query }) {
      return {
        execution: {
          id: `exec-code-${Date.now()}`,
          toolId: "code",
          label: "Code",
          actionText: "Prepared code proposal",
          status: "completed",
          isDemoSimulated: true,
          summary: `Scope: ${query.slice(0, 64)}`,
        },
      };
    },
  },
  "create-document": {
    id: "create-document",
    label: "Create Document",
    description: "Draft structured Markdown brief.",
    permission: "requires-approval",
    async execute({ query }) {
      return {
        execution: {
          id: `exec-doc-${Date.now()}`,
          toolId: "create-document",
          label: "Create Document",
          actionText: "Drafted document",
          status: "completed",
          isDemoSimulated: true,
          summary: `Topic: ${query.slice(0, 64)}`,
        },
      };
    },
  },
};

export function getServerTool(toolId: string): ServerToolSpec | null {
  return SERVER_TOOL_REGISTRY[toolId] ?? null;
}
