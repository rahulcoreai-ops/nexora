"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import type {
  DemoArtifact,
  GenerativeMessagePayload,
  ThinkingTrace,
} from "@/components/dashboard/chat/chat-types";
import { ChatScrollNavigation } from "@/components/dashboard/chat/chat-scroll-navigation";
import { ConversationMessage } from "@/components/dashboard/chat/conversation-message";
import { FollowUpSuggestions } from "@/components/dashboard/chat/follow-up-suggestions";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import type { ConversationRecord } from "@/lib/dashboard/types";
import { Badge } from "@/ui/components/Badge";
import { Tooltip } from "@/ui/components/Tooltip";

interface ConversationThreadProps {
  conversation: ConversationRecord;
  isGenerating: boolean;
  streamingMessageId?: string | null;
  thinkingByMessageId?: Record<string, ThinkingTrace>;
  artifactByMessageId?: Record<string, DemoArtifact>;
  generativeByMessageId?: Record<string, GenerativeMessagePayload>;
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
  generativeByMessageId = {},
  followUps = [],
  onRetryPrompt,
  onEditUserPrompt,
  onSelectFollowUp,
  onOpenArtifact,
}: ConversationThreadProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const scrollRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  const rafRef = useRef<number | null>(null);
  const prevMsgCountRef = useRef(conversation.messages.length);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, "up" | "down">>({});
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const lastUserMessage = [...conversation.messages]
    .reverse()
    .find((m) => m.role === "user");

  const getScrollBehavior = useCallback(
    (): ScrollBehavior => (prefersReducedMotion ? "auto" : "smooth"),
    [prefersReducedMotion],
  );

  const scrollToTop = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: 0, behavior: getScrollBehavior() });
  }, [getScrollBehavior]);

  const scrollToBottom = useCallback(
    (behavior?: ScrollBehavior) => {
      const el = scrollRef.current;
      if (!el) return;
      isNearBottomRef.current = true;
      setUnreadCount(0);
      setShowScrollBottom(false);
      el.scrollTo({
        top: el.scrollHeight,
        behavior: behavior ?? getScrollBehavior(),
      });
    },
    [getScrollBehavior],
  );

  // Follow streaming or new messages ONLY when user is near bottom
  useEffect(() => {
    const el = scrollRef.current;
    const prevCount = prevMsgCountRef.current;
    const nextCount = conversation.messages.length;
    prevMsgCountRef.current = nextCount;

    if (nextCount > prevCount) {
      const newMessages = conversation.messages.slice(prevCount);
      const hasNewAssistant = newMessages.some((m) => m.role === "assistant");
      const hasNewUser = newMessages.some((m) => m.role === "user");

      if (hasNewUser) {
        // User just sent a prompt: follow to bottom
        isNearBottomRef.current = true;
        if (el) el.scrollTop = el.scrollHeight;
        requestAnimationFrame(() => setUnreadCount(0));
        return;
      }

      if (hasNewAssistant && !isNearBottomRef.current) {
        const added = newMessages.filter((m) => m.role === "assistant").length;
        requestAnimationFrame(() => setUnreadCount((c) => c + added));
        return;
      }
    }

    if (el && isNearBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [conversation.messages, isGenerating, streamingMessageId]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleScroll = () => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const el = scrollRef.current;
      if (!el) return;
      const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
      const nearBottom = distanceFromBottom <= 120;
      isNearBottomRef.current = nearBottom;

      const nextShowTop = el.scrollTop > 180;
      const nextShowBottom = !nearBottom;

      setShowScrollTop((prev) => (prev === nextShowTop ? prev : nextShowTop));
      setShowScrollBottom((prev) =>
        prev === nextShowBottom ? prev : nextShowBottom,
      );
      if (nearBottom) {
        setUnreadCount((prev) => (prev === 0 ? prev : 0));
      }
    });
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
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-nx-border/65 pb-3">
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-heading text-base font-semibold text-nx-text-primary">
                {conversation.title}
              </h1>
              {conversation.messages.length > 0 && conversation.publicChatId ? (
                <div className="mt-1 flex items-center gap-1.5">
                  <Badge
                    variant="muted"
                    size="sm"
                    className="h-5 gap-1.5 whitespace-nowrap border border-nx-border/75 bg-nx-surface/70 px-2 font-mono text-[10.5px] font-normal text-nx-text-secondary"
                  >
                    <span className="shrink-0 whitespace-nowrap text-nx-text-muted">
                      Chat ID
                    </span>
                    <span
                      data-testid="conversation-public-chat-id"
                      className="max-w-[132px] truncate text-nx-text-primary sm:max-w-[300px]"
                    >
                      {conversation.publicChatId}
                    </span>
                  </Badge>

                  <Tooltip
                    content={
                      copiedId === "chat-id"
                        ? "Copied"
                        : "Copy conversation ID"
                    }
                    position="bottom"
                  >
                    <button
                      type="button"
                      data-testid="copy-chat-id-btn"
                      aria-label="Copy conversation ID"
                      onClick={() =>
                        void handleCopy("chat-id", conversation.publicChatId)
                      }
                      className="inline-flex size-5 cursor-pointer items-center justify-center rounded-md border border-nx-border/70 bg-nx-surface/70 text-nx-text-secondary transition-colors hover:border-nx-accent/55 hover:text-nx-accent focus-visible:outline-2 focus-visible:outline-nx-accent"
                    >
                      <AnimatedIcon
                        name={copiedId === "chat-id" ? "check" : "copy"}
                        size={11}
                        animated={false}
                      />
                    </button>
                  </Tooltip>
                </div>
              ) : null}
            </div>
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
                    conversationPublicChatId={conversation.publicChatId}
                    conversationTitle={conversation.title}
                    isStreaming={streamingMessageId === msg.id}
                    thinkingTrace={thinkingByMessageId[msg.id]}
                    artifact={artifact}
                    generative={generativeByMessageId[msg.id]}
                    isGenerating={isGenerating}
                    isCopied={copiedId === msg.id}
                    feedback={feedbackMap[msg.id]}
                    onCopy={(id, content) => void handleCopy(id, content)}
                    onRegenerate={
                      lastUserMessage
                        ? () => {
                            if (onEditUserPrompt) {
                              onEditUserPrompt(
                                lastUserMessage.id,
                                lastUserMessage.content,
                              );
                            } else {
                              void onRetryPrompt(lastUserMessage.content);
                            }
                          }
                        : undefined
                    }
                    onEditUserPrompt={onEditUserPrompt}
                    onSelectPrompt={onSelectFollowUp}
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

      <ChatScrollNavigation
        showScrollTop={showScrollTop}
        showScrollBottom={showScrollBottom}
        unreadCount={unreadCount}
        onScrollToTop={scrollToTop}
        onScrollToBottom={() => scrollToBottom()}
      />
    </div>
  );
}
