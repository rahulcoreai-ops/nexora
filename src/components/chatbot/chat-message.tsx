"use client";

import Link from "next/link";
import { NexoraMark } from "@/components/brand/nexora-mark";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import type { ChatMessageItem } from "./chatbot-engine";

interface ChatMessageProps {
  message: ChatMessageItem;
  onNavigateAction: (href: string) => void;
}

export function ChatMessage({ message, onNavigateAction }: ChatMessageProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex items-end justify-end gap-2.5">
        <div className="max-w-[82%] space-y-1 text-right">
          <div className="nx-chatbot-bubble-user inline-block rounded-2xl rounded-br-sm px-3.5 py-2.5 text-left text-[13px] leading-relaxed text-[var(--nx-text-primary)]">
            {message.content}
          </div>
          <p className="pr-1 text-[10px] text-[var(--nx-text-muted)]">
            {message.timestamp}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="mb-5 flex size-7 shrink-0 items-center justify-center rounded-full border border-[rgba(199,243,107,0.28)] bg-[var(--nx-surface-elevated)] text-[var(--nx-accent)]"
        >
          <AnimatedIcon name="user-round" size={14} />
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-[rgba(199,243,107,0.24)] bg-[var(--nx-surface-elevated)]"
      >
        <NexoraMark className="size-4.5" />
      </span>

      <div className="min-w-0 max-w-[86%] space-y-1">
        <div className="nx-chatbot-bubble-assistant rounded-2xl rounded-tl-sm px-3.5 py-3 text-[13px] leading-relaxed text-[var(--nx-text-primary)]">
          <p className="whitespace-pre-line">{message.content}</p>

          {message.action && (
            <div className="mt-3">
              {message.action.href.startsWith("/#") ? (
                <button
                  type="button"
                  onClick={() => onNavigateAction(message.action!.href)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[rgba(199,243,107,0.52)] bg-[rgba(199,243,107,0.08)] px-3.5 py-1.5 text-xs font-medium text-[var(--nx-accent)] transition-colors hover:bg-[rgba(199,243,107,0.16)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nx-accent)]"
                >
                  <span>{message.action.label}</span>
                  <AnimatedIcon name="arrow-up-right" size={13} />
                </button>
              ) : (
                <Link
                  href={message.action.href}
                  onClick={() => onNavigateAction(message.action!.href)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(199,243,107,0.52)] bg-[rgba(199,243,107,0.08)] px-3.5 py-1.5 text-xs font-medium text-[var(--nx-accent)] transition-colors hover:bg-[rgba(199,243,107,0.16)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nx-accent)]"
                >
                  <span>{message.action.label}</span>
                  <AnimatedIcon name="arrow-up-right" size={13} />
                </Link>
              )}
            </div>
          )}
        </div>

        <p className="pl-1 text-[10px] text-[var(--nx-text-muted)]">
          {message.timestamp}
        </p>
      </div>
    </div>
  );
}

export function ChatTypingIndicator() {
  return (
    <div className="flex items-start gap-2.5" role="status" aria-live="polite">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-[rgba(199,243,107,0.24)] bg-[var(--nx-surface-elevated)]"
      >
        <NexoraMark className="size-4.5" />
      </span>
      <div className="nx-chatbot-bubble-assistant inline-flex items-center gap-2 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-xs text-[var(--nx-text-secondary)]">
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="size-1.5 animate-pulse rounded-full bg-[var(--nx-accent)]" />
          <span className="size-1.5 animate-pulse rounded-full bg-[var(--nx-accent)] [animation-delay:150ms]" />
          <span className="size-1.5 animate-pulse rounded-full bg-[var(--nx-accent)] [animation-delay:300ms]" />
        </span>
        <span>NEXORA is thinking...</span>
      </div>
    </div>
  );
}
