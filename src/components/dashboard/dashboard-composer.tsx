"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AttachmentPreview } from "@/components/dashboard/chat/attachment-preview";
import {
  CHAT_TOOL_OPTIONS,
  type ChatToolId,
  type DemoAttachment,
} from "@/components/dashboard/chat/chat-types";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { DASHBOARD_MODELS } from "@/lib/dashboard/types";

interface DashboardComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (
    prompt: string,
    options?: { toolId: ChatToolId | null; attachments: DemoAttachment[] },
  ) => Promise<void>;
  isGenerating: boolean;
  onStopGeneration: () => void;
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
  selectedToolId?: ChatToolId | null;
  onSelectTool?: (toolId: ChatToolId | null) => void;
}

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const SUPPORTED_ATTACHMENT_EXT_RE =
  /\.(png|jpe?g|webp|gif|svg|pdf|txt|md|csv|json|ts|tsx|js|jsx|py|sql|html|css|docx)$/i;

function classifyAttachment(file: File): DemoAttachment["kind"] {
  if (file.type.startsWith("image/")) return "image";
  if (file.type === "application/pdf" || file.name.endsWith(".pdf")) return "pdf";
  if (/\.(ts|tsx|js|jsx|py|json|css|html|md|sql)$/i.test(file.name)) {
    return "code";
  }
  return "document";
}

function isSupportedAttachment(file: File): boolean {
  if (file.type.startsWith("image/") || file.type === "application/pdf" || file.type.startsWith("text/")) {
    return true;
  }
  return SUPPORTED_ATTACHMENT_EXT_RE.test(file.name);
}

