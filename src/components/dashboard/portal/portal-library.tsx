"use client";

import { useMemo, useState } from "react";
import { AnimatedIcon } from "@/components/ui/animated-icon";

interface LibraryPrompt {
  id: string;
  title: string;
  category: string;
  tag: "Featured" | "Trending" | "Recent" | "Personal";
  content: string;
  favorite: boolean;
  saved: boolean;
  collection: string;
}

const CATEGORIES = [
  "All",
  "Business",
  "Marketing",
  "Education",
  "Programming",
  "Research",
  "Content Creation",
  "Productivity",
  "Data Analysis",
  "Design",
  "Personal Development",
] as const;

const INITIAL_PROMPTS: LibraryPrompt[] = [
  {
    id: "lib-1",
    title: "SaaS Go-To-Market Brief",
    category: "Business",
    tag: "Featured",
    content: "Outline a 90-day GTM plan including ICP, positioning, and launch metrics.",
    favorite: true,
    saved: true,
    collection: "Strategy",
  },
  {
    id: "lib-2",
    title: "TypeScript Architecture Audit",
    category: "Programming",
    tag: "Trending",
    content: "Audit this TypeScript module for strictness, error boundaries, and testability.",
    favorite: false,
    saved: true,
    collection: "Engineering",
  },
  {
    id: "lib-3",
    title: "Literature Synthesis Matrix",
    category: "Research",
    tag: "Recent",
    content: "Compare primary claims, methodology, and limitations across 3 research sources.",
    favorite: true,
    saved: false,
    collection: "General",
  },
  {
    id: "lib-4",
    title: "Editorial UI Copy Critique",
    category: "Design",
    tag: "Featured",
    content: "Refine interface microcopy for clarity, restraint, and zero fluff.",
    favorite: false,
    saved: false,
    collection: "General",
  },
];

export function PortalLibrary() {
  const [prompts, setPrompts] = useState<LibraryPrompt[]>(INITIAL_PROMPTS);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [tab, setTab] = useState<"All" | "Featured" | "Trending" | "My Saved" | "Favorites">("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedPrompt, setSelectedPrompt] = useState<LibraryPrompt | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [collections, setCollections] = useState<string[]>(["General", "Strategy", "Engineering"]);
  const [newCollection, setNewCollection] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return prompts.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (tab === "Featured" && p.tag !== "Featured") return false;
      if (tab === "Trending" && p.tag !== "Trending") return false;
      if (tab === "My Saved" && !p.saved) return false;
      if (tab === "Favorites" && !p.favorite) return false;
      if (q && !p.title.toLowerCase().includes(q) && !p.content.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [prompts, query, category, tab]);

  return (
    <div data-testid="portal-library" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prompts..."
            aria-label="Search prompt library"
            className="h-9 min-w-[200px] flex-1 rounded-full border border-nx-border-strong bg-nx-surface px-4 text-[12.5px] sm:max-w-xs"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="h-9 rounded-full border border-nx-border-strong bg-nx-surface px-3 text-[12px]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["All", "Featured", "Trending", "My Saved", "Favorites"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] ${
                tab === t
                  ? "border-nx-accent bg-nx-accent/15 text-nx-accent"
                  : "border-nx-border-strong text-nx-text-secondary"
              }`}
            >
              {t}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setViewMode((v) => (v === "grid" ? "list" : "grid"))}
            className="cursor-pointer rounded-full border border-nx-border-strong px-3 py-1 text-[11px] text-nx-text-secondary"
          >
            {viewMode === "grid" ? "List View" : "Grid View"}
          </button>
        </div>
      </div>

      {/* Collections quick-add */}
      <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
        <span className="font-mono text-[10px] uppercase text-nx-text-muted">
          Collections:
        </span>
        {collections.map((c) => (
          <span
            key={c}
            className="rounded-full border border-nx-border-strong bg-nx-surface/80 px-2.5 py-0.5 text-nx-text-secondary"
          >
            {c}
          </span>
        ))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const clean = newCollection.trim();
            if (clean && !collections.includes(clean)) {
              setCollections((prev) => [...prev, clean]);
            }
            setNewCollection("");
          }}
          className="inline-flex items-center gap-1"
        >
          <input
            type="text"
            value={newCollection}
            onChange={(e) => setNewCollection(e.target.value)}
            placeholder="New collection..."
            aria-label="New collection name"
            className="h-7 w-32 rounded-full border border-nx-border-strong bg-nx-bg px-2.5 text-[11px]"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-full border border-nx-accent/50 px-2.5 py-0.5 text-[11px] text-nx-accent"
          >
            Add
          </button>
        </form>
      </div>

      <div className={viewMode === "grid" ? "grid gap-4 sm:grid-cols-2" : "space-y-3"}>
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-nx-border/75 bg-nx-surface/65 p-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase text-nx-accent">
                  {item.category} · {item.collection}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPrompts((prev) =>
                      prev.map((p) =>
                        p.id === item.id ? { ...p, favorite: !p.favorite } : p,
                      ),
                    )
                  }
                  aria-label={`Toggle favorite for ${item.title}`}
                  className={`cursor-pointer text-[11px] ${
                    item.favorite ? "text-nx-accent" : "text-nx-text-muted"
                  }`}
                >
                  {item.favorite ? "Favorited" : "Favorite"}
                </button>
              </div>
              <h3 className="mt-1.5 font-heading text-[15px] font-semibold text-nx-text-primary">
                {item.title}
              </h3>
              <p className="mt-1 text-[12px] text-nx-text-secondary">
                {item.content}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-nx-border/50 pt-3 text-[11px]">
              <button
                type="button"
                onClick={() => setSelectedPrompt(item)}
                className="cursor-pointer text-nx-accent hover:underline"
              >
                Inspect & Edit →
              </button>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(item.content);
                    setCopiedId(item.id);
                    window.setTimeout(() => setCopiedId(null), 1400);
                  }}
                  className="cursor-pointer rounded-md border border-nx-border-strong px-2 py-0.5 text-nx-text-secondary"
                >
                  {copiedId === item.id ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPrompts((prev) =>
                      prev.map((p) =>
                        p.id === item.id ? { ...p, saved: !p.saved } : p,
                      ),
                    )
                  }
                  className="cursor-pointer rounded-md border border-nx-border-strong px-2 py-0.5 text-nx-text-secondary"
                >
                  {item.saved ? "Saved" : "Save"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedPrompt ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Prompt detail modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedPrompt(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div className="nx-auth-card-glass w-full max-w-md space-y-3 rounded-2xl p-5 shadow-2xl">
            <div className="flex items-start justify-between">
              <h2 className="font-heading text-[16px] font-semibold">
                {selectedPrompt.title}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedPrompt(null)}
                aria-label="Close prompt details"
                className="cursor-pointer p-1 text-nx-text-muted"
              >
                <AnimatedIcon name="x" size={15} animated={false} />
              </button>
            </div>
            <p className="rounded-xl border border-nx-border/70 bg-nx-bg/60 p-3 text-[12.5px] text-nx-text-primary">
              {selectedPrompt.content}
            </p>
            <div className="flex items-center justify-between pt-2 text-[11.5px]">
              <button
                type="button"
                onClick={() => {
                  setPrompts((prev) => prev.filter((p) => p.id !== selectedPrompt.id));
                  setSelectedPrompt(null);
                }}
                className="cursor-pointer text-red-400"
              >
                Delete Prompt
              </button>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(selectedPrompt.content);
                  setSelectedPrompt(null);
                }}
                className="cursor-pointer rounded-full bg-nx-accent px-4 py-1.5 font-semibold text-nx-accent-contrast"
              >
                Copy & Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
