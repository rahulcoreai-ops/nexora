"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { NexoraMark } from "@/components/brand/nexora-mark";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { ChatInput } from "./chat-input";
import { ChatMessage, ChatTypingIndicator } from "./chat-message";
import { ChatQuickActions } from "./chat-quick-actions";
import {
  CHAT_QUICK_ACTIONS,
  type ChatMessageItem,
  type ChatQuickAction,
} from "./chatbot-engine";

interface ChatbotPanelProps {
  isExpanded: boolean;
  messages: readonly ChatMessageItem[];
  isTyping: boolean;
  inputValue: string;
  attachmentNotice: boolean;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  onQuickAction: (action: ChatQuickAction) => void;
  onNavigateAction: (href: string) => void;
  onToggleExpand: () => void;
  onClear: () => void;
  onClose: () => void;
  onToggleAttachmentNotice: () => void;
}

export function ChatbotPanel({
  isExpanded,
  messages,
  isTyping,
  inputValue,
  attachmentNotice,
  onInputChange,
  onSubmit,
  onQuickAction,
  onNavigateAction,
  onToggleExpand,
  onClear,
  onClose,
  onToggleAttachmentNotice,
}: ChatbotPanelProps) {
  const prefersReducedMotion = useReducedMotion();
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef(messages.length);

  useEffect(() => {
    if (messages.length > prevCountRef.current || isTyping) {
      scrollEndRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "end",
      });
    }
    prevCountRef.current = messages.length;
  }, [messages.length, isTyping, prefersReducedMotion]);

  const panelSizeClass = isExpanded
    ? "inset-x-3 bottom-3 top-[74px] sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[min(740px,calc(100dvh-132px))] sm:w-[min(700px,calc(100vw-48px))]"
    : "inset-x-3 bottom-3 top-[74px] sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[min(680px,calc(100dvh-132px))] sm:w-[min(575px,calc(100vw-48px))]";

  return (
    <motion.section
      id="nexora-chatbot-panel"
      role="dialog"
      aria-label="NEXORA Assistant"
      initial={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 0, y: 18, scale: 0.96 }
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, y: 14, scale: 0.96 }
      }
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      className={`nx-chatbot-panel fixed z-50 flex flex-col overflow-hidden rounded-[24px] ${panelSizeClass}`}
    >
      {/* Header */}
      <header className="nx-chatbot-header relative flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[rgba(199,243,107,0.28)] bg-[var(--nx-surface-elevated)] shadow-[0_0_20px_rgba(199,243,107,0.12)]">
            <NexoraMark className="size-6" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-[14.5px] font-semibold tracking-tight text-[var(--nx-text-primary)]">
                NEXORA Assistant
              </h2>
              <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--nx-accent)] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[var(--nx-bg)]">
                AI
              </span>
            </div>
            <p className="truncate text-[11.5px] text-[var(--nx-text-secondary)]">
              Your AI guide for workspace, academy &amp; more
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear conversation"
              title="Clear conversation"
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-[var(--nx-border)] bg-[var(--nx-surface-elevated)]/70 text-[var(--nx-text-secondary)] transition-colors hover:border-[rgba(199,243,107,0.4)] hover:text-[var(--nx-text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nx-accent)]"
            >
              <AnimatedIcon name="trash-2" size={14} />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={isExpanded ? "Collapse assistant" : "Expand assistant"}
            title={isExpanded ? "Collapse" : "Expand"}
            className="hidden size-8 cursor-pointer items-center justify-center rounded-full border border-[var(--nx-border)] bg-[var(--nx-surface-elevated)]/70 text-[var(--nx-text-secondary)] transition-colors hover:border-[rgba(199,243,107,0.4)] hover:text-[var(--nx-text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nx-accent)] sm:flex"
          >
            <AnimatedIcon
              name={isExpanded ? "minimize-2" : "maximize-2"}
              size={14}
            />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            title="Close"
            className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-[var(--nx-border)] bg-[var(--nx-surface-elevated)]/70 text-[var(--nx-text-secondary)] transition-colors hover:border-[rgba(199,243,107,0.4)] hover:text-[var(--nx-text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nx-accent)]"
          >
            <AnimatedIcon name="x" size={15} />
          </button>
        </div>
      </header>

      {/* Subtle luminous hairline wave divider */}
      <div aria-hidden="true" className="relative w-full shrink-0">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[rgba(199,243,107,0.42)] to-transparent" />
        <div className="pointer-events-none h-4 w-full bg-[radial-gradient(ellipse_65%_100%_at_50%_0%,rgba(199,243,107,0.12),transparent_72%)]" />
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5">
        {/* Welcome & Quick Actions */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <h3 className="text-[17px] font-semibold tracking-tight text-[var(--nx-text-primary)]">
              Hi, I&apos;m NEXORA 👋
            </h3>
            <p className="text-[13px] leading-relaxed text-[var(--nx-text-secondary)]">
              Ask me anything about NEXORA — features, learning tracks, pricing,
              or how to get started.
            </p>
          </div>

          <ChatQuickActions
            actions={CHAT_QUICK_ACTIONS}
            disabled={isTyping}
            onSelect={onQuickAction}
          />
        </div>

        {/* Conversation Thread */}
        {messages.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="h-px flex-1 bg-[var(--nx-border)]" />
              <span className="rounded-full border border-[var(--nx-border)] bg-[var(--nx-surface-elevated)]/80 px-2.5 py-0.5 text-[10.5px] font-medium text-[var(--nx-text-muted)]">
                Today
              </span>
              <span className="h-px flex-1 bg-[var(--nx-border)]" />
            </div>

            <div className="space-y-4">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  onNavigateAction={onNavigateAction}
                />
              ))}

              {isTyping && <ChatTypingIndicator />}
            </div>
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Bottom Input */}
      <div className="border-t border-[var(--nx-border)]/70 bg-[var(--nx-surface)]/45 px-4 py-3 sm:px-5 sm:py-3.5">
        <ChatInput
          value={inputValue}
          disabled={isTyping}
          attachmentNotice={attachmentNotice}
          onChange={onInputChange}
          onSubmit={onSubmit}
          onToggleAttachmentNotice={onToggleAttachmentNotice}
        />
      </div>
    </motion.section>
  );
}
