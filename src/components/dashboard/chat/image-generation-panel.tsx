"use client";

import { useEffect, useRef, useState } from "react";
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
  "Photorealistic",
  "Editorial",
  "Cinematic",
  "Minimalist",
  "Architectural",
  "Illustration",
  "Abstract",
  "Product Photography",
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
  const [guidanceScale, setGuidanceScale] = useState<number>(7.5);
  const [seed, setSeed] = useState<string>("");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [referenceImage, setReferenceImage] = useState<{
    name: string;
    url: string;
  } | null>(null);
  const refInputRef = useRef<HTMLInputElement>(null);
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
      guidanceScale: 7.5,
      dataUrl: buildDeterministicDemoImageUrl({
        prompt: defaultSeedPrompt,
        style: STYLES[0],
        aspectRatio: "16:9",
        variantIndex: 0,
      }),
      createdAt: new Date().toISOString(),
    },
  ]);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxItem(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lightboxItem]);

  const handleCopyPrompt = async (id: string, text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((p) => (p === id ? null : p)), 1500);
    } catch {}
  };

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
          guidanceScale,
          seed: seed.trim() || undefined,
          referenceImageName: referenceImage?.name,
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
          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            aria-label="Image generation prompt"
            placeholder="Describe the visual preview..."
            className="w-full resize-y rounded-xl border border-nx-border-strong bg-nx-bg/80 px-3 py-2 text-[13px] text-nx-text-primary placeholder:text-nx-text-muted focus:border-nx-accent focus:outline-none"
          />
          <div className="flex flex-row gap-2 sm:flex-col">
            <button
              type="button"
              disabled={isGenerating || !prompt.trim()}
              data-testid="image-generate-btn"
              onClick={() => handleGenerate()}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-nx-accent px-5 text-[12.5px] font-semibold text-nx-accent-contrast hover:bg-nx-accent-hover disabled:opacity-55"
            >
              <span>{isGenerating ? "Generating..." : "Generate Preview"}</span>
            </button>
            <input
              ref={refInputRef}
              type="file"
              accept="image/*"
              aria-label="Upload reference image"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setReferenceImage({
                  name: file.name,
                  url: URL.createObjectURL(file),
                });
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => refInputRef.current?.click()}
              className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-nx-border-strong px-3 text-[11px] text-nx-text-secondary hover:border-nx-accent/55 hover:text-nx-text-primary"
            >
              <AnimatedIcon name="paperclip" size={11.5} animated={false} />
              <span>Reference</span>
            </button>
          </div>
        </div>

        {referenceImage ? (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-nx-border/70 bg-nx-bg/55 px-3 py-1.5 text-[11.5px]">
            <div className="flex min-w-0 items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={referenceImage.url}
                alt={referenceImage.name}
                className="size-7 rounded-md object-cover"
              />
              <span className="truncate text-nx-text-secondary">
                Reference: {referenceImage.name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setReferenceImage(null)}
              aria-label="Remove reference image"
              className="cursor-pointer text-[11px] text-nx-text-muted hover:text-nx-text-primary"
            >
              Clear
            </button>
          </div>
        ) : null}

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

          <button
            type="button"
            onClick={() => setAdvancedOpen((v) => !v)}
            aria-expanded={advancedOpen}
            data-testid="image-advanced-toggle"
            className="h-8 cursor-pointer rounded-lg border border-nx-border-strong bg-nx-bg px-2.5 text-[11.5px] text-nx-text-secondary hover:border-nx-accent/55 hover:text-nx-text-primary"
          >
            {advancedOpen ? "Hide Parameters" : "Parameters"}
          </button>

          {gallery.length >= 2 ? (
            <button
              type="button"
              onClick={() => setCompareMode((v) => !v)}
              aria-pressed={compareMode}
              data-testid="image-compare-toggle"
              className={`h-8 cursor-pointer rounded-lg border px-2.5 text-[11.5px] transition-colors ${
                compareMode
                  ? "border-nx-accent/65 bg-nx-accent/15 text-nx-text-primary"
                  : "border-nx-border-strong bg-nx-bg text-nx-text-secondary hover:text-nx-text-primary"
              }`}
            >
              Compare Variations
            </button>
          ) : null}
        </div>

        {advancedOpen ? (
          <div
            data-testid="image-advanced-panel"
            className="mt-3 grid gap-3 rounded-xl border border-nx-border/65 bg-nx-bg/50 p-3 text-[11.5px] sm:grid-cols-2"
          >
            <label className="space-y-1 text-nx-text-secondary">
              <div className="flex justify-between">
                <span>Guidance Scale</span>
                <span className="font-mono text-nx-accent">
                  {guidanceScale.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={15}
                step={0.5}
                value={guidanceScale}
                onChange={(e) => setGuidanceScale(Number(e.target.value))}
                className="w-full accent-[var(--nx-accent)]"
              />
            </label>
            <label className="space-y-1 text-nx-text-secondary">
              <span>Seed (optional)</span>
              <input
                type="text"
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
                placeholder="Auto"
                className="h-8 w-full rounded-lg border border-nx-border-strong bg-nx-bg px-2.5 font-mono text-[11.5px] text-nx-text-primary"
              />
            </label>
          </div>
        ) : null}

        {compareMode && gallery.length >= 2 ? (
          <div
            data-testid="image-compare-view"
            className="mt-3 grid gap-3 rounded-xl border border-nx-accent/35 bg-nx-bg/60 p-3 sm:grid-cols-2"
          >
            {gallery.slice(0, 2).map((item, idx) => (
              <div key={`cmp-${item.id}`} className="space-y-1.5">
                <span className="font-mono text-[10px] uppercase text-nx-accent">
                  Variation {idx + 1} · {item.style}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.dataUrl}
                  alt={item.prompt}
                  className="aspect-video w-full rounded-lg border border-nx-border/70 object-cover"
                />
              </div>
            ))}
          </div>
        ) : null}

        <div
          data-testid="image-generation-gallery"
          className="mt-4 grid gap-3 sm:grid-cols-2"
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
                    onClick={() => void handleCopyPrompt(item.id, item.prompt)}
                    className="cursor-pointer rounded-md border border-nx-border-strong px-2 py-0.5 text-nx-text-secondary hover:text-nx-text-primary"
                  >
                    {copiedId === item.id ? "Copied" : "Copy Prompt"}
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
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxItem(null);
          }}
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
