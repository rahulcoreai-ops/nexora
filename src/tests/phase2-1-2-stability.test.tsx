import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MarkdownRenderer } from "@/components/dashboard/chat/markdown-renderer";
import { DashboardConversationView } from "@/components/dashboard/dashboard-conversation-view";
import {
  DEMO_LOCAL_STORAGE_KEY,
  DEMO_SSR_REFERENCE_NOW_MS,
  DemoUserProvider,
  useDemoUser,
} from "@/lib/demo/demo-user-context";
import { getDemoConversationsForUser } from "@/lib/demo/demo-data-adapter";
import { DEMO_DATASET_VERSION } from "@/lib/demo/demo-data";
import { Tooltip } from "@/ui/components/Tooltip";

describe("Phase 2.1.2 — Production Stability, Hydration & Hook Regression", () => {
  it("resolves Vayu UI Tooltip from @/ui/components/Tooltip cleanly", () => {
    render(
      <Tooltip content="Copy conversation ID" position="bottom">
        <button type="button">Copy</button>
      </Tooltip>,
    );
    expect(screen.getByRole("button", { name: "Copy" })).toBeTruthy();
  });

  it("renders a deterministic initial SSR snapshot before hydrating persisted localStorage after mount", async () => {
    const alexConvs = getDemoConversationsForUser(
      "demo-customer-alex",
      DEMO_SSR_REFERENCE_NOW_MS,
      true,
    );
    window.localStorage.setItem(
      DEMO_LOCAL_STORAGE_KEY,
      JSON.stringify({
        version: DEMO_DATASET_VERSION,
        activeUserId: "demo-customer-alex",
        overlaysByUser: {
          "demo-customer-alex": {
            conversations: alexConvs,
            notifications: [],
            preferences: {
              userId: "demo-customer-alex",
              defaultModelId: "nexora-adaptive",
              themePreference: "dark",
              compactMode: false,
              promptCoachSuggestions: true,
            },
            profilePatch: {},
            courseProgressOverrides: {},
            selectedToolByConversationId: {},
            extraCreditsUsed: 0,
          },
        },
      }),
    );

    function Probe() {
      const ctx = useDemoUser();
      return (
        <span data-testid="first-conv-title">
          {ctx.conversations[0]?.title ?? ""}
        </span>
      );
    }

    render(
      <DemoUserProvider>
        <Probe />
      </DemoUserProvider>,
    );

    // After mount microtask, Alex's persisted state hydrates safely without SSR mismatch
    await waitFor(() => {
      expect(screen.getByTestId("first-conv-title").textContent).toBe(
        alexConvs[0].title,
      );
    });
    window.localStorage.removeItem(DEMO_LOCAL_STORAGE_KEY);
  });

  it("switches conversations in DashboardConversationView without Hook dependency size errors", () => {
    const convs = getDemoConversationsForUser(
      "demo-customer-rahul",
      DEMO_SSR_REFERENCE_NOW_MS,
      false,
    );
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const { rerender } = render(
      <DashboardConversationView
        conversation={convs[0]}
        isGenerating={false}
        onRetryPrompt={vi.fn()}
      />,
    );
    expect(screen.getByTestId("conversation-public-chat-id").textContent).toBe(
      convs[0].publicChatId,
    );

    rerender(
      <DashboardConversationView
        conversation={convs[1]}
        isGenerating={false}
        onRetryPrompt={vi.fn()}
      />,
    );
    expect(screen.getByTestId("conversation-public-chat-id").textContent).toBe(
      convs[1].publicChatId,
    );

    const hookErrors = consoleErrorSpy.mock.calls.filter((call) =>
      String(call[0]).includes("change in the order of Hooks"),
    );
    expect(hookErrors).toHaveLength(0);
    consoleErrorSpy.mockRestore();
  });

  it("does not render executable <script> tags from untrusted Markdown content", () => {
    const { container } = render(
      <MarkdownRenderer
        content={'Hello\n\n<script>window.__nexoraXss = true;</script>\n\n**Safe**'}
      />,
    );
    expect(container.querySelectorAll("script")).toHaveLength(0);
    expect((window as unknown as { __nexoraXss?: boolean }).__nexoraXss).toBeUndefined();
    expect(screen.getByText("Safe")).toBeTruthy();
  });
});
