"use client";

import type { FormEvent, KeyboardEvent } from "react";
import { AnimatedIcon } from "@/components/ui/animated-icon";

interface ChatInputProps {
  value: string;
  disabled?: boolean;
  attachmentNotice: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onToggleAttachmentNotice: () => void;
}

export function ChatInput({
  value,
  disabled = false,
  attachmentNotice,
  onChange,
  onSubmit,
  onToggleAttachmentNotice,
}: ChatInputProps) {
  const canSend = value.trim().length > 0 && !disabled;

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) return;
    onSubmit();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (canSend) {
        onSubmit();
      }
    }
  }

  return (
    <div className="space-y-1.5">
      {attachmentNotice && (
        <p
          role="status"
          className="px-2 text-[11px] text-[var(--nx-text-secondary)]"
        >
          Attachments are not yet enabled in preview.
        </p>
      )}

      <form
        onSubmit={handleFormSubmit}
        className="flex items-end gap-2 rounded-2xl border border-[var(--nx-border)] bg-[var(--nx-surface-elevated)]/85 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] focus-within:border-[rgba(199,243,107,0.48)]"
      >
        <button
          type="button"
          onClick={onToggleAttachmentNotice}
          aria-label="Attachment info"
          title="Attachment info"
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[var(--nx-text-muted)] transition-colors hover:bg-[rgba(199,243,107,0.08)] hover:text-[var(--nx-text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nx-accent)]"
        >
          <AnimatedIcon name="paperclip" size={16} />
        </button>

        <textarea
          rows={1}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask something..."
          aria-label="Ask NEXORA something"
          className="max-h-24 min-h-9 flex-1 resize-none bg-transparent py-2 text-[13px] leading-5 text-[var(--nx-text-primary)] placeholder:text-[var(--nx-text-muted)] focus:outline-none"
        />

        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[var(--nx-accent)] text-[var(--nx-bg)] shadow-[0_0_16px_rgba(199,243,107,0.28)] transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nx-accent)]"
        >
          <AnimatedIcon name="send" size={16} />
        </button>
      </form>
    </div>
  );
}
