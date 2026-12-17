"use client";

import { useState } from "react";
import { NexoraMark } from "@/components/brand/nexora-mark";
import {
  COACH_SUGGESTIONS,
  REQUIREMENT_ROWS,
  WORKSPACE_PROJECTS,
  WORKSPACE_SIDEBAR_NAV,
  WORKSPACE_TASK_SHORTCUTS,
  type PromptCoachTab,
  type WorkspaceHighlightItem,
} from "@/components/marketing/workspace-showcase-data";
import { dispatchRiverPulse } from "@/components/river/river-pulse";
import { AnimatedIcon } from "@/components/ui/animated-icon";

interface WorkspaceShowcaseAppProps {
  activeHighlight: WorkspaceHighlightItem["id"];
  onSelectHighlight: (id: WorkspaceHighlightItem["id"]) => void;
}

export function WorkspaceShowcaseApp({
  activeHighlight,
  onSelectHighlight,
}: WorkspaceShowcaseAppProps) {
  const [activeNavId, setActiveNavId] = useState<string>("ai-workspace");
  const [activeProjectId, setActiveProjectId] = useState<string>(
    WORKSPACE_PROJECTS[0].id,
  );
  const [contextActive, setContextActive] = useState<boolean>(true);
  const [activeShortcutId, setActiveShortcutId] = useState<string>(
    WORKSPACE_TASK_SHORTCUTS[0].id,
  );
  const [promptInput, setPromptInput] = useState<string>(
    WORKSPACE_TASK_SHORTCUTS[0].rawPrompt,
  );
  const [previewMode, setPreviewMode] = useState<"input" | "improved">("improved");
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [iteratedPass, setIteratedPass] = useState<boolean>(false);
  const [usedPromptNotice, setUsedPromptNotice] = useState<boolean>(false);
  const [coachTab, setCoachTab] = useState<PromptCoachTab>("suggestions");
  const [checkedSuggestions, setCheckedSuggestions] = useState<Record<string, boolean>>({
    features: true,
    stack: true,
    expectations: true,
  });
  const [requirementsOpen, setRequirementsOpen] = useState<boolean>(true);
  const [requirementValueIndices, setRequirementValueIndices] = useState<
    Record<string, number>
  >({
    type: 0,
    features: 0,
    tech: 0,
    style: 0,
  });

  const activeProject =
    WORKSPACE_PROJECTS.find((item) => item.id === activeProjectId) ??
    WORKSPACE_PROJECTS[0];

  const activeShortcut =
    WORKSPACE_TASK_SHORTCUTS.find((item) => item.id === activeShortcutId) ??
    WORKSPACE_TASK_SHORTCUTS[0];

  const handleShortcutSelect = (shortcutId: string) => {
    const next =
      WORKSPACE_TASK_SHORTCUTS.find((item) => item.id === shortcutId) ??
      WORKSPACE_TASK_SHORTCUTS[0];
    setActiveShortcutId(next.id);
    setPromptInput(next.rawPrompt);
    setIteratedPass(false);
    setUsedPromptNotice(false);
    onSelectHighlight("input");
    dispatchRiverPulse("application", 0.72);
  };

  const handleCycleRequirement = (reqId: string, optionCount: number) => {
    setRequirementValueIndices((prev) => ({
      ...prev,
      [reqId]: ((prev[reqId] ?? 0) + 1) % optionCount,
    }));
    dispatchRiverPulse("application", 0.65);
  };

  const activeBullets = iteratedPass
    ? activeShortcut.iteratedBullets
    : activeShortcut.improvedBullets;
  const activeIntro = iteratedPass
    ? activeShortcut.iteratedIntro
    : activeShortcut.improvedIntro;

  const isCustomPromptEdited =
    promptInput.trim().length > 0 && promptInput.trim() !== activeShortcut.rawPrompt;

  return (
    <div
      data-testid="workspace-showcase-app"
      className="nx-workspace-frame overflow-hidden rounded-[20px]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[148px_minmax(0,1fr)] xl:grid-cols-[158px_minmax(0,1fr)]">
        {/* Workspace Application Left Sidebar */}
        <aside
          aria-label="Workspace navigation sidebar"
          className="hidden flex-col justify-between border-r border-nx-border/75 bg-nx-bg/65 p-2.5 lg:flex xl:p-3"
        >
          <div>
            <div className="flex items-center gap-2 px-1.5 py-1">
              <NexoraMark className="size-[22px]" />
              <span className="font-heading text-[12.5px] font-semibold tracking-[0.14em] text-nx-text-primary">
                NEXORA
              </span>
            </div>

            <nav aria-label="Workspace views" className="mt-3.5 space-y-1">
              {WORKSPACE_SIDEBAR_NAV.map((item) => {
                const selected = item.id === activeNavId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNavId(item.id)}
                    className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-[11.5px] font-medium transition-colors ${
                      selected
                        ? "border-nx-accent/55 bg-nx-accent-subtle text-nx-text-primary shadow-[0_0_18px_-8px_var(--nx-accent-glow)]"
                        : "border-transparent text-nx-text-secondary hover:bg-nx-surface-elevated/60 hover:text-nx-text-primary"
                    }`}
                  >
                    <AnimatedIcon
                      name={item.icon}
                      size={13}
                      animated={false}
                      className={selected ? "text-nx-accent" : "text-nx-text-secondary"}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 border-t border-nx-border/70 pt-3">
              <div className="flex items-center justify-between px-1.5 text-[10.5px] font-medium text-nx-text-secondary">
                <span>Projects</span>
                <button
                  type="button"
                  aria-label="Create new project"
                  onClick={() => {
                    const nextIdx =
                      (WORKSPACE_PROJECTS.findIndex((p) => p.id === activeProjectId) + 1) %
                      WORKSPACE_PROJECTS.length;
                    setActiveProjectId(WORKSPACE_PROJECTS[nextIdx].id);
                  }}
                  className="inline-flex size-5 items-center justify-center rounded text-nx-text-secondary hover:bg-nx-surface-elevated hover:text-nx-text-primary"
                >
                  <AnimatedIcon name="plus" size={12} animated={false} />
                </button>
              </div>

              <div className="mt-2 space-y-1">
                {WORKSPACE_PROJECTS.map((project) => {
                  const selected = project.id === activeProjectId;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => setActiveProjectId(project.id)}
                      className={`flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-[11px] transition-colors ${
                        selected
                          ? "bg-nx-surface-elevated/75 font-medium text-nx-text-primary"
                          : "text-nx-text-secondary hover:text-nx-text-primary"
                      }`}
                    >
                      {project.kind === "dot" ? (
                        <span
                          aria-hidden="true"
                          className="size-2 shrink-0 rounded-full bg-nx-accent shadow-[0_0_8px_var(--nx-accent-glow)]"
                        />
                      ) : (
                        <AnimatedIcon
                          name={project.kind === "file" ? "file-text" : "pencil"}
                          size={11}
                          animated={false}
                          className="text-nx-text-secondary"
                        />
                      )}
                      <span className="truncate">{project.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const nextIdx =
                (WORKSPACE_PROJECTS.findIndex((p) => p.id === activeProjectId) + 1) %
                WORKSPACE_PROJECTS.length;
              setActiveProjectId(WORKSPACE_PROJECTS[nextIdx].id);
            }}
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-nx-border bg-nx-surface/80 px-2.5 py-1.5 text-[11px] font-medium text-nx-text-primary transition-colors hover:border-nx-border-strong hover:bg-nx-surface-elevated"
          >
            <AnimatedIcon name="plus" size={12} animated={false} />
            <span>New Project</span>
          </button>
        </aside>

        {/* Main Header + Center Prompt Area + Right Inspector */}
        <div className="min-w-0 flex flex-col">
          {/* Top Application Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-nx-border/75 bg-nx-bg/45 px-3.5 py-2.5 sm:px-4">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1.5 lg:hidden">
                <NexoraMark className="size-5" />
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextIdx =
                    (WORKSPACE_PROJECTS.findIndex((p) => p.id === activeProjectId) + 1) %
                    WORKSPACE_PROJECTS.length;
                  setActiveProjectId(WORKSPACE_PROJECTS[nextIdx].id);
                }}
                aria-label="Switch active workspace project"
                className="inline-flex items-center gap-2 rounded-lg border border-nx-border bg-nx-surface/85 px-2.5 py-1 text-[11.5px] font-medium text-nx-text-primary transition-colors hover:border-nx-border-strong"
              >
                <AnimatedIcon
                  name="layout-panel-top"
                  size={13}
                  animated={false}
                  className="text-nx-text-secondary"
                />
                <span>{activeProject.name}</span>
                <AnimatedIcon
                  name="chevron-down"
                  size={12}
                  animated={false}
                  className="text-nx-text-secondary"
                />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setContextActive((v) => !v);
                  onSelectHighlight("context");
                }}
                aria-pressed={contextActive}
                className={`nx-glass-pill inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  contextActive
                    ? "border-nx-accent/45 text-nx-accent"
                    : "border-nx-border text-nx-text-secondary"
                }`}
              >
                <AnimatedIcon name="layers" size={12} animated={false} />
                <span>{contextActive ? "Context Active" : "Context Paused"}</span>
              </button>

              <button
                type="button"
                aria-label="Share workspace snapshot"
                className="inline-flex size-7 items-center justify-center rounded-full border border-nx-border bg-nx-surface/80 text-nx-text-secondary transition-colors hover:border-nx-border-strong hover:text-nx-text-primary"
              >
                <AnimatedIcon name="share" size={12} animated={false} />
              </button>

              <button
                type="button"
                aria-label="More workspace options"
                className="inline-flex size-7 items-center justify-center rounded-full border border-nx-border bg-nx-surface/80 text-nx-text-secondary transition-colors hover:border-nx-border-strong hover:text-nx-text-primary"
              >
                <AnimatedIcon name="ellipsis" size={12} animated={false} />
              </button>

              <div
                aria-label="Workspace owner avatar"
                className="inline-flex size-7 items-center justify-center rounded-full border border-nx-accent/45 bg-nx-surface-elevated text-nx-accent"
              >
                <AnimatedIcon name="user-round" size={13} animated={false} />
              </div>
            </div>
          </div>

          {/* Center + Right Split */}
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_240px]">
            {/* Central AI Interaction & Refinement Area */}
            <div className="min-w-0 space-y-2.5 p-3 sm:p-3.5">
              {/* Central Intelligence Orb + Prompt Question + 4 Quick Shortcuts */}
              <div className="flex flex-col items-center pt-0.5 text-center">
                <div
                  aria-hidden="true"
                  className="nx-ai-orb size-9 rounded-full"
                />

                <h3 className="mt-2 font-heading text-base font-semibold tracking-[-0.02em] text-nx-text-primary sm:text-[1.16rem]">
                  What do you want to build today?
                </h3>
                <p className="mt-0.5 text-[11px] text-nx-text-secondary">
                  Share your goal, idea, or requirement in your own words.
                </p>

                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1">
                  {WORKSPACE_TASK_SHORTCUTS.map((task) => {
                    const active = task.id === activeShortcut.id;
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => handleShortcutSelect(task.id)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10.5px] font-medium whitespace-nowrap transition-colors ${
                          active
                            ? "border-nx-accent/55 bg-nx-accent-subtle text-nx-text-primary"
                            : "border-nx-border/85 bg-nx-surface/75 text-nx-text-secondary hover:border-nx-border-strong hover:text-nx-text-primary"
                        }`}
                      >
                        <AnimatedIcon
                          name={task.icon}
                          size={10}
                          animated={false}
                          className={active ? "text-nx-accent" : "text-nx-text-secondary"}
                        />
                        <span>{task.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dominant Intelligent Prompt Input */}
              <div
                className={`nx-workspace-prompt-box rounded-xl p-2.5 sm:p-3 transition-shadow ${
                  activeHighlight === "input"
                    ? "ring-1 ring-nx-accent/35"
                    : ""
                }`}
              >
                <label htmlFor="workspace-demo-prompt" className="sr-only">
                  AI Workspace Prompt Input
                </label>
                <textarea
                  id="workspace-demo-prompt"
                  rows={2}
                  value={promptInput}
                  onChange={(event) => {
                    setPromptInput(event.target.value);
                    setUsedPromptNotice(false);
                  }}
                  className="w-full resize-none bg-transparent text-[11.5px] leading-[1.45] text-nx-text-primary placeholder:text-nx-text-secondary focus:outline-none sm:text-[12px]"
                />

                <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-nx-border/45 pt-1.5">
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setContextActive((v) => !v);
                        onSelectHighlight("context");
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-nx-border bg-nx-surface/80 px-2 py-0.5 text-[10.5px] font-medium text-nx-text-secondary whitespace-nowrap transition-colors hover:border-nx-border-strong hover:text-nx-text-primary"
                    >
                      <AnimatedIcon name="layers" size={10} animated={false} />
                      <span>Add Context</span>
                    </button>

                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-md border border-nx-border bg-nx-surface/80 px-2 py-0.5 text-[10.5px] font-medium text-nx-text-secondary whitespace-nowrap transition-colors hover:border-nx-border-strong hover:text-nx-text-primary"
                    >
                      <AnimatedIcon name="paperclip" size={10} animated={false} />
                      <span>Attach</span>
                    </button>

                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-md border border-nx-border bg-nx-surface/80 px-2 py-0.5 text-[10.5px] font-medium text-nx-text-secondary whitespace-nowrap transition-colors hover:border-nx-border-strong hover:text-nx-text-primary"
                    >
                      <AnimatedIcon name="wrench" size={10} animated={false} />
                      <span>Tools</span>
                      <AnimatedIcon name="chevron-down" size={9} animated={false} />
                    </button>
                  </div>

                  <button
                    type="button"
                    aria-label="Refine and run prompt"
                    onClick={() => {
                      setPreviewMode("improved");
                      setIteratedPass((v) => !v);
                      onSelectHighlight("refine");
                      dispatchRiverPulse("application", 0.88);
                    }}
                    className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-nx-accent text-nx-accent-contrast shadow-[0_0_18px_-2px_var(--nx-accent-glow)] transition-colors hover:bg-nx-accent-hover"
                  >
                    <AnimatedIcon name="send" size={13} animated={false} />
                  </button>
                </div>
              </div>

              {/* Refinement Preview Panel */}
              <div
                className={`rounded-xl border bg-nx-surface/85 p-2.5 sm:p-3 space-y-2 transition-colors ${
                  activeHighlight === "refine"
                    ? "border-nx-accent/55"
                    : "border-nx-border/80"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-nx-text-primary">
                    <AnimatedIcon
                      name="sparkles"
                      size={12}
                      animated={false}
                      className="text-nx-accent"
                    />
                    <span>Refinement Preview</span>
                  </div>
                  <span className="rounded-full border border-nx-accent/40 bg-nx-accent-subtle px-2 py-0.5 text-[10px] font-medium text-nx-accent">
                    Improved by AI
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[110px_minmax(0,1fr)]">
                  <div className="flex flex-row gap-1 sm:flex-col">
                    <button
                      type="button"
                      onClick={() => setPreviewMode("input")}
                      aria-pressed={previewMode === "input"}
                      className={`flex-1 rounded-lg border px-2 py-1 text-left text-[10.5px] font-medium transition-colors sm:flex-none ${
                        previewMode === "input"
                          ? "border-nx-accent/55 bg-nx-accent-subtle text-nx-text-primary"
                          : "border-nx-border/75 bg-nx-bg-secondary/75 text-nx-text-secondary hover:text-nx-text-primary"
                      }`}
                    >
                      Your Input
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode("improved")}
                      aria-pressed={previewMode === "improved"}
                      className={`flex-1 rounded-lg border px-2 py-1 text-left text-[10.5px] font-medium transition-colors sm:flex-none ${
                        previewMode === "improved"
                          ? "border-nx-accent/55 bg-nx-accent-subtle text-nx-text-primary"
                          : "border-nx-border/75 bg-nx-bg-secondary/75 text-nx-text-secondary hover:text-nx-text-primary"
                      }`}
                    >
                      Improved Prompt
                    </button>
                  </div>

                  <div className="rounded-lg border border-nx-border/75 bg-nx-bg-secondary/80 p-2 text-[10.5px] leading-[1.42] text-nx-text-primary">
                    {compareMode ? (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div className="border-b border-nx-border/60 pb-1.5 sm:border-r sm:border-b-0 sm:pr-2 sm:pb-0">
                          <span className="mb-0.5 block font-mono text-[9.5px] uppercase tracking-wider text-nx-text-secondary">
                            Your Input
                          </span>
                          <p className="text-nx-text-secondary">{promptInput}</p>
                        </div>
                        <div>
                          <span className="mb-0.5 block font-mono text-[9.5px] uppercase tracking-wider text-nx-accent">
                            Improved Prompt
                          </span>
                          <p>{activeIntro}</p>
                        </div>
                      </div>
                    ) : previewMode === "input" ? (
                      <p className="text-nx-text-secondary">
                        {promptInput.trim() || activeShortcut.rawPrompt}
                      </p>
                    ) : (
                      <div className="space-y-1">
                        <p className="text-nx-text-primary">
                          {isCustomPromptEdited
                            ? `Build a structured solution for "${promptInput.trim()}" with:`
                            : activeIntro}
                        </p>
                        <ul className="space-y-0.5 pl-3 text-nx-text-secondary">
                          {activeBullets.map((line) => (
                            <li key={line} className="list-disc marker:text-nx-accent">
                              {line}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 border-t border-nx-border/55 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const structured = `${activeIntro}\n- ${activeBullets.join("\n- ")}`;
                      setPromptInput(structured);
                      setUsedPromptNotice(true);
                      dispatchRiverPulse("application", 0.9);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-nx-accent px-2.5 py-1 text-[10.5px] font-semibold text-nx-accent-contrast transition-colors hover:bg-nx-accent-hover"
                  >
                    <AnimatedIcon name="check" size={11} animated={false} />
                    <span>{usedPromptNotice ? "Prompt Applied" : "Use This Prompt"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCompareMode((v) => !v)}
                    aria-pressed={compareMode}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10.5px] font-medium transition-colors ${
                      compareMode
                        ? "border-nx-accent/55 bg-nx-accent-subtle text-nx-text-primary"
                        : "border-nx-border bg-nx-bg-secondary/80 text-nx-text-primary hover:border-nx-border-strong"
                    }`}
                  >
                    <AnimatedIcon name="repeat" size={10} animated={false} />
                    <span>Compare</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPreviewMode("improved");
                      setIteratedPass((v) => !v);
                      setCompareMode(false);
                      dispatchRiverPulse("application", 0.72);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-nx-border bg-nx-bg-secondary/80 px-2.5 py-1 text-[10.5px] font-medium text-nx-text-primary transition-colors hover:border-nx-border-strong"
                  >
                    <AnimatedIcon name="refresh-cw" size={10} animated={false} />
                    <span>Iterate</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Inspector Column: Prompt Coach + Requirement Discovery */}
            <div className="flex flex-col gap-2.5 border-t border-nx-border/75 bg-nx-bg-secondary/45 p-3 xl:border-t-0 xl:border-l">
              {/* Prompt Coach Panel */}
              <div
                className={`rounded-xl border bg-nx-surface/85 p-3 space-y-2.5 transition-colors ${
                  activeHighlight === "coach"
                    ? "border-nx-accent/55"
                    : "border-nx-border/80"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-nx-text-primary">
                    <AnimatedIcon
                      name="sparkles"
                      size={13}
                      animated={false}
                      className="text-nx-accent"
                    />
                    <span>Prompt Coach</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-nx-accent/40 bg-nx-accent-subtle px-2 py-0.5 text-[10px] font-medium text-nx-accent">
                    <span className="size-1.5 rounded-full bg-nx-accent" />
                    <span>Live</span>
                  </span>
                </div>

                <div
                  role="tablist"
                  aria-label="Prompt coach panels"
                  className="flex items-center gap-3 border-b border-nx-border/70 text-[11px]"
                >
                  {(
                    [
                      { id: "suggestions", label: "Suggestions" },
                      { id: "structure", label: "Structure" },
                      { id: "examples", label: "Examples" },
                    ] as const
                  ).map((tab) => {
                    const selected = coachTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setCoachTab(tab.id)}
                        className={`-mb-px border-b-2 pb-1.5 font-medium transition-colors ${
                          selected
                            ? "border-nx-accent text-nx-text-primary"
                            : "border-transparent text-nx-text-secondary hover:text-nx-text-primary"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {coachTab === "suggestions" ? (
                  <div className="space-y-2">
                    {COACH_SUGGESTIONS.map((item) => {
                      const checked = Boolean(checkedSuggestions[item.id]);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setCheckedSuggestions((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id],
                            }))
                          }
                          aria-pressed={checked}
                          className="flex w-full items-start gap-2 rounded-lg border border-nx-border/75 bg-nx-bg-secondary/75 p-2 text-left transition-colors hover:border-nx-border-strong"
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border text-[10px] ${
                              checked
                                ? "border-nx-accent bg-nx-accent text-nx-accent-contrast"
                                : "border-nx-border bg-nx-surface text-transparent"
                            }`}
                          >
                            <AnimatedIcon name="check" size={10} animated={false} />
                          </span>
                          <span className="min-w-0 leading-snug">
                            <span className="block text-[11px] font-medium text-nx-text-primary">
                              {item.title}
                            </span>
                            <span className="block text-[10.5px] text-nx-text-secondary">
                              {item.detail}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : coachTab === "structure" ? (
                  <div className="space-y-1.5 text-[11px] text-nx-text-secondary">
                    <div className="rounded-lg border border-nx-border/75 bg-nx-bg-secondary/75 p-2">
                      <span className="block font-medium text-nx-text-primary">
                        1. Goal & Domain
                      </span>
                      <span>Define core product scope cleanly.</span>
                    </div>
                    <div className="rounded-lg border border-nx-border/75 bg-nx-bg-secondary/75 p-2">
                      <span className="block font-medium text-nx-text-primary">
                        2. Stack & UI Standard
                      </span>
                      <span>Lock framework, routing, and accessibility bar.</span>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-nx-border/75 bg-nx-bg-secondary/75 p-2.5 text-[11px] leading-relaxed text-nx-text-secondary">
                    &ldquo;Build a Next.js App Router learning portal with catalog filters,
                    lesson completion tracking, and WCAG AA contrast tokens.&rdquo;
                  </div>
                )}
              </div>

              {/* Requirement Discovery Panel */}
              <div className="rounded-xl border border-nx-border/80 bg-nx-surface/85 p-3 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setRequirementsOpen((v) => !v)}
                  aria-expanded={requirementsOpen}
                  className="flex w-full items-center justify-between gap-2 text-left"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-nx-text-primary">
                    <AnimatedIcon
                      name="filter"
                      size={12}
                      animated={false}
                      className="text-nx-accent"
                    />
                    <span>Requirement Discovery</span>
                  </span>
                  <AnimatedIcon
                    name="chevron-down"
                    size={12}
                    animated={false}
                    className={`text-nx-text-secondary transition-transform ${
                      requirementsOpen ? "rotate-0" : "-rotate-90"
                    }`}
                  />
                </button>

                {requirementsOpen ? (
                  <div className="space-y-2">
                    {REQUIREMENT_ROWS.map((row) => {
                      const valIndex = requirementValueIndices[row.id] ?? 0;
                      const currentValue = row.values[valIndex] ?? row.values[0];
                      return (
                        <div
                          key={row.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-nx-border/75 bg-nx-bg-secondary/75 p-2"
                        >
                          <div className="flex min-w-0 items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-nx-accent text-nx-accent-contrast"
                            >
                              <AnimatedIcon name="check" size={10} animated={false} />
                            </span>
                            <div className="min-w-0 leading-tight">
                              <div className="text-[11px] font-medium text-nx-text-primary">
                                {row.label}
                              </div>
                              <div className="truncate text-[10.5px] text-nx-text-secondary">
                                {currentValue}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleCycleRequirement(row.id, row.values.length)
                            }
                            aria-label={`Edit ${row.label}`}
                            className="inline-flex size-6 shrink-0 items-center justify-center rounded text-nx-text-secondary transition-colors hover:bg-nx-surface-elevated hover:text-nx-text-primary"
                          >
                            <AnimatedIcon name="pencil" size={11} animated={false} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
