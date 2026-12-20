"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import { Container } from "@/components/ui/container";
import {
  DEMO_PROMPT_LIBRARY_TEMPLATES,
  PROMPT_LIBRARY_CATEGORIES,
  type PromptLibraryCategory,
  type PromptLibraryTemplate,
} from "@/config/prompt-library";
import {
  getCustomLibrarySnapshot,
  getLibraryFavoritesSnapshot,
  getServerEmptyCustom,
  getServerEmptyIds,
  saveCustomLibraryPrompt,
  subscribeCustomLibrary,
  subscribeLibraryFavorites,
  toggleFavoriteLibraryPrompt,
  writePlaygroundLibraryHandoff,
  writeWorkspaceLibraryHandoff,
} from "@/lib/prompt-library-handoff";

type FilterSelection = "All" | "Saved" | PromptLibraryCategory;

export function PromptLibraryApp() {
  const favoriteIds = useSyncExternalStore(
    subscribeLibraryFavorites,
    getLibraryFavoritesSnapshot,
    getServerEmptyIds,
  );
  const customTemplates = useSyncExternalStore(
    subscribeCustomLibrary,
    getCustomLibrarySnapshot,
    getServerEmptyCustom,
  );

  const [activeFilter, setActiveFilter] = useState<FilterSelection>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customCategory, setCustomCategory] =
    useState<PromptLibraryCategory>("Productivity");
  const [customPromptText, setCustomPromptText] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const allTemplates = useMemo(
    () => [...customTemplates, ...DEMO_PROMPT_LIBRARY_TEMPLATES],
    [customTemplates],
  );

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allTemplates.filter((item) => {
      if (activeFilter === "Saved" && !favoriteIds.includes(item.id)) {
        return false;
      }
      if (
        activeFilter !== "All" &&
        activeFilter !== "Saved" &&
        item.category !== activeFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [allTemplates, activeFilter, favoriteIds, searchQuery]);

  const handleCopyPrompt = async (template: PromptLibraryTemplate) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(template.prompt);
      }
      setCopiedId(template.id);
      setStatusMessage(`Copied "${template.title}" prompt text.`);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === template.id ? null : curr));
      }, 1800);
    } catch {
      setStatusMessage(`Selected "${template.title}" — copy manually if clipboard is blocked.`);
    }
  };

  const handleSendToWorkspace = (template: PromptLibraryTemplate) => {
    writeWorkspaceLibraryHandoff(template);
    setStatusMessage(`Opening "${template.title}" in AI Workspace...`);
    if (typeof window !== "undefined") {
      window.location.assign("/?fromLibrary=workspace#workspace");
    }
  };

  const handleOpenInPlayground = (template: PromptLibraryTemplate) => {
    writePlaygroundLibraryHandoff(template);
    setStatusMessage(`Opening "${template.title}" in Prompt Playground...`);
    if (typeof window !== "undefined") {
      window.location.assign("/?fromLibrary=playground#playground");
    }
  };

  const handleAddCustomPrompt = (event: React.FormEvent) => {
    event.preventDefault();
    const title = customTitle.trim();
    const prompt = customPromptText.trim();
    if (!title || !prompt) return;

    const created = saveCustomLibraryPrompt({
      title,
      category: customCategory,
      summary: "Personal prompt saved in your local browser library.",
      prompt,
      tags: ["personal", customCategory.toLowerCase()],
      recommendedDestination: "workspace",
    });

    if (!favoriteIds.includes(created.id)) {
      toggleFavoriteLibraryPrompt(created.id);
    }

    setCustomTitle("");
    setCustomPromptText("");
    setComposerOpen(false);
    setActiveFilter("Saved");
    setStatusMessage(`Saved "${created.title}" to your personal local library.`);
  };

  return (
    <section
      id="prompt-library"
      aria-labelledby="prompt-library-heading"
      className="relative py-12 sm:py-16 lg:py-20"
    >
      <Container className="space-y-8">
        {/* Header Row */}
        <div className="nx-glass-panel flex flex-col justify-between gap-5 rounded-[24px] border border-nx-border-strong/75 p-6 sm:p-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-nx-accent">
                Prompt Library
              </span>
              <span className="rounded-full border border-nx-accent/45 bg-nx-accent-subtle px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-nx-accent">
                Demo Template Catalog
              </span>
            </div>

            <h1
              id="prompt-library-heading"
              className="font-heading text-3xl font-semibold tracking-[-0.03em] text-nx-text-primary sm:text-4xl lg:text-[2.6rem]"
            >
              Discover, save, and{" "}
              <span className="text-nx-accent">reuse structured prompts</span>
            </h1>

            <p className="text-sm leading-relaxed text-nx-text-secondary sm:text-base">
              Explore curated prompt templates across eight domains, organize
              favorites locally in your browser, and send any pattern directly
              into NEXORA AI Workspace or Prompt Playground.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setComposerOpen((prev) => !prev)}
              aria-expanded={composerOpen}
              className="inline-flex min-h-[42px] max-md:min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-transparent bg-nx-accent px-4.5 py-2 text-[13px] font-semibold text-nx-accent-contrast shadow-[0_0_22px_-6px_var(--nx-accent-glow)] transition-colors hover:bg-nx-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
            >
              <AnimatedIcon name="plus" size={15} animated={false} />
              <span>Save Personal Prompt</span>
            </button>

            <Link
              href="/#get-started"
              className="nx-glass-pill inline-flex min-h-[42px] max-md:min-h-[44px] items-center gap-2 rounded-full border border-nx-border-strong/75 px-4 py-2 text-[13px] font-medium text-nx-text-primary no-underline transition-colors hover:border-nx-accent/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent"
            >
              <span>Back to Ecosystem</span>
              <AnimatedIcon name="arrow-up-right" size={14} animated={false} />
            </Link>
          </div>
        </div>

        {/* Status Message */}
        {statusMessage ? (
          <div
            role="status"
            aria-live="polite"
            className="nx-glass-panel rounded-xl border border-nx-accent/40 px-4 py-2.5 font-mono text-xs text-nx-accent"
          >
            {statusMessage}
          </div>
        ) : null}

        {/* Optional Personal Prompt Composer */}
        {composerOpen ? (
          <form
            onSubmit={handleAddCustomPrompt}
            data-testid="prompt-library-composer"
            className="nx-glass-panel space-y-4 rounded-2xl border border-nx-accent/45 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-heading text-base font-semibold text-nx-text-primary">
                Add a personal prompt (saved locally)
              </h2>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="cursor-pointer font-mono text-xs text-nx-text-secondary hover:text-nx-text-primary"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="space-y-1.5 sm:col-span-2">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-nx-text-secondary">
                  Prompt Title
                </span>
                <input
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g., Weekly Architecture Review Brief"
                  className="w-full rounded-xl border border-nx-border-strong bg-nx-bg/80 px-3.5 py-2.5 text-sm text-nx-text-primary placeholder:text-nx-text-secondary/60 focus:border-nx-accent focus:outline-none"
                />
              </label>

              <label className="space-y-1.5">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-nx-text-secondary">
                  Category
                </span>
                <select
                  value={customCategory}
                  onChange={(e) =>
                    setCustomCategory(e.target.value as PromptLibraryCategory)
                  }
                  className="w-full rounded-xl border border-nx-border-strong bg-nx-bg/80 px-3.5 py-2.5 text-sm text-nx-text-primary focus:border-nx-accent focus:outline-none"
                >
                  {PROMPT_LIBRARY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-nx-text-secondary">
                Structured Prompt Template
              </span>
              <textarea
                rows={3}
                required
                value={customPromptText}
                onChange={(e) => setCustomPromptText(e.target.value)}
                placeholder="Write goal, audience, constraints, and acceptance criteria..."
                className="w-full rounded-xl border border-nx-border-strong bg-nx-bg/80 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-nx-text-primary placeholder:text-nx-text-secondary/60 focus:border-nx-accent focus:outline-none"
              />
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full bg-nx-accent px-5 py-2 text-xs font-semibold text-nx-accent-contrast hover:bg-nx-accent-hover"
              >
                <AnimatedIcon name="bookmark-check" size={14} animated={false} />
                <span>Save to Local Library</span>
              </button>
            </div>
          </form>
        ) : null}

        {/* Search + Category Controls */}
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="relative flex-1 max-w-md">
              <span className="sr-only">Search prompt templates</span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search templates by title, tag, or goal..."
                className="w-full rounded-full border border-nx-border-strong bg-nx-surface/85 px-4 py-2.5 text-sm text-nx-text-primary placeholder:text-nx-text-secondary focus:border-nx-accent focus:outline-none"
              />
            </label>

            <span className="font-mono text-xs text-nx-text-secondary">
              Showing {filteredTemplates.length} of {allTemplates.length} prompts · Saved ({favoriteIds.length})
            </span>
          </div>

          <div
            role="group"
            aria-label="Prompt Library categories"
            className="flex flex-wrap items-center gap-2"
          >
            {(["All", "Saved", ...PROMPT_LIBRARY_CATEGORIES] as const).map(
              (cat) => {
                const selected = activeFilter === cat;
                const displayLabel =
                  cat === "Saved" ? `Saved (${favoriteIds.length})` : cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveFilter(cat)}
                    className={`inline-flex min-h-[36px] max-md:min-h-[44px] cursor-pointer items-center rounded-full border px-3.5 py-1 text-xs font-medium no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${
                      selected
                        ? "border-transparent bg-nx-accent font-semibold text-nx-accent-contrast"
                        : "nx-glass-pill border-nx-border text-nx-text-secondary hover:border-nx-border-strong hover:text-nx-text-primary"
                    }`}
                  >
                    {displayLabel}
                  </button>
                );
              },
            )}
          </div>
        </div>

        {/* Prompt Template Cards Grid */}
        {filteredTemplates.length === 0 ? (
          <div className="nx-glass-panel rounded-2xl border border-nx-border p-8 text-center">
            <p className="font-heading text-base font-medium text-nx-text-primary">
              No prompts match the active filter.
            </p>
            <p className="mt-1 text-xs text-nx-text-secondary">
              Clear your search query or select All categories to browse starter
              templates.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template) => {
              const isFavorite = favoriteIds.includes(template.id);
              const isCopied = copiedId === template.id;

              return (
                <article
                  key={template.id}
                  data-testid={`library-card-${template.id}`}
                  className="nx-glass-panel flex flex-col justify-between gap-4 rounded-2xl border border-nx-border-strong/75 p-5 transition-colors hover:border-nx-accent/55"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-full border border-nx-accent/40 bg-nx-accent-subtle px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-nx-accent">
                        {template.category}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          toggleFavoriteLibraryPrompt(template.id);
                          setStatusMessage(
                            isFavorite
                              ? `Removed "${template.title}" from Saved.`
                              : `Saved "${template.title}" to favorites.`,
                          );
                        }}
                        aria-pressed={isFavorite}
                        aria-label={
                          isFavorite
                            ? `Remove ${template.title} from saved`
                            : `Save ${template.title}`
                        }
                        className={`inline-flex size-8 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                          isFavorite
                            ? "border-nx-accent bg-nx-accent/15 text-nx-accent"
                            : "border-nx-border bg-nx-surface text-nx-text-secondary hover:text-nx-text-primary"
                        }`}
                      >
                        <AnimatedIcon
                          name={isFavorite ? "bookmark-check" : "bookmark"}
                          size={14}
                          animated={false}
                        />
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <h2 className="font-heading text-base font-semibold text-nx-text-primary">
                        {template.title}
                      </h2>
                      <p className="text-xs leading-relaxed text-nx-text-secondary">
                        {template.summary}
                      </p>
                    </div>

                    <div className="rounded-xl border border-nx-border bg-nx-bg-secondary/75 p-3 font-mono text-[11.5px] leading-relaxed text-nx-text-primary/90">
                      {template.prompt}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 border-t border-nx-border/70 pt-3">
                    <button
                      type="button"
                      aria-label={`Send ${template.title} to AI Workspace`}
                      onClick={() => handleSendToWorkspace(template)}
                      className="inline-flex min-h-[34px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-nx-accent px-2.5 py-1.5 text-[11px] font-semibold text-nx-accent-contrast transition-colors hover:bg-nx-accent-hover"
                    >
                      <AnimatedIcon name="layers" size={12} animated={false} />
                      <span>Send to Workspace</span>
                    </button>

                    <button
                      type="button"
                      aria-label={`Open ${template.title} in Prompt Playground`}
                      onClick={() => handleOpenInPlayground(template)}
                      className="nx-glass-pill inline-flex min-h-[34px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-nx-border-strong px-2.5 py-1.5 text-[11px] font-medium text-nx-text-primary hover:border-nx-accent/55"
                    >
                      <AnimatedIcon name="play" size={12} animated={false} />
                      <span>Playground</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyPrompt(template)}
                      aria-label={`Copy ${template.title}`}
                      className="nx-glass-pill inline-flex min-h-[34px] cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-nx-border px-2.5 py-1.5 font-mono text-[11px] text-nx-text-secondary hover:text-nx-text-primary"
                    >
                      <AnimatedIcon
                        name={isCopied ? "check" : "copy"}
                        size={12}
                        animated={false}
                        className={isCopied ? "text-nx-accent" : ""}
                      />
                      <span>{isCopied ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}
