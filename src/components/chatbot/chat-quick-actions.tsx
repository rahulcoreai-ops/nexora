"use client";

import { AnimatedIcon } from "@/components/ui/animated-icon";
import type { ChatQuickAction } from "./chatbot-engine";

interface ChatQuickActionsProps {
  actions: readonly ChatQuickAction[];
  disabled?: boolean;
  onSelect: (action: ChatQuickAction) => void;
}

export function ChatQuickActions({
  actions,
  disabled = false,
  onSelect,
}: ChatQuickActionsProps) {
  return (
    <div
      className="grid grid-cols-2 gap-2 sm:grid-cols-3"
      role="group"
      aria-label="Suggested NEXORA topics"
    >
      {actions.map((action) => (
        <button
          key={action.id}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(action)}
          className="group flex min-h-9 cursor-pointer items-center gap-2 rounded-full border border-[var(--nx-border)] bg-[var(--nx-surface-elevated)]/75 px-3 py-1.5 text-left text-[11.5px] font-medium text-[var(--nx-text-primary)] transition-all hover:border-[rgba(199,243,107,0.42)] hover:bg-[var(--nx-surface-elevated)] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nx-accent)]"
        >
          <AnimatedIcon
            name={action.icon}
            size={13}
            className="shrink-0 text-[var(--nx-accent)] transition-transform group-hover:scale-110"
          />
          <span className="truncate">{action.label}</span>
        </button>
      ))}
    </div>
  );
}
