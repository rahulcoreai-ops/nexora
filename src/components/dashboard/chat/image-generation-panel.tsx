"use client";

import { useState } from "react";
import type {
  DemoArtifact,
  ImageAspectRatio,
  ImageGenerationItem,
} from "@/components/dashboard/chat/chat-types";
import { buildDeterministicDemoImageUrl } from "@/components/dashboard/chat/mock-chat-engine";
import { AnimatedIcon } from "@/components/ui/animated-icon";

interface ImageGenerationPanelProps {
  initialPrompt?: string;
  onClose: () => void;
  onOpenArtifact: (artifact: DemoArtifact) => void;
}

const ASPECT_RATIOS: readonly ImageAspectRatio[] = [
  "1:1",
  "16:9",
  "9:16",
  "4:3",
  "3:2",
];

const STYLES = [
  "Obsidian Glass",
  "Editorial Minimal",
  "Architectural Render",
  "Abstract Particle",
] as const;

const SIZES = ["512x512", "1024x1024", "1280x720"] as const;

export function ImageGenerationPanel({
  initialPrompt,
  onClose,
  onOpenArtifact,
}: ImageGenerationPanelProps) {
  const defaultSeedPrompt =
    initialPrompt?.trim() ||
    "Minimalist dark obsidian workspace with chartreuse glass light";
  const [prompt, setPrompt] = useState(defaultSeedPrompt);
  const [style, setStyle] = useState<string>(STYLES[0]);
  const [aspectRatio, setAspectRatio] = useState<ImageAspectRatio>("16:9");
  const [size, setSize] = useState<string>(SIZES[1]);
  const [count, setCount] = useState<number>(2);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<ImageGenerationItem | null>(
    null,
  );
  const [gallery, setGallery] = useState<ImageGenerationItem[]>(() => [
    {
      id: "demo-img-seed-1",
      prompt: defaultSeedPrompt,
      style: STYLES[0],
      aspectRatio: "16:9",
      size: SIZES[1],
      dataUrl: buildDeterministicDemoImageUrl({
        prompt: defaultSeedPrompt,
        style: STYLES[0],
        aspectRatio: "16:9",
        variantIndex: 0,
      }),
      createdAt: new Date().toISOString(),
    },
  ]);

  const handleGenerate = (overridePrompt?: string) => {
    const clean = (overridePrompt ?? prompt).trim();
    if (!clean || isGenerating) return;
    setIsGenerating(true);
    window.setTimeout(() => {
      const next: ImageGenerationItem[] = Array.from(
        { length: count },
        (_, idx) => ({
          id: `demo-img-${Date.now()}-${idx}`,
          prompt: clean,
          style,
          aspectRatio,
          size,
          dataUrl: buildDeterministicDemoImageUrl({
            prompt: clean,
            style,
            aspectRatio,
            variantIndex: idx,
          }),
          createdAt: new Date().toISOString(),
        }),
      );
      setGallery((prev) => [...next, ...prev].slice(0, 8));
      setIsGenerating(false);
    }, 280);
  };

  return (
    <section
      data-testid="image-generation-panel"
      aria-label="Image Generation Demo Studio"
      className="mx-auto mb-3 w-full max-w-[920px] px-4 sm:px-6"
    >
      <div className="nx-auth-card-glass rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-nx-border/60 pb-3">
          <div className="flex items-center gap-2">
            <span className="font-heading text-[14px] font-semibold text-nx-text-primary">
              Image Generation Studio
            </span>
            <span className="rounded-full border border-nx-accent/35 bg-nx-accent/10 px-2 py-0.5 font-mono text-[10px] text-nx-accent">
              Demo Preview (No Live API)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Image Generation Studio"
            className="cursor-pointer rounded-lg p-1 text-nx-text-secondary hover:bg-nx-surface-elevated hover:text-nx-text-primary"
          >
            <AnimatedIcon name="x" size={15} animated={false} />
          </button>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            aria-label="Image generation prompt"
            placeholder="Describe the visual preview..."
            className="h-10 rounded-xl border border-nx-border-strong bg-nx-bg/80 px-3 text-[13px] text-nx-text-primary placeholder:text-nx-text-muted focus:border-nx-accent focus:outline-none"
          />
          <button
            type="button"
            disabled={isGenerating || !prompt.trim()}
            data-testid="image-generate-btn"
            onClick={() => handleGenerate()}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-nx-accent px-5 text-[12.5px] font-semibold text-nx-accent-contrast hover:bg-nx-accent-hover disabled:opacity-55"
          >
            <span>{isGenerating ? "Generating..." : "Generate Preview"}</span>
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2.5 text-[11.5px]">
          <label className="flex items-center gap-1.5 text-nx-text-secondary">
            <span>Style</span>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="h-8 rounded-lg border border-nx-border-strong bg-nx-bg px-2 text-[11.5px] text-nx-text-primary"
            >
              {STYLES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5 text-nx-text-secondary">
            <span>Ratio</span>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value as ImageAspectRatio)}
              className="h-8 rounded-lg border border-nx-border-strong bg-nx-bg px-2 text-[11.5px] text-nx-text-primary"
            >
              {ASPECT_RATIOS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5 text-nx-text-secondary">
            <span>Size</span>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="h-8 rounded-lg border border-nx-border-strong bg-nx-bg px-2 text-[11.5px] text-nx-text-primary"
            >
              {SIZES.map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5 text-nx-text-secondary">
            <span>Count</span>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="h-8 rounded-lg border border-nx-border-strong bg-nx-bg px-2 text-[11.5px] text-nx-text-primary"
            >
              {[1, 2, 4].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div
          data-testid="image-generation-gallery"
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {gallery.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-xl border border-nx-border/75 bg-nx-bg-secondary/70"
            >
              <button
                type="button"
                onClick={() => setLightboxItem(item)}
                aria-label={`Open lightbox for ${item.prompt}`}
                className="block w-full cursor-pointer overflow-hidden"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.dataUrl}
                  alt={item.prompt}
                  className="aspect-video w-full object-cover transition-transform duration-200 hover:scale-[1.02]"
                />
              </button>
              <div className="space-y-1.5 p-2.5 text-[11px]">
                <p className="truncate font-medium text-nx-text-primary">
                  {item.prompt}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <a
                    href={item.dataUrl}
                    download={`nexora-preview-${item.id}.svg`}
                    className="rounded-md border border-nx-border-strong px-2 py-0.5 text-nx-text-secondary hover:text-nx-text-primary"
                  >
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setPrompt(item.prompt);
                      handleGenerate(item.prompt);
                    }}
                    className="cursor-pointer rounded-md border border-nx-border-strong px-2 py-0.5 text-nx-text-secondary hover:text-nx-text-primary"
                  >
                    Regenerate
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenArtifact({
                        id: `art-${item.id}`,
                        title: item.prompt.slice(0, 32),
                        kind: "image",
                        content: item.prompt,
                        imageUrl: item.dataUrl,
                        aspectRatio: item.aspectRatio,
                        createdAt: item.createdAt,
                      })
                    }
                    className="cursor-pointer rounded-md border border-nx-accent/40 px-2 py-0.5 text-nx-accent hover:bg-nx-accent/15"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {lightboxItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image preview lightbox"
          data-testid="image-lightbox"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <div className="nx-auth-card-glass w-full max-w-2xl rounded-2xl p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="truncate text-[13px] font-semibold text-nx-text-primary">
                {lightboxItem.prompt}
              </span>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close lightbox"
                className="cursor-pointer rounded-lg p-1 text-nx-text-secondary hover:text-nx-text-primary"
              >
                <AnimatedIcon name="x" size={16} animated={false} />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxItem.dataUrl}
              alt={lightboxItem.prompt}
              className="max-h-[65dvh] w-full rounded-xl border border-nx-border/70 object-contain"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
              <span className="font-mono text-nx-text-muted">
                {lightboxItem.style} • {lightboxItem.aspectRatio} • {lightboxItem.size}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={lightboxItem.dataUrl}
                  download={`nexora-preview-${lightboxItem.id}.svg`}
                  className="rounded-full border border-nx-border-strong px-3 py-1 text-nx-text-primary hover:border-nx-accent/60"
                >
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => {
                    handleGenerate(lightboxItem.prompt);
                    setLightboxItem(null);
                  }}
                  className="cursor-pointer rounded-full bg-nx-accent px-3 py-1 font-semibold text-nx-accent-contrast"
                >
                  Regenerate
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
