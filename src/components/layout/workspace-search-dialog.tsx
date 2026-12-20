"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { XIcon } from "@animateicons/react/lucide/x-icon";
import { HERO_PROMPT_SCENARIOS } from "@/components/marketing/hero-simulation";
import { AnimatedIcon, type AnimatedIconName } from "@/components/ui/animated-icon";
import { GlassSurface } from "@/components/ui/glass-surface";
import { PLAYGROUND_SCENARIOS } from "@/config/site";

export interface SearchEntry {
  id: string;
  title: string;
  description: string;
  category: string;
  href: string;
  icon: AnimatedIconName;
  keywords: string;
}

const SECTION_SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "product",
    title: "Product Overview",
    description: "NEXORA Adaptive AI Workspace hero, live demo, and capabilities",
    category: "Product",
    href: "#top",
    icon: "sparkles",
    keywords: "product overview hero workspace home nexora",
  },
  {
    id: "how-it-works",
    title: "How NEXORA Works",
    description: "Four-step goal discovery, prompt structure, and iterative workflow",
    category: "Workflow",
    href: "#how-it-works",
    icon: "compass",
    keywords: "how it works steps workflow requirement discovery",
  },
  {
    id: "adaptive-intelligence",
    title: "Adaptive Intelligence",
    description:
      "Conversation context, project-scoped memory, user preferences, and feedback controls",
    category: "Intelligence",
    href: "#adaptive-intelligence",
    icon: "brain",
    keywords: "adaptive intelligence memory context preferences privacy",
  },
  {
    id: "workspace",
    title: "AI Workspace",
    description:
      "Prompt input, project context scoping, refined response, and iteration loop",
    category: "Workspace",
    href: "#workspace",
    icon: "terminal",
    keywords: "ai workspace dashboard prompt coach editor iteration",
  },
  {
    id: "academy",
    title: "Prompt Engineering Academy",
    description:
      "Beginner to Master progression with practical exercises, quizzes, and milestones",
    category: "Academy",
    href: "#academy",
    icon: "graduation-cap",
    keywords: "academy learning beginner intermediate advanced pro master quizzes",
  },
  {
    id: "playground",
    title: "Prompt Playground",
    description:
      "Compare original vs improved prompts, explore variations, and save to demo library",
    category: "Playground",
    href: "#playground",
    icon: "layers",
    keywords: "playground prompt variants comparison save refine",
  },
  {
    id: "prompt-library",
    title: "Prompt Library",
    description:
      "Discover, save, and reuse curated prompt templates across eight domains",
    category: "Prompt Library",
    href: "/prompt-library",
    icon: "book-open-text",
    keywords: "prompt library templates save reuse writing coding research",
  },
  {
    id: "devices",
    title: "Responsive Devices",
    description: "Explore how NEXORA adapts across desktop, tablet, and mobile viewports",
    category: "Product",
    href: "#devices",
    icon: "sliders",
    keywords: "responsive desktop tablet mobile viewport showcase",
  },
  {
    id: "pricing",
    title: "Pricing & Plans",
    description:
      "Compare Free Explorer and AI Plus capabilities (usage limits apply)",
    category: "Pricing",
    href: "#pricing",
    icon: "sparkles",
    keywords: "pricing free explorer ai plus plans limits tiers",
  },
];

const WORKSPACE_SEARCH_ENTRIES: readonly SearchEntry[] = [
  ...SECTION_SEARCH_ENTRIES,
  ...HERO_PROMPT_SCENARIOS.map((scenario) => ({
    id: `hero-prompt-${scenario.id}`,
    title: scenario.prompt,
    description: `${scenario.contextTag} — ${scenario.improvedPrompt}`,
    category: "Workspace Prompt",
    href: "#top",
    icon: scenario.icon,
    keywords: `${scenario.label} ${scenario.prompt} ${scenario.requirements.join(" ")}`,
  })),
  ...PLAYGROUND_SCENARIOS.map((scenario) => ({
    id: `playground-scenario-${scenario.id}`,
    title: `${scenario.title}: “${scenario.originalPrompt}”`,
    description: scenario.improvedPrompt,
    category: "Playground Prompt",
    href: "#playground",
    icon: "layers" as const,
    keywords: `${scenario.title} ${scenario.originalPrompt} ${scenario.improvedPrompt}`,
  })),
];

interface WorkspaceSearchDialogProps {
  open: boolean;
  onOpenChange: (nextOpen: boolean) => void;
  restoreFocusTo?: HTMLElement | null;
}

