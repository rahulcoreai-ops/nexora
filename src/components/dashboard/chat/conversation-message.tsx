"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { NexoraMark } from "@/components/brand/nexora-mark";
import type {
  DemoArtifact,
  GenerativeMessagePayload,
  ThinkingTrace,
} from "@/components/dashboard/chat/chat-types";
import { GenerativeResponseRenderer } from "@/components/dashboard/chat/generative-response-renderer";
import { GenerationErrorState } from "@/components/dashboard/chat/generation-error-state";
import { MarkdownRenderer } from "@/components/dashboard/chat/markdown-renderer";
import { MessageActions } from "@/components/dashboard/chat/message-actions";
import { ThinkingPanel } from "@/components/dashboard/chat/thinking-panel";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { Tooltip } from "@/ui/components/Tooltip";
import type { ChatMessage } from "@/lib/dashboard/types";

interface ConversationMessageProps {
  message: ChatMessage;
  conversationPublicChatId?: string;
  conversationTitle?: string;
  isStreaming?: boolean;
  thinkingTrace?: ThinkingTrace;
  artifact?: DemoArtifact | null;
  generative?: GenerativeMessagePayload;
  isGenerating: boolean;
  isCopied: boolean;
  feedback?: "up" | "down";
  onCopy: (id: string, content: string) => void;
  onRegenerate?: () => void;
  onEditUserPrompt?: (messageId: string, nextContent: string) => void;
  onSelectPrompt?: (prompt: string) => void;
  onFeedback: (id: string, value: "up" | "down") => void;
  onExportMarkdown: () => void;
  onOpenArtifact?: () => void;
}

const LONG_RESPONSE_THRESHOLD = 900;

