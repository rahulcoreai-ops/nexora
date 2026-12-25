"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useReducedMotion } from "motion/react";

interface ChatScrollNavigationProps {
  showScrollTop: boolean;
  showScrollBottom: boolean;
  unreadCount: number;
  onScrollToTop: () => void;
  onScrollToBottom: () => void;
}

export function ChatScrollNavigation({
  showScrollTop,
  showScrollBottom,
  unreadCount,
  onScrollToTop,
  onScrollToBottom,
}: ChatScrollNavigationProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  if (!showScrollTop && !showScrollBottom && unreadCount === 0) {
    return null;
  }

  return (
    <div
      data-testid="chat-scroll-navigation"
      className="pointer-events-none absolute bottom-3 right-4 z-20 flex flex-col items-end gap-2 pb-[env(safe-area-inset-bottom)] sm:bottom-4 sm:right-6"
    >
      {unreadCount > 0 && showScrollBottom ? (
        <button
          type="button"
          onClick={onScrollToBottom}
          aria-label={`Jump to ${unreadCount} new assistant message${unreadCount > 1 ? "s" : ""}`}
          data-testid="new-message-indicator"
          className={`pointer-events-auto inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-nx-accent/55 bg-nx-surface/95 px-3 py-1 text-[11.5px] font-medium text-nx-text-primary shadow-lg backdrop-blur-md hover:border-nx-accent focus-visible:outline-2 focus-visible:outline-nx-accent ${
            prefersReducedMotion ? "" : "transition-transform duration-150"
          }`}
        >
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-nx-accent"
          />
          <span>
            {unreadCount > 1 ? `${unreadCount} new messages` : "New message"}
          </span>
          <ArrowDown className="size-3.5 text-nx-accent" />
        </button>
      ) : null}

      <div className="flex flex-col gap-1.5">
        {showScrollTop ? (
          <button
            type="button"
            onClick={onScrollToTop}
            aria-label="Scroll to top"
            data-testid="scroll-to-top-btn"
            className="pointer-events-auto inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-nx-border-strong/85 bg-nx-surface/90 text-nx-text-secondary shadow-md backdrop-blur-md transition-colors hover:border-nx-accent/60 hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
          >
            <ArrowUp className="size-4" />
          </button>
        ) : null}

        {showScrollBottom ? (
          <button
            type="button"
            onClick={onScrollToBottom}
            aria-label="Scroll to latest message"
            data-testid="scroll-to-bottom-btn"
            className="pointer-events-auto inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-nx-border-strong/85 bg-nx-surface/90 text-nx-accent shadow-md backdrop-blur-md transition-colors hover:border-nx-accent/60 hover:bg-nx-surface focus-visible:outline-2 focus-visible:outline-nx-accent"
          >
            <ArrowDown className="size-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
