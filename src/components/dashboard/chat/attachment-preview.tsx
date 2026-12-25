"use client";

import { useEffect, useState } from "react";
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
  const [lightboxItem, setLightboxItem] = useState<DemoAttachment | null>(null);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxItem(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightboxItem]);

  if (attachments.length === 0) return null;

  return (
    <>
      <div
        data-testid="attachment-preview-list"
        className="mb-2.5 flex flex-wrap gap-2"
      >
        {attachments.map((item) => {
          const isFailed = item.status === "failed";
          const isPending = item.status === "pending";
          return (
            <div
              key={item.id}
              data-testid={`attachment-chip-${item.id}`}
              className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-[11.5px] text-nx-text-primary ${
                isFailed
                  ? "border-red-400/50 bg-red-500/10"
                  : "border-nx-border-strong/80 bg-nx-surface/90"
              }`}
            >
              {item.kind === "image" && item.previewUrl && !isFailed ? (
                <button
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  aria-label={`Preview ${item.name}`}
                  className="cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-nx-accent"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.previewUrl}
                    alt={item.name}
                    className="size-8 rounded-lg object-cover"
                  />
                </button>
              ) : (
                <span
                  className={`flex size-7 items-center justify-center rounded-lg border font-mono text-[9.5px] uppercase ${
                    isFailed
                      ? "border-red-400/50 bg-red-500/15 text-red-400"
                      : "border-nx-accent/35 bg-nx-accent/10 text-nx-accent"
                  }`}
                >
                  {isFailed
                    ? "ERR"
                    : item.kind === "pdf"
                      ? "PDF"
                      : item.kind === "code"
                        ? "CODE"
                        : "DOC"}
                </span>
              )}

              <div className="min-w-0">
                <p className="max-w-[145px] truncate font-medium">{item.name}</p>
                <p className="font-mono text-[10px] text-nx-text-muted">
                  {isFailed
                    ? item.errorMessage ?? "Unsupported file"
                    : isPending
                      ? "Preparing preview…"
                      : `${formatBytes(item.sizeBytes)} · Local preview`}
                </p>
              </div>

              <button
                type="button"
                aria-label={`Remove ${item.name}`}
                onClick={() => onRemove(item.id)}
                className="ml-1 cursor-pointer rounded-md p-0.5 text-nx-text-muted hover:bg-nx-surface-elevated hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
              >
                <AnimatedIcon name="x" size={12} animated={false} />
              </button>
            </div>
          );
        })}
      </div>

      {lightboxItem?.previewUrl ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Image attachment preview: ${lightboxItem.name}`}
          data-testid="attachment-lightbox"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxItem(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <div className="nx-auth-card-glass w-full max-w-xl rounded-2xl p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="truncate text-[13px] font-semibold text-nx-text-primary">
                {lightboxItem.name}
              </span>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close attachment preview"
                className="cursor-pointer rounded-lg p-1 text-nx-text-secondary hover:text-nx-text-primary"
              >
                <AnimatedIcon name="x" size={15} animated={false} />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxItem.previewUrl}
              alt={lightboxItem.name}
              className="max-h-[65dvh] w-full rounded-xl border border-nx-border/70 object-contain"
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