export function ConversationMessage({
  message,
  conversationPublicChatId,
  conversationTitle,
  isStreaming = false,
  thinkingTrace,
  artifact = null,
  generative,
  isGenerating,
  isCopied,
  feedback,
  onCopy,
  onRegenerate,
  onEditUserPrompt,
  onSelectPrompt,
  onFeedback,
  onExportMarkdown,
  onOpenArtifact,
}: ConversationMessageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [editing, setEditing] = useState(false);
  const [editDraft, setEditDraft] = useState(message.content);
  const [expanded, setExpanded] = useState(true);
  const [shared, setShared] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target as Node)
      ) {
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleSaveEdit = () => {
    const clean = editDraft.trim();
    if (clean && onEditUserPrompt) {
      onEditUserPrompt(message.id, clean);
    }
    setEditing(false);
  };

  const handleShare = async () => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const shareUrl =
      origin && conversationPublicChatId
        ? `${origin}/dashboard/chat/${conversationPublicChatId}`
        : "";
    const shareText = shareUrl
      ? `${message.content}\n\n— NEXORA Conversation (${shareUrl})`
      : message.content;

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: conversationTitle ?? "NEXORA Prompt",
          text: message.content,
          ...(shareUrl ? { url: shareUrl } : {}),
        });
        setShared(true);
        setTimeout(() => setShared(false), 1800);
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
      }
    }

    try {
      await navigator.clipboard?.writeText(shareText);
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  const isUser = message.role === "user";
  const isLongResponse =
    !isUser && message.content.length > LONG_RESPONSE_THRESHOLD;
  const displayContent =
    isLongResponse && !expanded
      ? `${message.content.slice(0, 420)}…`
      : message.content;

  return (
    <motion.div
      data-testid={`chat-message-${message.id}`}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.16, ease: [0.22, 1, 0.36, 1] }
      }
      className={`group flex ${isUser ? "justify-end" : "justify-start gap-3.5"}`}
    >
      {!isUser ? (
        <span className="mt-1 inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-nx-border-strong/75 bg-nx-surface/90">
          <NexoraMark className="size-3.5" />
        </span>
      ) : null}

      <div
        className={
          isUser
            ? "max-w-[78%] rounded-2xl border border-nx-border/75 bg-nx-surface/90 px-4 py-2.5 text-[14px] leading-[1.6] text-nx-text-primary shadow-xs sm:max-w-[68%]"
            : "min-w-0 flex-1 max-w-[740px] py-0.5 text-[14.5px] leading-[1.7] text-nx-text-primary"
        }
      >
        {!isUser && thinkingTrace ? (
          <ThinkingPanel trace={thinkingTrace} onRetry={onRegenerate} />
        ) : null}

        {!isUser && generative?.toolExecution ? (
          <GenerativeResponseRenderer
            generative={{ toolExecution: generative.toolExecution }}
            isStreaming={false}
          />
        ) : null}

        {isUser && editing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveEdit();
            }}
            className="space-y-2.5"
          >
            <textarea
              autoFocus
              rows={3}
              value={editDraft}
              onChange={(e) => setEditDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSaveEdit();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  setEditDraft(message.content);
                  setEditing(false);
                }
              }}
              aria-label="Edit prompt"
              className="w-full resize-y rounded-xl border border-nx-border-strong bg-nx-bg px-3 py-2 text-[13.5px] leading-relaxed text-nx-text-primary focus:border-nx-accent focus:outline-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditDraft(message.content);
                  setEditing(false);
                }}
                className="cursor-pointer rounded-full border border-nx-border-strong px-3 py-1 text-[11px] text-nx-text-secondary transition-colors hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!editDraft.trim() || isGenerating}
                className="cursor-pointer rounded-full bg-nx-accent px-3 py-1 text-[11px] font-semibold text-nx-accent-contrast transition-opacity disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-nx-accent"
              >
                Save & Resend
              </button>
            </div>
          </form>
        ) : isUser ? (
          <div className="relative">
            <p className="whitespace-pre-wrap">{message.content}</p>
            <div
              data-testid={`user-message-actions-${message.id}`}
              className={`mt-1.5 hidden items-center justify-end gap-1 sm:flex opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 ${
                prefersReducedMotion
                  ? ""
                  : "translate-y-0.5 transition-all duration-150 group-hover:translate-y-0 group-focus-within:translate-y-0"
              }`}
            >
              <Tooltip content={isCopied ? "Copied" : "Copy"} position="bottom">
                <button
                  type="button"
                  aria-label="Copy message"
                  onClick={() => onCopy(message.id, message.content)}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-nx-text-muted transition-colors hover:bg-nx-surface-elevated hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
                >
                  <AnimatedIcon
                    name={isCopied ? "check" : "copy"}
                    size={12}
                    animated={false}
                  />
                </button>
              </Tooltip>

              <Tooltip
                content={shared ? "Copied link & prompt" : "Share"}
                position="bottom"
              >
                <button
                  type="button"
                  aria-label="Share message"
                  onClick={() => void handleShare()}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-nx-text-muted transition-colors hover:bg-nx-surface-elevated hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
                >
                  <AnimatedIcon
                    name={shared ? "check" : "share"}
                    size={12}
                    animated={false}
                  />
                </button>
              </Tooltip>

              {onEditUserPrompt ? (
                <Tooltip content="Edit" position="bottom">
                  <button
                    type="button"
                    disabled={isGenerating}
                    aria-label="Edit message"
                    onClick={() => {
                      setEditDraft(message.content);
                      setEditing(true);
                    }}
                    className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-nx-text-muted transition-colors hover:bg-nx-surface-elevated hover:text-nx-accent disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-nx-accent"
                  >
                    <AnimatedIcon name="pencil" size={12} animated={false} />
                  </button>
                </Tooltip>
              ) : null}
            </div>

            <div
              ref={mobileMenuRef}
              className="relative mt-1 flex justify-end sm:hidden"
            >
              <button
                type="button"
                data-testid={`user-message-mobile-menu-btn-${message.id}`}
                aria-label="Message actions"
                aria-haspopup="menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-nx-border/60 bg-nx-bg/50 text-nx-text-secondary hover:border-nx-border-strong hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
              >
                <AnimatedIcon name="ellipsis" size={13} animated={false} />
              </button>

              {mobileMenuOpen ? (
                <div
                  role="menu"
                  data-testid={`user-message-mobile-menu-${message.id}`}
                  className="absolute right-0 top-8 z-30 min-w-[136px] rounded-xl border border-nx-border-strong/85 bg-nx-surface/95 p-1 shadow-lg backdrop-blur-xl"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onCopy(message.id, message.content);
                      setMobileMenuOpen(false);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-nx-text-primary hover:bg-nx-surface-elevated"
                  >
                    <AnimatedIcon
                      name={isCopied ? "check" : "copy"}
                      size={12}
                      animated={false}
                    />
                    <span>{isCopied ? "Copied" : "Copy"}</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      void handleShare();
                      setMobileMenuOpen(false);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-nx-text-primary hover:bg-nx-surface-elevated"
                  >
                    <AnimatedIcon
                      name={shared ? "check" : "share"}
                      size={12}
                      animated={false}
                    />
                    <span>{shared ? "Shared" : "Share"}</span>
                  </button>
                  {onEditUserPrompt ? (
                    <button
                      type="button"
                      role="menuitem"
                      disabled={isGenerating}
                      onClick={() => {
                        setEditDraft(message.content);
                        setEditing(true);
                        setMobileMenuOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-nx-text-primary hover:bg-nx-surface-elevated disabled:opacity-50"
                    >
                      <AnimatedIcon name="pencil" size={12} animated={false} />
                      <span>Edit</span>
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <MarkdownRenderer content={displayContent} isStreaming={isStreaming} />
        )}

        {!isUser && message.status === "failed" ? (
          <GenerationErrorState
            kind="failed"
            isGenerating={isGenerating}
            onRetry={onRegenerate}
          />
        ) : !isUser && message.status === "stopped" ? (
          <GenerationErrorState
            kind="cancelled"
            isGenerating={isGenerating}
            onRetry={onRegenerate}
          />
        ) : !isUser && !isStreaming && !message.content.trim() ? (
          <GenerationErrorState
            kind="empty"
            isGenerating={isGenerating}
            onRetry={onRegenerate}
          />
        ) : null}

        {!isUser && !isStreaming && generative ? (
          <GenerativeResponseRenderer
            generative={{
              ...generative,
              toolExecution: undefined,
            }}
            isStreaming={isStreaming}
            isGenerating={isGenerating}
            onSelectPrompt={onSelectPrompt}
          />
        ) : null}

        {!isUser && !isStreaming ? (
          <MessageActions
            messageId={message.id}
            isCopied={isCopied}
            feedback={feedback}
            isGenerating={isGenerating}
            isLongResponse={isLongResponse}
            isExpanded={expanded}
            hasArtifact={Boolean(artifact)}
            onCopy={() => onCopy(message.id, message.content)}
            onRegenerate={onRegenerate}
            onFeedback={(val) => onFeedback(message.id, val)}
            onExportMarkdown={onExportMarkdown}
            onToggleExpand={() => setExpanded((v) => !v)}
            onOpenArtifact={onOpenArtifact}
          />
        ) : null}
      </div>
    </motion.div>
  );
}
