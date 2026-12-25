import { afterEach, describe, expect, it, vi } from "vitest";
import { executeAIChatGateway } from "@/lib/ai/ai-gateway";
import {
  clearServerApprovalsForTests,
  createServerApproval,
  resolveServerApproval,
} from "@/lib/ai/approvals/approval-store";
import { buildModelContext } from "@/lib/ai/context-manager";
import { AIGatewayError, sanitizeErrorMessage } from "@/lib/ai/errors/ai-error";
import { getProviderStatuses } from "@/lib/ai/provider-registry";
import {
  checkAIRateLimit,
  resetAIRateLimitsForTests,
  validateExternalUrl,
} from "@/lib/ai/security/ai-security";
import { getServerTool } from "@/lib/ai/tools/tool-registry";

describe("Phase 3 — Real AI Backend Infrastructure (Mocked Providers)", () => {
  afterEach(() => {
    delete process.env.OPENAI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.TAVILY_API_KEY;
    resetAIRateLimitsForTests();
    clearServerApprovalsForTests();
    vi.restoreAllMocks();
  });

  it("reports provider configuration status without leaking secrets", () => {
    const statuses = getProviderStatuses();
    expect(statuses.every((s) => s.configured === false)).toBe(true);

    process.env.OPENAI_API_KEY = "sk-test-secret-value-12345";
    const updated = getProviderStatuses();
    const openai = updated.find((s) => s.id === "openai-compatible");
    expect(openai?.configured).toBe(true);
    expect(JSON.stringify(updated)).not.toContain("sk-test-secret-value");
  });

  it("sanitizes secrets in errors and blocks SSRF URLs", () => {
    expect(
      sanitizeErrorMessage("Failed with Bearer abc.def.ghi and sk-1234567890"),
    ).toBe("Failed with Bearer [REDACTED] and [REDACTED_KEY]");

    expect(() => validateExternalUrl("http://127.0.0.1:8080/admin")).toThrow(
      AIGatewayError,
    );
    expect(() => validateExternalUrl("http://169.254.169.254/latest")).toThrow(
      AIGatewayError,
    );
    expect(() => validateExternalUrl("file:///etc/passwd")).toThrow(
      AIGatewayError,
    );
    expect(validateExternalUrl("https://nextjs.org/docs").hostname).toBe(
      "nextjs.org",
    );
  });

  it("truncates oldest conversation messages within model token budgets", () => {
    const longMsg = "A".repeat(4000); // ~1004 tokens
    const ctx = buildModelContext({
      history: [
        { role: "user", content: longMsg },
        { role: "assistant", content: longMsg },
        { role: "user", content: "Latest question?" },
      ],
      contextWindowTokens: 2500,
      maxOutputTokens: 1000,
    });

    expect(ctx.messages[0].role).toBe("system");
    expect(ctx.messages[ctx.messages.length - 1].content).toBe(
      "Latest question?",
    );
    expect(ctx.truncatedCount).toBeGreaterThan(0);
  });

  it("rejects unconfigured live requests honestly and streams mocked SSE when configured", async () => {
    const controller = new AbortController();

    await expect(async () => {
      for await (const _ of executeAIChatGateway({
        userId: "user-1",
        prompt: "Hello",
        signal: controller.signal,
      })) {
        // should throw before yielding
      }
    }).rejects.toMatchObject({ code: "PROVIDER_NOT_CONFIGURED" });

    process.env.OPENAI_API_KEY = "sk-mock-key-123456789";
    const sseBody = new ReadableStream({
      start(c) {
        const enc = new TextEncoder();
        c.enqueue(
          enc.encode(
            'data: {"choices":[{"delta":{"content":"Hello "}}]}\n\ndata: {"choices":[{"delta":{"content":"NEXORA"}}]}\n\ndata: [DONE]\n\n',
          ),
        );
        c.close();
      },
    });
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(sseBody, { status: 200 }),
    );

    const events = [];
    for await (const ev of executeAIChatGateway({
      userId: "user-1",
      prompt: "Say hello",
      modelId: "nexora-adaptive",
      signal: controller.signal,
    })) {
      events.push(ev);
    }

    const text = events
      .filter((e) => e.type === "text")
      .map((e) => e.delta)
      .join("");
    expect(text).toBe("Hello NEXORA");
    expect(events.some((e) => e.type === "done")).toBe(true);
  });

  it("validates web-search citations and filters out unsafe SSRF URLs", async () => {
    const tool = getServerTool("web-search")!;
    await expect(
      tool.execute({
        query: "AI trends",
        userId: "user-1",
        signal: new AbortController().signal,
      }),
    ).rejects.toMatchObject({ code: "PROVIDER_NOT_CONFIGURED" });

    process.env.TAVILY_API_KEY = "tvly-mock-123456789";
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          results: [
            {
              title: "Loopback Trap",
              url: "http://127.0.0.1/secret",
              content: "Should be blocked",
            },
            {
              title: "Next.js Docs",
              url: "https://nextjs.org/docs",
              content: "Official Next.js documentation",
            },
          ],
        }),
        { status: 200 },
      ),
    );

    const res = await tool.execute({
      query: "Next.js",
      userId: "user-1",
      signal: new AbortController().signal,
    });
    expect(res.citations).toHaveLength(1);
    expect(res.citations?.[0].domain).toBe("nextjs.org");
  });

  it("enforces per-user ownership and rate limits on server approvals", () => {
    const appr = createServerApproval({
      userId: "user-a",
      title: "Apply code",
      summary: "Apply diff",
      targetLabel: "Code",
      riskLevel: "medium",
    });

    expect(() =>
      resolveServerApproval({
        approvalId: appr.id,
        userId: "user-b",
        decision: "approve",
      }),
    ).toThrow(AIGatewayError);

    const approved = resolveServerApproval({
      approvalId: appr.id,
      userId: "user-a",
      decision: "approve",
    });
    expect(approved.status).toBe("completed");

    for (let i = 0; i < 2; i += 1) {
      expect(checkAIRateLimit("test-bucket", 2, 60_000).allowed).toBe(true);
    }
    expect(checkAIRateLimit("test-bucket", 2, 60_000).allowed).toBe(false);
  });
});
