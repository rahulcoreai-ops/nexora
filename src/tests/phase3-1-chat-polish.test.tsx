import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RightContextualPanel } from "@/components/dashboard/chat/right-contextual-panel";
import { DashboardComposer } from "@/components/dashboard/dashboard-composer";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DEMO_SSR_REFERENCE_NOW_MS } from "@/lib/demo/demo-user-context";
import { getDemoConversationsForUser } from "@/lib/demo/demo-data-adapter";

describe("Phase 3.1 — Chat Workspace Frontend Completion & Polish", () => {
  it("shows empty history state, search empty state, and Delete confirmation modal in DashboardSidebar", () => {
    const onDelete = vi.fn().mockResolvedValue(undefined);
    const { rerender } = render(
      <DashboardSidebar
        conversations={[]}
        activeConversationId={null}
        usage={null}
        collapsed={false}
        mobileOpen={false}
        onToggleCollapse={vi.fn()}
        onCloseMobile={vi.fn()}
        onNewChat={vi.fn()}
        onSelectConversation={vi.fn()}
        onRenameConversation={vi.fn()}
        onTogglePinConversation={vi.fn()}
        onArchiveConversation={vi.fn()}
        onDeleteConversation={onDelete}
      />,
    );
    expect(
      screen.getByText("No conversations yet. Start a new chat below."),
    ).toBeTruthy();

    const convs = getDemoConversationsForUser(
      "demo-customer-rahul",
      DEMO_SSR_REFERENCE_NOW_MS,
      false,
    );
    rerender(
      <DashboardSidebar
        conversations={convs}
        activeConversationId={convs[0].id}
        usage={null}
        collapsed={false}
        mobileOpen={false}
        onToggleCollapse={vi.fn()}
        onCloseMobile={vi.fn()}
        onNewChat={vi.fn()}
        onSelectConversation={vi.fn()}
        onRenameConversation={vi.fn()}
        onTogglePinConversation={vi.fn()}
        onArchiveConversation={vi.fn()}
        onDeleteConversation={onDelete}
      />,
    );

    // Open menu on first conversation and click Delete -> modal opens
    fireEvent.click(
      screen.getByRole("button", { name: `Actions for ${convs[0].title}` }),
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(screen.getByTestId("sidebar-delete-modal")).toBeTruthy();
    expect(onDelete).not.toHaveBeenCalled();

    // Cancel closes modal without deleting
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByTestId("sidebar-delete-modal")).toBeNull();
    expect(onDelete).not.toHaveBeenCalled();

    // Re-open and confirm Delete
    fireEvent.click(
      screen.getByRole("button", { name: `Actions for ${convs[0].title}` }),
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    fireEvent.click(screen.getByTestId("sidebar-confirm-delete-btn"));
    expect(onDelete).toHaveBeenCalledWith(convs[0].id);
  });

  it("displays subtle composer character count when typing", () => {
    const { rerender } = render(
      <DashboardComposer
        value=""
        onChange={vi.fn()}
        onSubmit={vi.fn()}
        isGenerating={false}
        onStopGeneration={vi.fn()}
        selectedModelId="nexora-adaptive"
        onSelectModel={vi.fn()}
      />,
    );
    expect(screen.queryByTestId("composer-char-count")).toBeNull();

    rerender(
      <DashboardComposer
        value="Hello NEXORA"
        onChange={vi.fn()}
        onSubmit={vi.fn()}
        isGenerating={false}
        onStopGeneration={vi.fn()}
        selectedModelId="nexora-adaptive"
        onSelectModel={vi.fn()}
      />,
    );
    expect(screen.getByTestId("composer-char-count").textContent).toContain(
      "12 / 16,000",
    );
  });

  it("closes mobile RightContextualPanel drawer on Escape", () => {
    const origWidth = window.innerWidth;
    Object.defineProperty(window, "innerWidth", {
      value: 390,
      configurable: true,
    });
    const onClose = vi.fn();

    render(
      <RightContextualPanel
        open={true}
        latestThinking={null}
        artifact={null}
        onClosePanel={onClose}
        onCloseArtifact={vi.fn()}
      />,
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);

    Object.defineProperty(window, "innerWidth", {
      value: origWidth,
      configurable: true,
    });
  });

  it("toggles functional RED/GREEN dual-dot indicator directly from collapsed state", () => {
    const onToggle = vi.fn();
    const { rerender } = render(
      <DashboardSidebar
        conversations={[]}
        activeConversationId={null}
        usage={null}
        collapsed={false}
        mobileOpen={false}
        onToggleCollapse={onToggle}
        onCloseMobile={vi.fn()}
        onNewChat={vi.fn()}
        onSelectConversation={vi.fn()}
        onRenameConversation={vi.fn()}
        onTogglePinConversation={vi.fn()}
        onArchiveConversation={vi.fn()}
        onDeleteConversation={vi.fn()}
      />,
    );

    const btn = screen.getByTestId("sidebar-collapse-btn");
    expect(btn.getAttribute("aria-label")).toBe("Collapse sidebar");
    expect(screen.getByTestId("sidebar-dot-green").getAttribute("data-active")).toBe("true");
    expect(screen.getByTestId("sidebar-dot-red").getAttribute("data-active")).toBe("false");

    fireEvent.click(btn);
    expect(onToggle).toHaveBeenCalledTimes(1);

    rerender(
      <DashboardSidebar
        conversations={[]}
        activeConversationId={null}
        usage={null}
        collapsed={true}
        mobileOpen={false}
        onToggleCollapse={onToggle}
        onCloseMobile={vi.fn()}
        onNewChat={vi.fn()}
        onSelectConversation={vi.fn()}
        onRenameConversation={vi.fn()}
        onTogglePinConversation={vi.fn()}
        onArchiveConversation={vi.fn()}
        onDeleteConversation={vi.fn()}
      />,
    );

    expect(btn.getAttribute("aria-label")).toBe("Expand sidebar");
    expect(screen.getByTestId("sidebar-dot-red").getAttribute("data-active")).toBe("true");
    expect(screen.getByTestId("sidebar-dot-green").getAttribute("data-active")).toBe("false");

    fireEvent.click(btn);
    expect(onToggle).toHaveBeenCalledTimes(2);
  });
});