export function DashboardComposer({
  value,
  onChange,
  onSubmit,
  isGenerating,
  onStopGeneration,
  selectedModelId,
  onSelectModel,
  selectedToolId = null,
  onSelectTool,
}: DashboardComposerProps) {
  const composerRootRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachments, setAttachments] = useState<DemoAttachment[]>([]);
  const [toolMenuOpen, setToolMenuOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const processIncomingFiles = (files: File[]) => {
    if (files.length === 0) return;
    const next: DemoAttachment[] = files.map((file, idx) => {
      const kind = classifyAttachment(file);
      const id = `att-${Date.now()}-${idx}`;
      if (!isSupportedAttachment(file)) {
        return {
          id,
          name: file.name,
          mimeType: file.type || "application/octet-stream",
          sizeBytes: file.size,
          kind,
          status: "failed",
          errorMessage: "Unsupported file type",
        };
      }
      if (file.size > MAX_ATTACHMENT_BYTES) {
        return {
          id,
          name: file.name,
          mimeType: file.type || "application/octet-stream",
          sizeBytes: file.size,
          kind,
          status: "failed",
          errorMessage: "Exceeds 10 MB limit",
        };
      }
      return {
        id,
        name: file.name,
        mimeType: file.type || "application/octet-stream",
        sizeBytes: file.size,
        kind,
        status: "pending",
        previewUrl:
          kind === "image" && typeof URL.createObjectURL === "function"
            ? URL.createObjectURL(file)
            : undefined,
      };
    });

    setAttachments((prev) => [...prev, ...next]);
    const readyIds = new Set(
      next.filter((a) => a.status === "pending").map((a) => a.id),
    );
    if (readyIds.size > 0) {
      window.setTimeout(() => {
        setAttachments((prev) =>
          prev.map((a) =>
            readyIds.has(a.id) ? { ...a, status: "ready" } : a,
          ),
        );
      }, 120);
    }
  };

  const activeModel =
    DASHBOARD_MODELS.find((m) => m.id === selectedModelId) ?? DASHBOARD_MODELS[0];
  const activeTool =
    CHAT_TOOL_OPTIONS.find((t) => t.id === selectedToolId) ?? null;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [value]);

  useEffect(() => {
    if (!toolMenuOpen && !optionsOpen && !modelOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setToolMenuOpen(false);
        setOptionsOpen(false);
        setModelOpen(false);
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (
        composerRootRef.current &&
        !composerRootRef.current.contains(e.target as Node)
      ) {
        setToolMenuOpen(false);
        setOptionsOpen(false);
        setModelOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [toolMenuOpen, optionsOpen, modelOpen]);

  const triggerSubmit = async () => {
    if (isGenerating) return;
    const trimmed = value.trim();
    if (!trimmed) {
      setValidationError("Enter a message before sending.");
      return;
    }
    setValidationError(null);
    const readyAttachments = attachments.filter((a) => a.status !== "failed");
    setValidationError(null);
    setAttachments([]);
    await onSubmit(trimmed, {
      toolId: selectedToolId,
      attachments: readyAttachments,
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void triggerSubmit();
    }
  };

  return (
    <div className="relative z-20 mx-auto w-full max-w-[920px] shrink-0 px-4 pb-4 pt-2 sm:px-6 sm:pb-6">
      {validationError ? (
        <p role="alert" className="mb-2 text-center text-[11.5px] text-red-400">
          {validationError}
        </p>
      ) : null}

      {voiceActive ? (
        <p
          role="status"
          className="mb-2 text-center text-[11px] text-nx-accent"
        >
          Voice input preview: microphone capture is simulated in Frontend Demo Mode.
        </p>
      ) : null}

      <AttachmentPreview
        attachments={attachments}
        onRemove={(id) =>
          setAttachments((prev) => prev.filter((item) => item.id !== id))
        }
      />

      <div
        ref={composerRootRef}
        data-testid="dashboard-composer"
        onDragOver={(e) => {
          e.preventDefault();
          if (!isDragging) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setIsDragging(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const files = Array.from(e.dataTransfer?.files ?? []);
          processIncomingFiles(files);
        }}
        className={`nx-auth-card-glass rounded-[22px] p-3 transition-[border-color,box-shadow] duration-150 focus-within:border-nx-accent/65 sm:p-4 ${
          isDragging ? "border-dashed border-nx-accent bg-nx-accent/5" : ""
        }`}
      >
        {activeTool ? (
          <div className="mb-2 flex items-center gap-2">
            <span
              data-testid="active-composer-tool"
              className="inline-flex items-center gap-1.5 rounded-full border border-nx-accent/45 bg-nx-accent/12 px-2.5 py-0.5 text-[11px] font-medium text-nx-accent"
            >
              <span>Tool: {activeTool.label}</span>
              <button
                type="button"
                aria-label={`Clear ${activeTool.label} tool`}
                onClick={() => onSelectTool?.(null)}
                className="cursor-pointer hover:text-nx-text-primary"
              >
                <AnimatedIcon name="x" size={11} animated={false} />
              </button>
            </span>
          </div>
        ) : null}

        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (validationError) setValidationError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Message NEXORA..."
          aria-label="Message NEXORA"
          className="max-h-[168px] min-h-[42px] w-full resize-none bg-transparent px-1.5 py-1 text-[14px] leading-[1.55] text-nx-text-primary placeholder:text-nx-text-muted focus:outline-none"
        />

        {value.length > 0 ? (
          <div className="flex justify-end px-1.5">
            <span
              data-testid="composer-char-count"
              className={`font-mono text-[10px] ${
                value.length > 15_000 ? "text-red-400" : "text-nx-text-muted"
              }`}
            >
              {value.length.toLocaleString()} / 16,000
            </span>
          </div>
        ) : null}

        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="sr-only"
          aria-label="Upload file attachment"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            processIncomingFiles(files);
            e.target.value = "";
          }}
        />

        <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 pt-1 sm:gap-2">
          {/* Left Controls */}
          <div className="relative flex items-center gap-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach file"
              title="Attach file"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-nx-text-secondary transition-colors hover:bg-nx-surface-elevated hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
            >
              <AnimatedIcon name="plus" size={16} animated={false} />
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Upload attachment"
              title="Upload attachment"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-nx-text-secondary transition-colors hover:bg-nx-surface-elevated hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
            >
              <AnimatedIcon name="paperclip" size={15} animated={false} />
            </button>

            <button
              type="button"
              data-testid="composer-tools-btn"
              onClick={() => {
                setToolMenuOpen((v) => !v);
                setOptionsOpen(false);
                setModelOpen(false);
              }}
              aria-label="Tools menu"
              aria-expanded={toolMenuOpen}
              title="Tools"
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-nx-accent ${
                toolMenuOpen || selectedToolId
                  ? "bg-nx-accent/15 text-nx-accent"
                  : "text-nx-text-secondary hover:bg-nx-surface-elevated hover:text-nx-text-primary"
              }`}
            >
              <AnimatedIcon name="waypoints" size={14} animated={false} />
              <span className="hidden sm:inline">Tools</span>
            </button>

            <button
              type="button"
              onClick={() => setVoiceActive((v) => !v)}
              aria-label="Voice input preview"
              aria-pressed={voiceActive}
              title="Voice input (preview)"
              className={`inline-flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-nx-accent ${
                voiceActive
                  ? "bg-nx-accent/15 text-nx-accent"
                  : "text-nx-text-secondary hover:bg-nx-surface-elevated hover:text-nx-text-primary"
              }`}
            >
              <AnimatedIcon name="message-circle-more" size={14} animated={false} />
            </button>

            <button
              type="button"
              onClick={() => {
                setOptionsOpen((v) => !v);
                setToolMenuOpen(false);
                setModelOpen(false);
              }}
              aria-label="Advanced composer options"
              aria-expanded={optionsOpen}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-nx-text-secondary transition-colors hover:bg-nx-surface-elevated hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
            >
              <AnimatedIcon name="sliders" size={15} animated={false} />
            </button>

            {toolMenuOpen ? (
              <div
                role="menu"
                data-testid="composer-tools-menu"
                className="nx-auth-card-glass absolute bottom-11 left-0 z-30 w-64 rounded-2xl p-1.5 shadow-xl"
              >
                {CHAT_TOOL_OPTIONS.map((tool) => {
                  const isActive = selectedToolId === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isActive}
                      data-testid={`composer-tool-${tool.id}`}
                      onClick={() => {
                        setToolMenuOpen(false);
                        onSelectTool?.(tool.id);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors ${
                        isActive
                          ? "bg-nx-accent/15 text-nx-text-primary ring-1 ring-nx-accent/35"
                          : "hover:bg-nx-surface-elevated"
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block text-[12px] font-medium text-nx-text-primary">
                          {tool.label}
                        </span>
                        <span className="block text-[10.5px] text-nx-text-muted">
                          {tool.description}
                        </span>
                      </div>
                      {isActive ? (
                        <AnimatedIcon
                          name="check"
                          size={14}
                          animated={false}
                          className="shrink-0 text-nx-accent"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {optionsOpen ? (
              <div className="nx-auth-card-glass absolute bottom-11 left-0 z-30 w-56 rounded-2xl p-3 text-[11.5px] shadow-xl">
                <p className="font-semibold text-nx-text-primary">
                  Composer Shortcuts
                </p>
                <p className="mt-1 text-nx-text-secondary">
                  Press <kbd className="font-mono text-nx-accent">Enter</kbd> to
                  send, <kbd className="font-mono text-nx-accent">Shift+Enter</kbd>{" "}
                  for a new line.
                </p>
              </div>
            ) : null}
          </div>

          {/* Right Controls: Model Selector + Send / Stop */}
          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setModelOpen((v) => !v);
                setOptionsOpen(false);
                setToolMenuOpen(false);
              }}
              aria-expanded={modelOpen}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-nx-border-strong/80 bg-nx-surface/80 px-3 text-[11.5px] font-medium text-nx-text-primary transition-colors hover:border-nx-accent/55"
            >
              <AnimatedIcon
                name="sparkles"
                size={12.5}
                animated={false}
                className="text-nx-accent"
              />
              <span className="max-w-[76px] truncate sm:max-w-[110px]">{activeModel.label}</span>
              <AnimatedIcon name="chevron-down" size={12} animated={false} />
            </button>

            {modelOpen ? (
              <div
                role="menu"
                className="nx-auth-card-glass absolute bottom-11 right-10 z-30 w-56 rounded-2xl p-1.5 shadow-xl"
              >
                {DASHBOARD_MODELS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectModel(m.id);
                      setModelOpen(false);
                    }}
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-[11.5px] text-nx-text-primary hover:bg-nx-surface-elevated"
                  >
                    <span>{m.label}</span>
                    <span className="text-[10px] text-nx-text-secondary">
                      {m.badge}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}

            {isGenerating ? (
              <button
                type="button"
                data-testid="composer-stop-btn"
                onClick={onStopGeneration}
                aria-label="Stop generation"
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-nx-accent/70 bg-nx-surface-elevated text-nx-accent transition-colors hover:bg-nx-accent/15"
              >
                <AnimatedIcon name="x" size={15} animated={false} />
              </button>
            ) : (
              <button
                type="button"
                data-testid="composer-send-btn"
                disabled={!value.trim()}
                onClick={() => void triggerSubmit()}
                aria-label="Send message"
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-nx-accent text-nx-accent-contrast shadow-[0_0_20px_-6px_var(--nx-accent-glow)] transition-[background-color,transform,opacity] duration-150 hover:bg-nx-accent-hover active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent disabled:cursor-not-allowed disabled:opacity-45"
              >
                <AnimatedIcon
                  name="arrow-right"
                  size={16}
                  animated={false}
                  className="-rotate-90"
                />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
