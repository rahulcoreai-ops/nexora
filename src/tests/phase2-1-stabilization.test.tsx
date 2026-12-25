import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AttachmentPreview } from "@/components/dashboard/chat/attachment-preview";
import { ChatScrollNavigation } from "@/components/dashboard/chat/chat-scroll-navigation";
import { GenerationErrorState } from "@/components/dashboard/chat/generation-error-state";
import { MarkdownRenderer } from "@/components/dashboard/chat/markdown-renderer";
import { RightContextualPanel } from "@/components/dashboard/chat/right-contextual-panel";
import { DashboardComposer } from "@/components/dashboard/dashboard-composer";

describe("Phase 2.1 — Chat UX Stabilization & Interaction Polish", () => {
  it("renders ChatScrollNavigation controls conditionally and clears unread indicator on click", () => {
    const onTop = vi.fn();
    const onBottom = vi.fn();

    const { container, rerender } = render(
      <ChatScrollNavigation
        showScrollTop={false}
        showScrollBottom={false}
        unreadCount={0}
        onScrollToTop={onTop}
        onScrollToBottom={onBottom}
      />,
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <ChatScrollNavigation
        showScrollTop={true}
        showScrollBottom={true}
        unreadCount={2}
        onScrollToTop={onTop}
        onScrollToBottom={onBottom}
      />,
    );

    fireEvent.click(screen.getByTestId("scroll-to-top-btn"));
    expect(onTop).toHaveBeenCalledTimes(1);

    const unreadBtn = screen.getByTestId("new-message-indicator");
    expect(unreadBtn.textContent).toContain("2 new messages");
    fireEvent.click(unreadBtn);
    expect(onBottom).toHaveBeenCalledTimes(1);
  });

  it("shows StreamingCursor only while streaming", () => {
    const { rerender } = render(
      <MarkdownRenderer content="Partial markdown" isStreaming={true} />,
    );
    expect(screen.getByTestId("streaming-cursor")).toBeTruthy();

    rerender(
      <MarkdownRenderer content="Complete markdown" isStreaming={false} />,
    );
    expect(screen.queryByTestId("streaming-cursor")).toBeNull();
  });

  it("validates drag-and-drop attachments (valid, unsupported, oversized) and supports image lightbox Escape close", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <DashboardComposer
        value="Inspect attached files"
        onChange={vi.fn()}
        onSubmit={onSubmit}
        isGenerating={false}
        onStopGeneration={vi.fn()}
        selectedModelId="nexora-adaptive"
        onSelectModel={vi.fn()}
      />,
    );

    const dropzone = screen.getByTestId("dashboard-composer");
    const validFile = new File(["hello,world"], "data.csv", {
      type: "text/csv",
    });
    const badFile = new File(["binary"], "malware.exe", {
      type: "application/x-msdownload",
    });
    const hugeFile = new File(["x"], "huge.pdf", { type: "application/pdf" });
    Object.defineProperty(hugeFile, "size", { value: 11 * 1024 * 1024 });

    fireEvent.drop(dropzone, {
      dataTransfer: { files: [validFile, badFile, hugeFile] },
    });

    await waitFor(() => {
      expect(screen.getByText("data.csv")).toBeTruthy();
      expect(screen.getByText("Unsupported file type")).toBeTruthy();
      expect(screen.getByText("Exceeds 10 MB limit")).toBeTruthy();
    });

    // Remove the failed .exe chip via keyboard-accessible Remove button
    fireEvent.click(screen.getByRole("button", { name: "Remove malware.exe" }));
    expect(screen.queryByText("malware.exe")).toBeNull();

    // Image attachment lightbox opens & closes on Escape
    render(
      <AttachmentPreview
        attachments={[
          {
            id: "img-1",
            name: "diagram.png",
            mimeType: "image/png",
            sizeBytes: 2048,
            kind: "image",
            previewUrl: "data:image/png;base64,AAAA",
            status: "ready",
          },
        ]}
        onRemove={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Preview diagram.png" }));
    expect(screen.getByTestId("attachment-lightbox")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByTestId("attachment-lightbox")).toBeNull();
  });

  it("renders GenerationErrorState for failed, cancelled, and empty responses with Retry callback", () => {
    const onRetry = vi.fn();
    const { rerender } = render(
      <GenerationErrorState kind="failed" onRetry={onRetry} />,
    );
    expect(screen.getByTestId("generation-error-failed")).toBeTruthy();
    fireEvent.click(screen.getByTestId("generation-retry-btn"));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(<GenerationErrorState kind="cancelled" onRetry={onRetry} />);
    expect(screen.getByTestId("generation-error-cancelled")).toBeTruthy();

    rerender(<GenerationErrorState kind="empty" onRetry={onRetry} />);
    expect(screen.getByTestId("generation-error-empty")).toBeTruthy();
  });

  it("closes RightContextualPanel expanded artifact modal on Escape", () => {
    render(
      <RightContextualPanel
        open={true}
        latestThinking={null}
        artifact={{
          id: "art-1",
          title: "Brief.md",
          kind: "document",
          content: "# Brief",
          createdAt: new Date().toISOString(),
        }}
        onClosePanel={vi.fn()}
        onCloseArtifact={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Expand" }));
    expect(
      screen.getByRole("dialog", { name: "Expanded artifact view" }),
    ).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(
      screen.queryByRole("dialog", { name: "Expanded artifact view" }),
    ).toBeNull();
  });
});
