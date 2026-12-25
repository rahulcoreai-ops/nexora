"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import type { DemoProject } from "@/lib/demo/demo-data-types";
import { useDemoUser } from "@/lib/demo/demo-user-context";

const SEED_EXTRA_PROJECTS: DemoProject[] = [
  {
    id: "proj-extra-1",
    userId: "demo-customer-rahul",
    name: "Website Content Assistant",
    category: "Marketing",
    status: "Active",
    description: "Structured landing page copy, SEO briefs, and tone calibration.",
    createdAt: "2026-12-01T10:00:00Z",
    updatedAt: "2026-12-25T12:00:00Z",
    progress: 65,
    conversationIds: ["c-1", "c-2", "c-3", "c-4"],
  },
  {
    id: "proj-extra-2",
    userId: "demo-customer-rahul",
    name: "Business Intelligence Workspace",
    category: "Analytics",
    status: "Active",
    description: "CSV summaries, KPI comparison tables, and executive briefs.",
    createdAt: "2026-12-05T10:00:00Z",
    updatedAt: "2026-12-24T16:00:00Z",
    progress: 40,
    conversationIds: ["c-5", "c-6"],
  },
];

export function PortalProjects() {
  const { projects: baseProjects, activeUserId } = useDemoUser();
  const [items, setItems] = useState<DemoProject[]>(() => {
    const ids = new Set(baseProjects.map((p) => p.id));
    return [
      ...baseProjects,
      ...SEED_EXTRA_PROJECTS.filter((p) => !ids.has(p.id)).map((p) => ({
        ...p,
        userId: activeUserId,
      })),
    ];
  });

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("Product");
  const [newDesc, setNewDesc] = useState("");
  const [detailProject, setDetailProject] = useState<DemoProject | null>(null);
  const [renameTarget, setRenameTarget] = useState<DemoProject | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<DemoProject | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCreateOpen(false);
        setDetailProject(null);
        setRenameTarget(null);
        setDeleteTarget(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(items.map((p) => p.category)))],
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((p) => {
      const matchCat = categoryFilter === "All" || p.category === categoryFilter;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [items, query, categoryFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean) return;
    const nowIso = new Date().toISOString();
    const created: DemoProject = {
      id: `proj-local-${Date.now()}`,
      userId: activeUserId,
      name: clean,
      category: newCategory,
      status: "Active",
      description: newDesc.trim() || "Local frontend project workspace.",
      createdAt: nowIso,
      updatedAt: nowIso,
      progress: 0,
      conversationIds: [],
    };
    setItems((prev) => [created, ...prev]);
    setNewName("");
    setNewDesc("");
    setCreateOpen(false);
  };

  return (
    <div data-testid="portal-projects" className="space-y-5">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects..."
            aria-label="Search projects"
            className="h-9 min-w-[200px] flex-1 rounded-full border border-nx-border-strong bg-nx-surface px-4 text-[12.5px] text-nx-text-primary placeholder:text-nx-text-muted focus:border-nx-accent focus:outline-none sm:max-w-xs"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter projects by category"
            className="h-9 rounded-full border border-nx-border-strong bg-nx-surface px-3 text-[12px] text-nx-text-primary"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full border border-nx-border-strong bg-nx-surface p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`cursor-pointer rounded-full px-3 py-1 ${
                viewMode === "grid"
                  ? "bg-nx-accent font-semibold text-nx-accent-contrast"
                  : "text-nx-text-secondary"
              }`}
            >
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`cursor-pointer rounded-full px-3 py-1 ${
                viewMode === "list"
                  ? "bg-nx-accent font-semibold text-nx-accent-contrast"
                  : "text-nx-text-secondary"
              }`}
            >
              List
            </button>
          </div>
          <button
            type="button"
            data-testid="create-project-btn"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-nx-accent px-4 text-[12px] font-semibold text-nx-accent-contrast hover:bg-nx-accent-hover"
          >
            <AnimatedIcon name="plus" size={14} animated={false} />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* Empty State or Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-nx-border-strong bg-nx-surface/45 p-10 text-center">
          <p className="text-[14px] font-medium text-nx-text-primary">
            No matching projects
          </p>
          <p className="mt-1 text-[12.5px] text-nx-text-secondary">
            Try clearing your search filter or create a new local project.
          </p>
        </div>
      ) : (
        <div
          className={
            viewMode === "grid" ? "grid gap-4 sm:grid-cols-2" : "space-y-3"
          }
        >
          {filtered.map((proj) => (
            <div
              key={proj.id}
              data-testid={`project-card-${proj.id}`}
              className="flex flex-col justify-between rounded-2xl border border-nx-border/75 bg-nx-surface/65 p-4 transition-colors hover:border-nx-accent/45"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-nx-accent">
                    {proj.category}
                  </span>
                  <span className="rounded-full border border-nx-border-strong px-2 py-0.5 text-[10.5px] text-nx-text-secondary">
                    {proj.status}
                  </span>
                </div>
                <h3 className="mt-2 font-heading text-[16px] font-semibold text-nx-text-primary">
                  {proj.name}
                </h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-nx-text-secondary">
                  {proj.description}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-nx-border/50 pt-3 text-[11px]">
                <span className="font-mono text-nx-text-muted">
                  {proj.conversationIds.length} threads · {proj.updatedAt.slice(0, 10)}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDetailProject(proj)}
                    className="cursor-pointer rounded-md border border-nx-border-strong px-2 py-0.5 text-nx-text-secondary hover:text-nx-text-primary"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRenameTarget(proj);
                      setRenameDraft(proj.name);
                    }}
                    className="cursor-pointer rounded-md border border-nx-border-strong px-2 py-0.5 text-nx-text-secondary hover:text-nx-text-primary"
                  >
                    Rename
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(proj)}
                    className="cursor-pointer rounded-md border border-nx-border-strong px-2 py-0.5 text-red-400 hover:border-red-400/50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {createOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create project"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleCreate}
            className="nx-auth-card-glass w-full max-w-md space-y-4 rounded-2xl p-5 shadow-2xl"
          >
            <h2 className="font-heading text-[16px] font-semibold">
              Create Local Project
            </h2>
            <label className="block space-y-1 text-[12px]">
              <span className="text-nx-text-secondary">Project Name</span>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Product Launch Brief"
                className="h-9 w-full rounded-xl border border-nx-border-strong bg-nx-bg px-3 text-nx-text-primary"
              />
            </label>
            <label className="block space-y-1 text-[12px]">
              <span className="text-nx-text-secondary">Category</span>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="h-9 w-full rounded-xl border border-nx-border-strong bg-nx-bg px-3 text-nx-text-primary"
              >
                <option value="Product">Product</option>
                <option value="Marketing">Marketing</option>
                <option value="Research">Research</option>
                <option value="Analytics">Analytics</option>
              </select>
            </label>
            <label className="block space-y-1 text-[12px]">
              <span className="text-nx-text-secondary">Description</span>
              <textarea
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full rounded-xl border border-nx-border-strong bg-nx-bg p-2.5 text-nx-text-primary"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="cursor-pointer rounded-full border border-nx-border-strong px-4 py-1.5 text-[12px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-nx-accent px-4 py-1.5 text-[12px] font-semibold text-nx-accent-contrast"
              >
                Create Project
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Rename Modal */}
      {renameTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Rename project"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!renameDraft.trim()) return;
              setItems((prev) =>
                prev.map((p) =>
                  p.id === renameTarget.id
                    ? { ...p, name: renameDraft.trim(), updatedAtLabel: "Edited just now" }
                    : p,
                ),
              );
              setRenameTarget(null);
            }}
            className="nx-auth-card-glass w-full max-w-sm space-y-4 rounded-2xl p-5 shadow-2xl"
          >
            <h2 className="font-heading text-[15px] font-semibold">
              Rename Project
            </h2>
            <input
              type="text"
              autoFocus
              value={renameDraft}
              onChange={(e) => setRenameDraft(e.target.value)}
              aria-label="New project name"
              className="h-9 w-full rounded-xl border border-nx-border-strong bg-nx-bg px-3 text-[13px] text-nx-text-primary"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="cursor-pointer rounded-full border border-nx-border-strong px-3.5 py-1 text-[12px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-nx-accent px-3.5 py-1 text-[12px] font-semibold text-nx-accent-contrast"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Delete Confirmation Modal */}
      {deleteTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Delete project confirmation"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div className="nx-auth-card-glass w-full max-w-sm space-y-3 rounded-2xl p-5 shadow-2xl">
            <h2 className="font-heading text-[15px] font-semibold">
              Delete &ldquo;{deleteTarget.name}&rdquo;?
            </h2>
            <p className="text-[12px] text-nx-text-secondary">
              This removes the project from local frontend state only.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-full border border-nx-border-strong px-3.5 py-1 text-[12px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setItems((prev) => prev.filter((p) => p.id !== deleteTarget.id));
                  setDeleteTarget(null);
                }}
                className="cursor-pointer rounded-full bg-red-500/90 px-3.5 py-1 text-[12px] font-semibold text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Details Modal */}
      {detailProject ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Project details"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailProject(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div className="nx-auth-card-glass w-full max-w-md space-y-3 rounded-2xl p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono text-[10px] uppercase text-nx-accent">
                  {detailProject.category} · {detailProject.status}
                </span>
                <h2 className="mt-0.5 font-heading text-[17px] font-semibold">
                  {detailProject.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailProject(null)}
                aria-label="Close project details"
                className="cursor-pointer p-1 text-nx-text-muted hover:text-nx-text-primary"
              >
                <AnimatedIcon name="x" size={15} animated={false} />
              </button>
            </div>
            <p className="text-[12.5px] leading-relaxed text-nx-text-secondary">
              {detailProject.description}
            </p>
            <div className="rounded-xl border border-nx-border/60 bg-nx-bg/50 p-3 text-[11.5px] text-nx-text-muted">
              Recent Activity: {detailProject.updatedAt.slice(0, 10)} · {detailProject.conversationIds.length} linked thread(s) (Frontend Demo State).
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
