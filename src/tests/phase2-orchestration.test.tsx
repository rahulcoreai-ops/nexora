import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { GenerativeResponseRenderer } from "@/components/dashboard/chat/generative-response-renderer";
import { classifyConversationIntent } from "@/components/dashboard/chat/intent-classifier";
import { generateMockAssistantPayload } from "@/components/dashboard/chat/mock-chat-engine";

describe("Phase 2 — Conversational Intelligence & Generative UI Orchestration", () => {
  it("classifies conversational, educational, and tool-oriented intents accurately", () => {
    expect(classifyConversationIntent({ prompt: "Hi", toolId: null }).id).toBe(
      "greeting",
    );
    expect(
      classifyConversationIntent({ prompt: "What is your name?", toolId: null })
        .id,
    ).toBe("identity");
    expect(
      classifyConversationIntent({ prompt: "Who created you?", toolId: null })
        .id,
    ).toBe("creator");
    expect(
      classifyConversationIntent({ prompt: "What can you do?", toolId: null })
        .id,
    ).toBe("capabilities");
    expect(
      classifyConversationIntent({ prompt: "What is React?", toolId: null })
        .id,
    ).toBe("educational");
    expect(
      classifyConversationIntent({
        prompt: "Explain climate change",
        toolId: null,
      }).id,
    ).toBe("educational");
    expect(
      classifyConversationIntent({
        prompt: "Write a business plan",
        toolId: null,
      }).id,
    ).toBe("document-creation");
    expect(
      classifyConversationIntent({ prompt: "Generate a logo", toolId: null })
        .id,
    ).toBe("image-generation");
    expect(
      classifyConversationIntent({ prompt: "Analyze this CSV", toolId: null })
        .id,
    ).toBe("data-analysis");
    expect(
      classifyConversationIntent({ prompt: "Search AI trends", toolId: null })
        .id,
    ).toBe("web-research");
    expect(
      classifyConversationIntent({
        prompt: "Write TypeScript code",
        toolId: null,
      }).id,
    ).toBe("code-generation");
    expect(classifyConversationIntent({ prompt: "   ", toolId: null }).id).toBe(
      "empty",
    );
    expect(
      classifyConversationIntent({
        prompt: "Tell me a quick thought on focus",
        toolId: null,
      }).id,
    ).toBe("general-conversation");
  });

  it("produces natural responses without generic Key Point/Next Step boilerplate and generates <= 3 contextual follow-ups", () => {
    const identity = generateMockAssistantPayload({
      prompt: "What is your name?",
      toolId: null,
      attachments: [],
      modelId: "nexora-adaptive",
    });
    expect(identity.content).toContain("NEXORA");
    expect(identity.content).not.toContain("Key Point");
    expect(identity.content).not.toContain("Next Step");
    expect(identity.generative).toBeUndefined();
    expect(identity.followUps.length).toBeLessThanOrEqual(3);

    const reactReply = generateMockAssistantPayload({
      prompt: "What is React?",
      toolId: null,
      attachments: [],
      modelId: "nexora-adaptive",
    });
    expect(reactReply.content).toContain("declarative");
    expect(reactReply.content).not.toContain("Frontend Demo Mode");
    expect(reactReply.followUps).toEqual([
      "Show a practical React example",
      "Explain React hooks",
      "Compare React with Vue",
    ]);

    const bizPlan = generateMockAssistantPayload({
      prompt: "Write a business plan",
      toolId: null,
      attachments: [],
      modelId: "nexora-adaptive",
    });
    expect(bizPlan.artifact?.kind).toBe("document");
    expect(bizPlan.followUps).toContain("Create a financial forecast");

    const codeReply = generateMockAssistantPayload({
      prompt: "Write TypeScript code",
      toolId: null,
      attachments: [],
      modelId: "nexora-adaptive",
    });
    expect(codeReply.artifact?.kind).toBe("code");
    expect(codeReply.generative?.approval?.status).toBe("awaiting-approval");
  });

  it("orchestrates valid generative payloads without duplicates and falls back cleanly on empty/invalid payloads", () => {
    const { container, rerender } = render(
      <GenerativeResponseRenderer generative={undefined} />,
    );
    expect(container.firstChild).toBeNull();

    // Empty arrays should not render empty shells
    rerender(
      <GenerativeResponseRenderer
        generative={{
          taskPlan: { id: "p1", title: "Empty", status: "idle", items: [] },
          recommendations: [],
          contextItems: [],
          diffEntries: [],
          insights: [],
        }}
      />,
    );
    expect(container.firstChild).toBeNull();

    // Valid RecordsTable supports sorting
    rerender(
      <GenerativeResponseRenderer
        generative={{
          recordsTable: {
            id: "tbl-sort",
            title: "Sample Metrics",
            columns: ["Name", "Score"],
            rows: [
              { Name: "Beta", Score: "20" },
              { Name: "Alpha", Score: "95" },
            ],
          },
        }}
        onSelectPrompt={vi.fn()}
      />,
    );

    expect(screen.getByTestId("records-table")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Name/i }));
    const cells = Array.from(document.querySelectorAll("tbody tr td:first-child")).map(
      (td) => td.textContent,
    );
    expect(cells).toEqual(["Alpha", "Beta"]);
  });
});
