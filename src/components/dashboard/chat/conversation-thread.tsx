"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  DemoArtifact,
  ThinkingTrace,
} from "@/components/dashboard/chat/chat-types";
import { ConversationMessage } from "@/components/dashboard/chat/conversation-message";
import { FollowUpSuggestions } from "@/components/dashboard/chat/follow-up-suggestions";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import type { ConversationRecord } from "@/lib/dashboard/types";

interface ConversationThreadProps {
  conversation: ConversationRecord;
  isGenerating: boolean;
  streamingMessageId?: string | null;
  thinkingByMessageId?: Record<string, ThinkingTrace>;
  artifactByMessageId?: Record<string, DemoArtifact>;
  followUps?: readonly string[];
  onRetryPrompt: (prompt: string) => Promise<void>;
  onEditUserPrompt?: (messageId: string, nextContent: string) => void;
  onSelectFollowUp?: (prompt: string) => void;
  onOpenArtifact?: (artifact: DemoArtifact) => void;
}

export function ConversationThread({
  conversation,
  isGenerating,
  streamingMessageId = null,
  thinkingByMessageId = {},
  artifactByMessageId = {},
  followUps = [],
  onRetryPrompt,
  onEditUserPrompt,
  onSelectFollowUp,
  onOpenArtifact,
}: ConversationThreadProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, "up" | "down">>({});
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const lastUserMessage = [...conversation.messages]
    .reverse()
    .find((m) => m.role === "user");

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom < 140 || isGenerating) {
      el.scrollTop = el.scrollHeight;
    }
  }, [conversation.messages, isGenerating]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 120);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {}
  };

  const handleExportMarkdown = () => {
    const lines = [
      `# ${conversation.title}`,
      "",
      ...conversation.messages.map(
        (m) => `### ${m.role === "user" ? "User" : "NEXORA"}\n\n${m.content}\n`,
      ),
    ].join("\n");
    const blob = new Blob([lines], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${conversation.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "nexora-chat"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        data-testid="dashboard-conversation-view"
        className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-10"
      >
        <div className="mx-auto w-full max-w-[820px] space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-nx-border/65 pb-3">
            <h1 className="truncate font-heading text-base font-semibold text-nx-text-primary">
              {conversation.title}
            </h1>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleExportMarkdown}
                className="cursor-pointer rounded-full border border-nx-border-strong/75 px-2.5 py-0.5 text-[10.5px] text-nx-text-secondary hover:border-nx-accent/50 hover:text-nx-text-primary"
              >
                Export Chat
              </button>
              <span className="font-mono text-[10.5px] text-nx-text-muted">
                {conversation.messages.length} messages
              </span>
            </div>
          </div>

          {conversation.messages.length === 0 ? (
            <p className="py-10 text-center text-sm text-nx-text-secondary">
              This conversation is empty. Send a message below to begin.
            </p>
          ) : (
            <div className="space-y-4">
              {conversation.messages.map((msg) => {
                const artifact = artifactByMessageId[msg.id] ?? null;
                return (
                  <ConversationMessage
                    key={msg.id}
                    message={msg}
                    isStreaming={streamingMessageId === msg.id}
                    thinkingTrace={thinkingByMessageId[msg.id]}
                    artifact={artifact}
                    isGenerating={isGenerating}
                    isCopied={copiedId === msg.id}
                    feedback={feedbackMap[msg.id]}
                    onCopy={(id, content) => void handleCopy(id, content)}
                    onRegenerate={
                      lastUserMessage
                        ? () => void onRetryPrompt(lastUserMessage.content)
                        : undefined
                    }
                    onEditUserPrompt={onEditUserPrompt}
                    onFeedback={(id, val) =>
                      setFeedbackMap((prev) => ({ ...prev, [id]: val }))
                    }
                    onExportMarkdown={handleExportMarkdown}
                    onOpenArtifact={
                      artifact && onOpenArtifact
                        ? () => onOpenArtifact(artifact)
                        : undefined
                    }
                  />
                );
              })}

              {!isGenerating && followUps.length > 0 && onSelectFollowUp ? (
                <FollowUpSuggestions
                  suggestions={followUps}
                  disabled={isGenerating}
                  onSelect={onSelectFollowUp}
                />
              ) : null}
            </div>
          )}
        </div>
      </div>

      {showScrollBottom ? (
        <button
          type="button"
          onClick={() => scrollToBottom("smooth")}
          aria-label="Scroll to bottom"
          data-testid="scroll-to-bottom-btn"
          className="nx-glass-pill absolute bottom-4 right-6 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-nx-border-strong px-3 py-1.5 text-[11.5px] font-medium text-nx-text-primary shadow-lg hover:border-nx-accent/60"
        >
          <AnimatedIcon
            name="chevron-down"
            size={13}
            animated={false}
            className="text-nx-accent"
          />
          <span>Latest</span>
        </button>
      ) : null}
    </div>
  );
}
