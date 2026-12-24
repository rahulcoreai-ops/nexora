"use client";

import type { DemoAttachment } from "@/components/dashboard/chat/chat-types";
import { AnimatedIcon } from "@/components/ui/animated-icon";

interface AttachmentPreviewProps {
  attachments: readonly DemoAttachment[];
  onRemove: (id: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AttachmentPreview({
  attachments,
  onRemove,
}: AttachmentPreviewProps) {
  if (attachments.length === 0) return null;

  return (
    <div
      data-testid="attachment-preview-list"
      className="mb-2.5 flex flex-wrap gap-2"
    >
      {attachments.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-2 rounded-xl border border-nx-border-strong/80 bg-nx-surface/90 px-2.5 py-1.5 text-[11.5px] text-nx-text-primary"
        >
          {item.kind === "image" && item.previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.previewUrl}
              alt={item.name}
              className="size-8 rounded-lg object-cover"
            />
          ) : (
            <span className="flex size-7 items-center justify-center rounded-lg border border-nx-accent/35 bg-nx-accent/10 font-mono text-[9.5px] uppercase text-nx-accent">
              {item.kind === "pdf"
                ? "PDF"
                : item.kind === "code"
                  ? "CODE"
                  : "DOC"}
            </span>
          )}

          <div className="min-w-0">
            <p className="max-w-[140px] truncate font-medium">{item.name}</p>
            <p className="font-mono text-[10px] text-nx-text-muted">
              {formatBytes(item.sizeBytes)}
            </p>
          </div>

          <button
            type="button"
            aria-label={`Remove ${item.name}`}
            onClick={() => onRemove(item.id)}
            className="ml-1 cursor-pointer rounded-md p-0.5 text-nx-text-muted hover:bg-nx-surface-elevated hover:text-nx-text-primary"
          >
            <AnimatedIcon name="x" size={12} animated={false} />
          </button>
        </div>
      ))}
    </div>
  );
}
