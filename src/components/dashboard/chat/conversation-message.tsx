"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { NexoraMark } from "@/components/brand/nexora-mark";
import type {
  DemoArtifact,
  ThinkingTrace,
} from "@/components/dashboard/chat/chat-types";
import { MarkdownRenderer } from "@/components/dashboard/chat/markdown-renderer";
import { MessageActions } from "@/components/dashboard/chat/message-actions";
import { ThinkingPanel } from "@/components/dashboard/chat/thinking-panel";
import type { ChatMessage } from "@/lib/dashboard/types";

interface ConversationMessageProps {
  message: ChatMessage;
  isStreaming?: boolean;
  thinkingTrace?: ThinkingTrace;
  artifact?: DemoArtifact | null;
  isGenerating: boolean;
  isCopied: boolean;
  feedback?: "up" | "down";
  onCopy: (id: string, content: string) => void;
  onRegenerate?: () => void;
  onEditUserPrompt?: (messageId: string, nextContent: string) => void;
  onFeedback: (id: string, value: "up" | "down") => void;
  onExportMarkdown: () => void;
  onOpenArtifact?: () => void;
}

const LONG_RESPONSE_THRESHOLD = 900;

export function ConversationMessage({
  message,
  isStreaming = false,
  thinkingTrace,
  artifact = null,
  isGenerating,
  isCopied,
  feedback,
  onCopy,
  onRegenerate,
  onEditUserPrompt,
  onFeedback,
  onExportMarkdown,
  onOpenArtifact,
}: ConversationMessageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [editing, setEditing] = useState(false);
  const [editDraft, setEditDraft] = useState(message.content);
  const [expanded, setExpanded] = useState(true);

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
      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
      }
      className={`flex ${isUser ? "justify-end" : "justify-start gap-3"}`}
    >
      {!isUser ? (
        <span className="mt-1 inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-nx-accent/35 bg-nx-surface-elevated">
          <NexoraMark className="size-4" />
        </span>
      ) : null}

      <div
        className={`max-w-[88%] rounded-2xl px-4 py-3 text-[13.5px] leading-[1.6] ${
          isUser
            ? "border border-nx-accent/35 bg-nx-accent/15 text-nx-text-primary"
            : "nx-auth-card-glass w-full text-nx-text-primary sm:max-w-[85%]"
        }`}
      >
        {!isUser && thinkingTrace ? (
          <ThinkingPanel trace={thinkingTrace} onRetry={onRegenerate} />
        ) : null}

        {isUser && editing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = editDraft.trim();
              if (clean && onEditUserPrompt) {
                onEditUserPrompt(message.id, clean);
              }
              setEditing(false);
            }}
            className="space-y-2"
          >
            <textarea
              rows={2}
              value={editDraft}
              onChange={(e) => setEditDraft(e.target.value)}
              aria-label="Edit prompt"
              className="w-full rounded-xl border border-nx-border-strong bg-nx-bg px-3 py-2 text-[13px] text-nx-text-primary focus:border-nx-accent focus:outline-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditDraft(message.content);
                  setEditing(false);
                }}
                className="cursor-pointer rounded-full border border-nx-border-strong px-3 py-1 text-[11px] text-nx-text-secondary hover:text-nx-text-primary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-nx-accent px-3 py-1 text-[11px] font-semibold text-nx-accent-contrast"
              >
                Save & Resend
              </button>
            </div>
          </form>
        ) : isUser ? (
          <div>
            <p className="whitespace-pre-wrap">{message.content}</p>
            {onEditUserPrompt ? (
              <div className="mt-1.5 flex justify-end">
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => {
                    setEditDraft(message.content);
                    setEditing(true);
                  }}
                  className="cursor-pointer text-[10.5px] text-nx-text-secondary hover:text-nx-accent disabled:opacity-50"
                >
                  Edit prompt
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <MarkdownRenderer content={displayContent} isStreaming={isStreaming} />
        )}

        {message.status === "stopped" ? (
          <p className="mt-2 font-mono text-[10.5px] text-nx-text-muted">
            Generation stopped by user.
          </p>
        ) : null}

        {message.status === "backend-unconfigured" && !isStreaming ? (
          <p className="mt-2 font-mono text-[10.5px] text-nx-accent">
            Frontend Demo Mode: Simulated response (no live AI provider connected).
          </p>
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