export function WorkspaceSearchDialog({
  open,
  onOpenChange,
  restoreFocusTo = null,
}: WorkspaceSearchDialogProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const titleId = useId();

  const filteredResults = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return WORKSPACE_SEARCH_ENTRIES;

    return WORKSPACE_SEARCH_ENTRIES.filter((entry) => {
      const haystack =
        `${entry.title} ${entry.description} ${entry.category} ${entry.keywords}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [query]);

  const safeActiveIndex =
    filteredResults.length > 0
      ? Math.min(activeIndex, filteredResults.length - 1)
      : -1;

  const closeDialog = useCallback(() => {
    onOpenChange(false);
    setQuery("");
    setActiveIndex(0);
    window.requestAnimationFrame(() => {
      restoreFocusTo?.focus();
    });
  }, [onOpenChange, restoreFocusTo]);

  const navigateToEntry = useCallback(
    (entry: SearchEntry) => {
      onOpenChange(false);
      setQuery("");
      setActiveIndex(0);

      if (entry.href.startsWith("/")) {
        if (typeof window !== "undefined") {
          window.location.assign(entry.href);
        }
        return;
      }

      const targetId = entry.href.replace(/^#/, "");
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl && typeof targetEl.scrollIntoView === "function") {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (typeof window !== "undefined" && entry.href.startsWith("#")) {
        try {
          window.history.replaceState(null, "", entry.href);
        } catch {
          // Ignore history restriction in non-standard contexts
        }
      }
    },
    [onOpenChange],
  );

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(focusTimer);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDialog();
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (filteredResults.length === 0) return;
        setActiveIndex((prev) => (prev + 1) % filteredResults.length);
        return;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        if (filteredResults.length === 0) return;
        setActiveIndex(
          (prev) => (prev - 1 + filteredResults.length) % filteredResults.length,
        );
        return;
      }

      if (event.key === "Enter" && safeActiveIndex >= 0) {
        const chosen = filteredResults[safeActiveIndex];
        if (chosen) {
          event.preventDefault();
          navigateToEntry(chosen);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeDialog, filteredResults, navigateToEntry, open, safeActiveIndex]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  const activeOptionId =
    safeActiveIndex >= 0 && filteredResults[safeActiveIndex]
      ? `${listboxId}-opt-${filteredResults[safeActiveIndex].id}`
      : undefined;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24">
      <div
        aria-hidden="true"
        onClick={closeDialog}
        className="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity duration-200 motion-reduce:transition-none"
      />

      <GlassSurface
        variant="shell"
        as="div"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl p-2"
      >
        <div className="nx-glass-panel overflow-hidden rounded-[20px]">
          <h2 id={titleId} className="sr-only">
            Search NEXORA workspace and sections
          </h2>

          {/* Search Input Header */}
          <div className="flex items-center gap-3 border-b border-nx-border/80 px-4 py-3">
            <svg
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="size-4 shrink-0 text-nx-accent"
            >
              <circle
                cx="8.75"
                cy="8.75"
                r="5.25"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M12.75 12.75L16.5 16.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>

            <input
              ref={inputRef}
              type="text"
              inputMode="search"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              placeholder="Search sections, Academy tracks, or sample prompts..."
              aria-label="Search NEXORA sections and prompts"
              aria-controls={listboxId}
              aria-activedescendant={activeOptionId}
              role="combobox"
              aria-expanded={true}
              aria-autocomplete="list"
              className="min-w-0 flex-1 bg-transparent text-sm text-nx-text-primary placeholder:text-nx-text-secondary focus:outline-none"
            />

            <button
              type="button"
              onClick={closeDialog}
              aria-label="Close search palette"
              className="nx-glass-pill inline-flex size-8 shrink-0 items-center justify-center rounded-full text-nx-text-secondary transition-colors hover:border-nx-border-strong hover:text-nx-text-primary"
            >
              <XIcon size={15} color="currentColor" aria-hidden="true" />
            </button>
          </div>

          {/* Search Results List */}
          <div className="max-h-[340px] overflow-y-auto p-2">
            {filteredResults.length > 0 ? (
              <ul
                id={listboxId}
                role="listbox"
                aria-label="Search results"
                className="space-y-1"
              >
                {filteredResults.map((entry, idx) => {
                  const isActive = idx === safeActiveIndex;
                  return (
                    <li
                      key={entry.id}
                      id={`${listboxId}-opt-${entry.id}`}
                      role="option"
                      aria-selected={isActive}
                    >
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => navigateToEntry(entry)}
                        className={`flex w-full items-start justify-between gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors ${
                          isActive
                            ? "border-nx-accent/55 bg-nx-accent-subtle text-nx-text-primary"
                            : "border-transparent bg-transparent text-nx-text-secondary hover:bg-nx-surface-elevated/65 hover:text-nx-text-primary"
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className={`mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-xl border ${
                              isActive
                                ? "border-nx-accent/50 bg-nx-accent/15 text-nx-accent"
                                : "border-nx-border bg-nx-bg-secondary text-nx-text-secondary"
                            }`}
                          >
                            <AnimatedIcon
                              name={entry.icon}
                              size={14}
                              animated={false}
                            />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium text-nx-text-primary">
                              {entry.title}
                            </div>
                            <div className="line-clamp-1 text-xs text-nx-text-secondary">
                              {entry.description}
                            </div>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-full border border-nx-border bg-nx-bg-secondary/80 px-2 py-0.5 font-mono text-[10px] text-nx-text-secondary">
                          {entry.category}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div
                data-testid="search-empty-state"
                className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center"
              >
                <p className="text-sm font-medium text-nx-text-primary">
                  No results for &ldquo;{query}&rdquo;
                </p>
                <p className="max-w-xs text-xs text-nx-text-secondary">
                  Try searching Academy, Playground, Pricing, Memory, or a workflow topic.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  className="mt-1 rounded-full border border-nx-border px-3 py-1 font-mono text-[11px] text-nx-accent transition-colors hover:border-nx-accent/60"
                >
                  Reset query
                </button>
              </div>
            )}
          </div>

          {/* Keyboard Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-nx-border/75 bg-nx-bg-secondary/65 px-4 py-2 font-mono text-[10px] text-nx-text-secondary">
            <span>↑↓ Navigate · Enter Open · Esc Close</span>
            <span>Local workspace index</span>
          </div>
        </div>
      </GlassSurface>
    </div>,
    document.body,
  );
}
