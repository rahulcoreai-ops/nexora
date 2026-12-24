"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import { NexoraMark } from "@/components/brand/nexora-mark";
import {
  CancellableTimeline,
  DEMO_TIMINGS,
  canRunAutomaticDemo,
  type DemoLifecycleState,
} from "@/components/marketing/workspace-demo-lifecycle";
import {
  WorkspaceDemoCursorOverlay,
  type DemoCursorCoordinates,
} from "@/components/marketing/workspace-demo-cursor";
import {
  COACH_SUGGESTIONS,
  DISCOVERY_PROGRESS_STEPS,
  REQUIREMENT_ROWS,
  WORKSPACE_DEMO_TYPED_GOAL,
  WORKSPACE_PROJECTS,
  WORKSPACE_SCOPES,
  WORKSPACE_TOOLS,
  generateDeterministicSimulation,
  type DiscoveryStageId,
  type PromptCoachTab,
  type WorkScopeId,
  type WorkspaceHighlightItem,
  type WorkspaceProjectItem,
  type WorkspaceToolId,
} from "@/components/marketing/workspace-showcase-data";
import { dispatchRiverPulse } from "@/components/river/river-pulse";
import { AnimatedIcon } from "@/components/ui/animated-icon";
import {
  readWorkspaceLibraryHandoff,
  type LibraryHandoffPayload,
} from "@/lib/prompt-library-handoff";

interface WorkspaceShowcaseAppProps {
  activeHighlight: WorkspaceHighlightItem["id"];
  onSelectHighlight: (id: WorkspaceHighlightItem["id"]) => void;
}

type InspectorDrawerTab = "coach" | "discovery" | "workflow";
type CursorTargetKey =
  | "scope-web-app"
  | "composer"
  | "run"
  | "coach-tab"
  | "compare";

const subscribeReduced = (cb: () => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => { };
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const getReducedSnapshot = (): boolean => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

const subscribeNarrow = (cb: () => void) => {
  if (typeof window === "undefined") return () => { };
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};

const getNarrowSnapshot = (): boolean =>
  typeof window !== "undefined" ? window.innerWidth < 768 : false;

const emptyHandoffSubscribe = () => () => { };
let cachedWorkspaceHandoffKey: string | null | undefined;
let cachedWorkspaceHandoffValue: LibraryHandoffPayload | null = null;

function getWorkspaceHandoffSnapshot(): LibraryHandoffPayload | null {
  if (typeof window === "undefined") return null;
  if (!window.location.search.includes("fromLibrary=workspace")) return null;
  const raw = readWorkspaceLibraryHandoff();
  const nextKey = raw ? raw.transferredAt : null;
  if (nextKey !== cachedWorkspaceHandoffKey) {
    cachedWorkspaceHandoffKey = nextKey;
    cachedWorkspaceHandoffValue = raw;
  }
  return cachedWorkspaceHandoffValue;
}

const STAGE_DELAY_MS = 200;

export function WorkspaceShowcaseApp({
  activeHighlight,
  onSelectHighlight,
}: WorkspaceShowcaseAppProps) {
  const hookReduced = Boolean(useReducedMotion());
  const mediaReduced = useSyncExternalStore(
    subscribeReduced,
    getReducedSnapshot,
    () => false,
  );
  const prefersReducedMotion = hookReduced || mediaReduced;
  const isTouchLayout = useSyncExternalStore(
    subscribeNarrow,
    getNarrowSnapshot,
    () => false,
  );
  const libraryHandoff = useSyncExternalStore(
    emptyHandoffSubscribe,
    getWorkspaceHandoffSnapshot,
    () => null,
  );
  const [libraryDraftApplied, setLibraryDraftApplied] = useState(false);

  const [projects, setProjects] = useState<WorkspaceProjectItem[]>([
    ...WORKSPACE_PROJECTS,
  ]);
  const [activeProjectId, setActiveProjectId] = useState<string>(
    WORKSPACE_PROJECTS[0].id,
  );
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [creatingProject, setCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");

  const [contextActive, setContextActive] = useState(true);
  const [attachmentEnabled, setAttachmentEnabled] = useState(false);
  const [activeTool, setActiveTool] = useState<WorkspaceToolId>(
    "requirement-extractor",
  );
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const [activeScopeId, setActiveScopeId] = useState<WorkScopeId>("web-app");
  const [promptInput, setPromptInput] = useState<string>(
    WORKSPACE_SCOPES[0].defaultPrompt,
  );
  const [promptError, setPromptError] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<"input" | "improved">(
    "improved",
  );
  const [compareMode, setCompareMode] = useState(false);
  const [iterationCount, setIterationCount] = useState(0);
  const [discoveryStage, setDiscoveryStage] =
    useState<DiscoveryStageId>("completed");

  const [inspectorTab, setInspectorTab] = useState<InspectorDrawerTab>("coach");
  const [coachTab, setCoachTab] = useState<PromptCoachTab>("suggestions");
  const [checkedSuggestions, setCheckedSuggestions] = useState<
    Record<string, boolean>
  >({
    features: true,
    stack: true,
    expectations: true,
  });
  const [requirementValueIndices, setRequirementValueIndices] = useState<
    Record<"type" | "features" | "tech" | "style", number>
  >({
    type: 0,
    features: 0,
    tech: 0,
    style: 0,
  });

  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [copiedPromptNotice, setCopiedPromptNotice] = useState(false);
  const [fastMode, setFastMode] = useState(false);

  // Interactive cursor demo lifecycle state (single authoritative loop controller)
  const [demoStatus, setDemoStatus] = useState<DemoLifecycleState>(() =>
    prefersReducedMotion ? "completed" : "idle",
  );
  const [demoCycle, setDemoCycle] = useState(0);
  const [cursorState, setCursorState] = useState<DemoCursorCoordinates>({
    x: 160,
    y: 120,
    visible: false,
    clicking: false,
    label: null,
    targetKey: null,
  });

  const workspaceContainerRef = useRef<HTMLDivElement>(null);
  const scopeWebAppRef = useRef<HTMLButtonElement>(null);
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const runBtnRef = useRef<HTMLButtonElement>(null);
  const coachTabRef = useRef<HTMLButtonElement>(null);
  const compareBtnRef = useRef<HTMLButtonElement>(null);

  const runTimersRef = useRef<number[]>([]);
  const [timeline] = useState(() => new CancellableTimeline());
  const inViewportRef = useRef(false);
  const tabVisibleRef = useRef(true);
  const userTakenOverRef = useRef(false);
  const unmountedRef = useRef(false);

  const clearRunTimers = useCallback(() => {
    for (const id of runTimersRef.current) {
      window.clearTimeout(id);
    }
    runTimersRef.current = [];
  }, []);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      clearRunTimers();
      timeline.cancelAll();
    };
  }, [clearRunTimers, timeline]);

  const activeProject =
    projects.find((item) => item.id === activeProjectId) ?? projects[0];
  const activeScope =
    WORKSPACE_SCOPES.find((item) => item.id === activeScopeId) ??
    WORKSPACE_SCOPES[0];

  const reqValues = useMemo(
    () => ({
      type:
        activeScope.defaultRequirements.type[requirementValueIndices.type] ??
        activeScope.defaultRequirements.type[0],
      features:
        activeScope.defaultRequirements.features[
        requirementValueIndices.features
        ] ?? activeScope.defaultRequirements.features[0],
      tech:
        activeScope.defaultRequirements.tech[requirementValueIndices.tech] ??
        activeScope.defaultRequirements.tech[0],
      style:
        activeScope.defaultRequirements.style[requirementValueIndices.style] ??
        activeScope.defaultRequirements.style[0],
    }),
    [activeScope, requirementValueIndices],
  );

  const simulation = generateDeterministicSimulation({
    prompt: promptInput,
    scope: activeScope,
    project: activeProject,
    contextActive,
    attachmentEnabled,
    activeTool,
    requirementValues: reqValues,
    iterationCount,
  });

  const [editedImprovedPrompt, setEditedImprovedPrompt] = useState<string>(
    simulation.improvedPrompt,
  );

  const syncGeneratedPrompt = useCallback((nextText: string) => {
    setEditedImprovedPrompt(nextText);
  }, []);

  const recomputePromptSnapshot = useCallback(
    ({
      nextPrompt = promptInput,
      nextScope = activeScope,
      nextProject = activeProject,
      nextContext = contextActive,
      nextAttachment = attachmentEnabled,
      nextTool = activeTool,
      nextReqValues = reqValues,
      nextIter = iterationCount,
    }: {
      nextPrompt?: string;
      nextScope?: typeof activeScope;
      nextProject?: WorkspaceProjectItem;
      nextContext?: boolean;
      nextAttachment?: boolean;
      nextTool?: WorkspaceToolId;
      nextReqValues?: typeof reqValues;
      nextIter?: number;
    } = {}) => {
      const updated = generateDeterministicSimulation({
        prompt: nextPrompt,
        scope: nextScope,
        project: nextProject,
        contextActive: nextContext,
        attachmentEnabled: nextAttachment,
        activeTool: nextTool,
        requirementValues: nextReqValues,
        iterationCount: nextIter,
      });
      setEditedImprovedPrompt(updated.improvedPrompt);
    },
    [
      activeProject,
      activeScope,
      activeTool,
      attachmentEnabled,
      contextActive,
      iterationCount,
      promptInput,
      reqValues,
    ],
  );

  const runDiscoverySimulation = useCallback(
    ({
      nextScope = activeScope,
      nextPrompt = promptInput,
      nextIter = iterationCount,
      nextContext = contextActive,
      nextAttachment = attachmentEnabled,
      nextTool = activeTool,
      nextReqValues = reqValues,
      label = "Prepared prompt & workflow",
      focusCoachAfter = false,
    }: {
      nextScope?: typeof activeScope;
      nextPrompt?: string;
      nextIter?: number;
      nextContext?: boolean;
      nextAttachment?: boolean;
      nextTool?: WorkspaceToolId;
      nextReqValues?: typeof reqValues;
      label?: string;
      focusCoachAfter?: boolean;
    }) => {
      const trimmed = nextPrompt.trim();
      if (!trimmed) {
        clearRunTimers();
        setPromptError(
          "Enter a goal or pick a Work Scope before running the simulation.",
        );
        setDiscoveryStage("idle");
        promptRef.current?.focus();
        return;
      }

      clearRunTimers();
      setPromptError(null);
      setCopiedPromptNotice(false);
      setPreviewMode("improved");
      onSelectHighlight("refine");
      dispatchRiverPulse("application", 0.88);

      const nextSim = generateDeterministicSimulation({
        prompt: trimmed,
        scope: nextScope,
        project: activeProject,
        contextActive: nextContext,
        attachmentEnabled: nextAttachment,
        activeTool: nextTool,
        requirementValues: nextReqValues,
        iterationCount: nextIter,
      });

      if (prefersReducedMotion || fastMode) {
        setDiscoveryStage("completed");
        syncGeneratedPrompt(nextSim.improvedPrompt);
        if (focusCoachAfter) setInspectorTab("coach");
        setStatusFeedback(label);
        return;
      }

      setDiscoveryStage("understanding");
      runTimersRef.current.push(
        window.setTimeout(() => setDiscoveryStage("identifying"), STAGE_DELAY_MS),
        window.setTimeout(
          () => setDiscoveryStage("structuring"),
          STAGE_DELAY_MS * 2,
        ),
        window.setTimeout(
          () => setDiscoveryStage("preparing"),
          STAGE_DELAY_MS * 3,
        ),
        window.setTimeout(() => {
          setDiscoveryStage("completed");
          syncGeneratedPrompt(nextSim.improvedPrompt);
          if (focusCoachAfter) setInspectorTab("coach");
          setStatusFeedback(label);
        }, STAGE_DELAY_MS * 4),
      );
    },
    [
      activeProject,
      activeScope,
      activeTool,
      attachmentEnabled,
      clearRunTimers,
      contextActive,
      fastMode,
      iterationCount,
      onSelectHighlight,
      prefersReducedMotion,
      promptInput,
      reqValues,
      syncGeneratedPrompt,
    ],
  );

  const handleScopeSelect = useCallback(
    (scopeId: WorkScopeId, customPrompt?: string) => {
      const nextScope =
        WORKSPACE_SCOPES.find((s) => s.id === scopeId) ?? WORKSPACE_SCOPES[0];
      const nextPrompt = customPrompt ?? nextScope.defaultPrompt;
      const zeroedIndices = { type: 0, features: 0, tech: 0, style: 0 };
      const nextReqVals = {
        type: nextScope.defaultRequirements.type[0],
        features: nextScope.defaultRequirements.features[0],
        tech: nextScope.defaultRequirements.tech[0],
        style: nextScope.defaultRequirements.style[0],
      };

      clearRunTimers();
      setActiveScopeId(scopeId);
      setPromptInput(nextPrompt);
      setRequirementValueIndices(zeroedIndices);
      setIterationCount(0);
      setPromptError(null);
      setCopiedPromptNotice(false);
      setCompareMode(false);
      onSelectHighlight("input");

      const nextSim = generateDeterministicSimulation({
        prompt: nextPrompt,
        scope: nextScope,
        project: activeProject,
        contextActive,
        attachmentEnabled,
        activeTool,
        requirementValues: nextReqVals,
        iterationCount: 0,
      });
      syncGeneratedPrompt(nextSim.improvedPrompt);
      setDiscoveryStage("completed");
      setStatusFeedback(`Loaded ${nextScope.label} scope.`);
      dispatchRiverPulse("application", 0.72);
    },
    [
      activeProject,
      activeTool,
      attachmentEnabled,
      clearRunTimers,
      contextActive,
      onSelectHighlight,
      syncGeneratedPrompt,
    ],
  );

  // Measure target DOM element coordinates relative to Workspace container
  const moveCursorToTarget = useCallback(
    (targetKey: CursorTargetKey, label: string, clicking = false) => {
      const container = workspaceContainerRef.current;
      const targetMap: Record<CursorTargetKey, HTMLElement | null> = {
        "scope-web-app": scopeWebAppRef.current,
        composer: promptRef.current,
        run: runBtnRef.current,
        "coach-tab": coachTabRef.current,
        compare: compareBtnRef.current,
      };
      const target = targetMap[targetKey];
      if (!container || !target) return;

      const cRect = container.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      const anchorX = targetKey === "composer" ? 0.36 : 0.52;
      const anchorY = targetKey === "composer" ? 0.58 : 0.55;

      setCursorState({
        x: Math.max(12, Math.round(tRect.left - cRect.left + tRect.width * anchorX)),
        y: Math.max(12, Math.round(tRect.top - cRect.top + tRect.height * anchorY)),
        visible: true,
        clicking,
        label,
        targetKey,
      });
    },
    [],
  );

  // Re-align demo cursor cleanly whenever container resizes
  useEffect(() => {
    const container = workspaceContainerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      setCursorState((prev) => {
        if (!prev.visible || !prev.targetKey) return prev;
        const targetMap: Record<CursorTargetKey, HTMLElement | null> = {
          "scope-web-app": scopeWebAppRef.current,
          composer: promptRef.current,
          run: runBtnRef.current,
          "coach-tab": coachTabRef.current,
          compare: compareBtnRef.current,
        };
        const el = targetMap[prev.targetKey as CursorTargetKey];
        if (!el) return prev;
        const cR = container.getBoundingClientRect();
        const tR = el.getBoundingClientRect();
        const ax = prev.targetKey === "composer" ? 0.36 : 0.52;
        const ay = prev.targetKey === "composer" ? 0.58 : 0.55;
        return {
          ...prev,
          x: Math.max(12, Math.round(tR.left - cR.left + tR.width * ax)),
          y: Math.max(12, Math.round(tR.top - cR.top + tR.height * ay)),
        };
      });
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  const hideCursorOnly = useCallback(() => {
    setCursorState((prev) =>
      prev.visible || prev.clicking || prev.label || prev.targetKey
        ? {
          ...prev,
          visible: false,
          clicking: false,
          label: null,
          targetKey: null,
        }
        : prev,
    );
  }, []);

  const stopDemoGracefully = useCallback(
    (nextStatus: DemoLifecycleState = "interrupted") => {
      timeline.cancelAll();
      clearRunTimers();
      if (!unmountedRef.current) {
        setDemoStatus(nextStatus);
        hideCursorOnly();
      }
    },
    [clearRunTimers, hideCursorOnly, timeline],
  );

  // Authoritative viewport-aware continuous demo loop (IDLE -> INITIALIZING -> PLAYING -> COMPLETING -> RESETTING -> PLAYING)
  const startDemoSequence = useCallback(
    (options: { manualReplay?: boolean } = {}) => {
      if (unmountedRef.current) return;
      const tl = timeline;

      if (options.manualReplay) {
        userTakenOverRef.current = false;
      }

      if (prefersReducedMotion) {
        tl.cancelAll();
        clearRunTimers();
        handleScopeSelect("web-app", WORKSPACE_DEMO_TYPED_GOAL);
        setCompareMode(false);
        setInspectorTab("coach");
        setDemoStatus("completed");
        hideCursorOnly();
        return;
      }

      if (
        !options.manualReplay &&
        ((libraryHandoff && !libraryDraftApplied) ||
          !canRunAutomaticDemo({
            inViewport: inViewportRef.current,
            tabVisible: tabVisibleRef.current,
            prefersReducedMotion,
            userTakenOver: userTakenOverRef.current,
          }))
      ) {
        return;
      }

      const token = tl.beginNewRun();
      clearRunTimers();

      const runLoop = async () => {
        while (!unmountedRef.current && tl.isActiveEpoch(token)) {
          if (
            !options.manualReplay &&
            !canRunAutomaticDemo({
              inViewport: inViewportRef.current,
              tabVisible: tabVisibleRef.current,
              prefersReducedMotion,
              userTakenOver: userTakenOverRef.current,
            })
          ) {
            break;
          }
          if (options.manualReplay && userTakenOverRef.current) {
            break;
          }
          if (!tabVisibleRef.current || !inViewportRef.current) {
            if (!options.manualReplay) break;
          }

          // 1. INITIALIZING — fresh reset before each cycle
          setDemoStatus("initializing");
          setDemoCycle((c) => c + 1);
          setCompareMode(false);
          setPreviewMode("improved");
          setInspectorTab("coach");
          setCoachTab("suggestions");
          handleScopeSelect("web-app", WORKSPACE_SCOPES[0].defaultPrompt);
          if (!(await tl.wait(DEMO_TIMINGS.initResetMs, token))) break;

          // 2. PLAYING — Actions 1..2: Move & select Web App scope
          setDemoStatus("playing");
          moveCursorToTarget("scope-web-app", "Selecting scope", false);
          if (!(await tl.wait(DEMO_TIMINGS.moveToScopeMs, token))) break;

          moveCursorToTarget("scope-web-app", "Web App selected", true);
          handleScopeSelect("web-app", "");
          if (!(await tl.wait(DEMO_TIMINGS.clickPulseMs, token))) break;

          // Actions 3..4: Move into composer & type goal naturally
          moveCursorToTarget("composer", "Writing goal", false);
          if (!(await tl.wait(DEMO_TIMINGS.moveToComposerMs, token))) break;

          moveCursorToTarget("composer", "Typing goal", true);
          const goal = WORKSPACE_DEMO_TYPED_GOAL;
          for (let i = 1; i <= DEMO_TIMINGS.typingStepsCount; i += 1) {
            if (!(await tl.wait(DEMO_TIMINGS.typingStepMs, token))) return;
            const sliceLen = Math.round(
              (goal.length * i) / DEMO_TIMINGS.typingStepsCount,
            );
            setPromptInput(goal.slice(0, sliceLen));
          }
          if (!(await tl.wait(DEMO_TIMINGS.postTypingPauseMs, token))) break;

          // Actions 5..7: Click Run CTA & progress all 4 Discovery stages deterministically
          moveCursorToTarget("run", "Running discovery", false);
          if (!(await tl.wait(DEMO_TIMINGS.moveToRunMs, token))) break;

          moveCursorToTarget("run", "Analyzing prompt", true);
          setPreviewMode("improved");
          onSelectHighlight("refine");
          dispatchRiverPulse("application", 0.88);
          setDiscoveryStage("understanding");
          if (!(await tl.wait(DEMO_TIMINGS.stageStepMs, token))) break;

          setDiscoveryStage("identifying");
          if (!(await tl.wait(DEMO_TIMINGS.stageStepMs, token))) break;

          setDiscoveryStage("structuring");
          if (!(await tl.wait(DEMO_TIMINGS.stageStepMs, token))) break;

          setDiscoveryStage("preparing");
          if (!(await tl.wait(DEMO_TIMINGS.stageStepMs, token))) break;

          setDiscoveryStage("completed");
          const webApp = WORKSPACE_SCOPES[0];
          recomputePromptSnapshot({
            nextScope: webApp,
            nextPrompt: goal,
            nextReqValues: {
              type: webApp.defaultRequirements.type[0],
              features: webApp.defaultRequirements.features[0],
              tech: webApp.defaultRequirements.tech[0],
              style: webApp.defaultRequirements.style[0],
            },
            nextIter: 0,
          });
          setStatusFeedback("Demo: Discovered & structured prompt");

          // Actions 8..9: Move to Coach & inspect suggestions
          moveCursorToTarget("coach-tab", "Prompt Coach ready", false);
          if (!(await tl.wait(DEMO_TIMINGS.moveToCoachMs, token))) break;

          moveCursorToTarget("coach-tab", "Inspecting Prompt Coach", true);
          setInspectorTab("coach");
          setCoachTab("suggestions");
          onSelectHighlight("coach");
          if (!(await tl.wait(DEMO_TIMINGS.holdCoachMs, token))) break;

          // Actions 10..11: Move to Compare & toggle side-by-side comparison
          moveCursorToTarget("compare", "Comparing input vs improved", false);
          if (!(await tl.wait(DEMO_TIMINGS.moveToCompareMs, token))) break;

          moveCursorToTarget("compare", "Compare & refine", true);
          setCompareMode(true);
          if (!(await tl.wait(DEMO_TIMINGS.clickPulseMs, token))) break;

          // 3. COMPLETING — hold finished state cleanly (~1.75s) while hiding cursor
          setDemoStatus("completing");
          hideCursorOnly();
          if (!(await tl.wait(DEMO_TIMINGS.completingHoldMs, token))) break;

          // 4. RESETTING — pause briefly before looping cleanly while section stays active
          setDemoStatus("resetting");
          if (!(await tl.wait(DEMO_TIMINGS.resettingGapMs, token))) break;
        }
      };

      void runLoop();
    },
    [
      clearRunTimers,
      handleScopeSelect,
      hideCursorOnly,
      libraryDraftApplied,
      libraryHandoff,
      moveCursorToTarget,
      onSelectHighlight,
      prefersReducedMotion,
      recomputePromptSnapshot,
      timeline,
    ],
  );

  // Latest-callback refs so IntersectionObserver & visibilitychange never detach/re-attach mid-typing
  const startDemoRef = useRef(startDemoSequence);
  const stopDemoRef = useRef(stopDemoGracefully);
  useEffect(() => {
    startDemoRef.current = startDemoSequence;
    stopDemoRef.current = stopDemoGracefully;
  }, [startDemoSequence, stopDemoGracefully]);

  // Real viewport-aware autoplay, viewport-exit cancellation, and Page Visibility integration
  useEffect(() => {
    const el = workspaceContainerRef.current;
    if (!el || typeof document === "undefined") return;

    tabVisibleRef.current = document.visibilityState !== "hidden";

    const handleVisibilityChange = () => {
      const isVisible = document.visibilityState !== "hidden";
      tabVisibleRef.current = isVisible;
      if (!isVisible) {
        stopDemoRef.current("paused");
        return;
      }
      if (
        canRunAutomaticDemo({
          inViewport: inViewportRef.current,
          tabVisible: true,
          prefersReducedMotion,
          userTakenOver: userTakenOverRef.current,
        })
      ) {
        startDemoRef.current();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (prefersReducedMotion) {
      startDemoRef.current();
      return () => {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      };
    }

    if (typeof IntersectionObserver === "undefined") {
      return () => {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const enteredMeaningfully =
          entry.isIntersecting &&
          (entry.intersectionRatio >= 0.05 || entry.intersectionRect.height >= 80);
        const completelyExited =
          !entry.isIntersecting || entry.intersectionRect.height < 24;

        if (!inViewportRef.current && enteredMeaningfully) {
          inViewportRef.current = true;
          // Fresh entry/re-entry into AI Workspace restarts demo from step 1
          userTakenOverRef.current = false;
          if (tabVisibleRef.current) {
            startDemoRef.current();
          }
        } else if (inViewportRef.current && completelyExited) {
          inViewportRef.current = false;
          stopDemoRef.current("idle");
        }
      },
      { threshold: [0, 0.05, 0.12, 0.25] },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      timeline.cancelAll();
    };
  }, [prefersReducedMotion, timeline]);

  const isAutoLoopActive =
    demoStatus === "initializing" ||
    demoStatus === "playing" ||
    demoStatus === "completing" ||
    demoStatus === "resetting";

  const handleRealUserInterrupt = (event: React.SyntheticEvent<HTMLElement>) => {
    const targetEl = event.target as HTMLElement | null;
    if (targetEl?.closest('[data-demo-control="true"]')) return;
    if (!event.nativeEvent || !event.nativeEvent.isTrusted) return;
    userTakenOverRef.current = true;
    if (isAutoLoopActive || timeline.activeTimerCount > 0) {
      stopDemoGracefully("interrupted");
      setStatusFeedback("Manual control active — automatic demo paused.");
    }
  };

  const handleCycleRequirement = (
    reqId: "type" | "features" | "tech" | "style",
  ) => {
    const options = activeScope.defaultRequirements[reqId];
    const nextIndex =
      ((requirementValueIndices[reqId] ?? 0) + 1) % options.length;
    const nextIndices = { ...requirementValueIndices, [reqId]: nextIndex };
    setRequirementValueIndices(nextIndices);

    const nextReqVals = { ...reqValues, [reqId]: options[nextIndex] };
    recomputePromptSnapshot({ nextReqValues: nextReqVals });
    setStatusFeedback(`Updated ${reqId} to "${options[nextIndex]}".`);
    dispatchRiverPulse("application", 0.65);
  };

  const handleCopyImprovedPrompt = async () => {
    const text = editedImprovedPrompt.trim() || simulation.improvedPrompt;
    setCopiedPromptNotice(true);
    setStatusFeedback("Improved prompt copied.");
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // Restricted headless clipboard still preserves UI confirmation
    }
  };

  const handleShareSnapshot = async () => {
    const snapshot = `NEXORA (${activeScope.label} · ${activeProject.name})\n\nGoal: ${promptInput.trim() || activeScope.defaultPrompt}\n\n${editedImprovedPrompt}`;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(snapshot);
      }
    } catch { }
    setStatusFeedback("Copied workspace brief snapshot.");
  };

  const handleResetDemo = () => {
    clearRunTimers();
    stopDemoGracefully("idle");
    const defaultScope = WORKSPACE_SCOPES[0];
    const defaultProject = WORKSPACE_PROJECTS[0];
    setProjects([...WORKSPACE_PROJECTS]);
    setActiveProjectId(defaultProject.id);
    setActiveScopeId(defaultScope.id);
    setPromptInput(defaultScope.defaultPrompt);
    setContextActive(true);
    setAttachmentEnabled(false);
    setActiveTool("requirement-extractor");
    setRequirementValueIndices({ type: 0, features: 0, tech: 0, style: 0 });
    setIterationCount(0);
    setCompareMode(false);
    setPreviewMode("improved");
    setInspectorTab("coach");
    setPromptError(null);
    setCopiedPromptNotice(false);
    setToolsMenuOpen(false);
    setMoreMenuOpen(false);
    setProjectMenuOpen(false);
    setCreatingProject(false);
    setDiscoveryStage("completed");
    onSelectHighlight("input");
    recomputePromptSnapshot({
      nextPrompt: defaultScope.defaultPrompt,
      nextScope: defaultScope,
      nextProject: defaultProject,
      nextContext: true,
      nextAttachment: false,
      nextTool: "requirement-extractor",
      nextReqValues: {
        type: defaultScope.defaultRequirements.type[0],
        features: defaultScope.defaultRequirements.features[0],
        tech: defaultScope.defaultRequirements.tech[0],
        style: defaultScope.defaultRequirements.style[0],
      },
      nextIter: 0,
    });
    setStatusFeedback("Workspace reset.");
    dispatchRiverPulse("application", 0.6);
  };

  const handleCreateProject = () => {
    const clean = newProjectName.trim();
    if (!clean) return;
    const id = `custom-${clean.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    const newProj: WorkspaceProjectItem = {
      id,
      name: clean,
      kind: "dot",
      contextSnippet: `Custom workspace context isolated for "${clean}".`,
      attachmentName: `${id}-brief.md`,
    };
    setProjects((prev) => [...prev, newProj]);
    setActiveProjectId(id);
    setCreatingProject(false);
    setNewProjectName("");
    setProjectMenuOpen(false);
    recomputePromptSnapshot({ nextProject: newProj });
    setStatusFeedback(`Created project "${clean}".`);
  };

  const isRunning =
    discoveryStage !== "idle" && discoveryStage !== "completed";
  const activeStepIndex =
    discoveryStage === "completed"
      ? DISCOVERY_PROGRESS_STEPS.length
      : DISCOVERY_PROGRESS_STEPS.findIndex((s) => s.id === discoveryStage);

  const touchRingFor = (key: CursorTargetKey) =>
    isTouchLayout &&
      demoStatus === "playing" &&
      cursorState.targetKey === key
      ? "ring-2 ring-nx-accent ring-offset-2 ring-offset-nx-bg"
      : "";

  return (
    <div
      ref={workspaceContainerRef}
      data-testid="workspace-showcase-app"
      data-demo-status={demoStatus}
      data-demo-cycle={demoCycle}
      onPointerDownCapture={handleRealUserInterrupt}
      onKeyDownCapture={handleRealUserInterrupt}
      onInputCapture={handleRealUserInterrupt}
      className="nx-workspace-frame relative overflow-hidden rounded-[20px]"
    >
      {/* Animated Demo Pointer Overlay (pointer-events: none; visual only) */}
      <WorkspaceDemoCursorOverlay
        cursor={cursorState}
        isTouchLayout={isTouchLayout}
        reducedMotion={prefersReducedMotion}
      />

      {/* Slim Compact Application Header Bar */}
      <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-nx-border/75 bg-nx-bg/55 px-3 py-2 sm:px-3.5">
        <div className="relative flex flex-wrap items-center gap-1.5">
          <NexoraMark className="size-5 shrink-0" />

          <button
            type="button"
            onClick={() => setProjectMenuOpen((v) => !v)}
            aria-expanded={projectMenuOpen}
            aria-label="Switch active workspace project"
            className="inline-flex min-h-[36px] max-md:min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-nx-border bg-nx-surface/85 px-2.5 py-1 text-[11px] font-medium text-nx-text-primary transition-colors hover:border-nx-border-strong focus-visible:outline-2 focus-visible:outline-nx-accent"
          >
            <AnimatedIcon
              name="layout-panel-top"
              size={12}
              animated={false}
              className="text-nx-text-secondary"
            />
            <span>{activeProject.name}</span>
            <AnimatedIcon
              name="chevron-down"
              size={11}
              animated={false}
              className="text-nx-text-secondary"
            />
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !contextActive;
              setContextActive(next);
              recomputePromptSnapshot({ nextContext: next });
              onSelectHighlight("input");
              setStatusFeedback(
                next
                  ? `Project context (${activeProject.name}) active.`
                  : "Project context paused.",
              );
            }}
            aria-pressed={contextActive}
            className={`nx-glass-pill inline-flex min-h-[36px] max-md:min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-nx-accent ${contextActive
              ? "border-nx-accent/45 text-nx-accent"
              : "border-nx-border text-nx-text-secondary"
              }`}
          >
            <AnimatedIcon name="layers" size={11} animated={false} />
            <span>{contextActive ? "Context Active" : "Context Paused"}</span>
          </button>

          {projectMenuOpen ? (
            <div
              role="menu"
              aria-label="Project list"
              className="absolute top-11 left-0 z-40 min-w-[200px] rounded-xl border border-nx-border bg-nx-surface p-1.5 shadow-xl"
            >
              {projects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={p.id === activeProject.id}
                  onClick={() => {
                    setActiveProjectId(p.id);
                    setProjectMenuOpen(false);
                    recomputePromptSnapshot({ nextProject: p });
                    setStatusFeedback(`Project: ${p.name}`);
                  }}
                  className={`flex min-h-[36px] w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1 text-left text-xs ${p.id === activeProject.id
                    ? "bg-nx-accent-subtle font-medium text-nx-text-primary"
                    : "text-nx-text-secondary hover:bg-nx-bg-secondary hover:text-nx-text-primary"
                    }`}
                >
                  <span>{p.name}</span>
                  {p.id === activeProject.id ? (
                    <AnimatedIcon
                      name="check"
                      size={11}
                      animated={false}
                      className="text-nx-accent"
                    />
                  ) : null}
                </button>
              ))}
              <div className="mt-1 border-t border-nx-border/60 pt-1">
                {creatingProject ? (
                  <div className="space-y-1 p-1">
                    <input
                      type="text"
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      placeholder="New project name..."
                      aria-label="New project name"
                      className="w-full rounded border border-nx-border bg-nx-bg px-2 py-1 text-[11px] text-nx-text-primary focus:border-nx-accent focus:outline-none"
                    />
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={handleCreateProject}
                        className="flex-1 cursor-pointer rounded bg-nx-accent px-2 py-1 text-[10px] font-semibold text-nx-accent-contrast"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => setCreatingProject(false)}
                        className="flex-1 cursor-pointer rounded border border-nx-border px-2 py-1 text-[10px] text-nx-text-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCreatingProject(true)}
                    className="flex min-h-[34px] w-full cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-left text-[11px] font-medium text-nx-accent hover:bg-nx-bg-secondary"
                  >
                    <AnimatedIcon name="plus" size={11} animated={false} />
                    <span>New Project</span>
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Interactive Demo Controls + Quick Header Actions */}
        <div className="relative flex flex-wrap items-center gap-1.5">
          <span className="hidden rounded-full border border-nx-accent/35 bg-nx-accent-subtle px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-nx-accent sm:inline-flex">
            {isAutoLoopActive
              ? `Auto Demo · Loop #${Math.max(1, demoCycle)}`
              : prefersReducedMotion
                ? "Interactive Demo · Reduced Motion"
                : "Interactive Demo"}
          </span>

          {!prefersReducedMotion ? (
            <button
              type="button"
              data-demo-control="true"
              onClick={() => {
                if (isAutoLoopActive) {
                  userTakenOverRef.current = true;
                  stopDemoGracefully("paused");
                  setStatusFeedback("Demo paused.");
                } else {
                  startDemoSequence({ manualReplay: true });
                }
              }}
              className="inline-flex min-h-[36px] max-md:min-h-[44px] cursor-pointer items-center gap-1 rounded-full border border-nx-border bg-nx-surface/85 px-2.5 py-1 text-[10.5px] font-medium text-nx-text-primary transition-colors hover:border-nx-border-strong focus-visible:outline-2 focus-visible:outline-nx-accent"
            >
              <AnimatedIcon
                name={isAutoLoopActive ? "eye" : "play"}
                size={11}
                animated={false}
              />
              <span>{isAutoLoopActive ? "Pause Demo" : "Replay Demo"}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleShareSnapshot}
            aria-label="Share workspace snapshot"
            className="inline-flex size-9 max-md:size-11 cursor-pointer items-center justify-center rounded-full border border-nx-border bg-nx-surface/80 text-nx-text-secondary transition-colors hover:border-nx-border-strong hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
          >
            <AnimatedIcon name="share" size={12} animated={false} />
          </button>

          <button
            type="button"
            onClick={() => setMoreMenuOpen((v) => !v)}
            aria-expanded={moreMenuOpen}
            aria-label="More workspace options"
            className="inline-flex size-9 max-md:size-11 cursor-pointer items-center justify-center rounded-full border border-nx-border bg-nx-surface/80 text-nx-text-secondary transition-colors hover:border-nx-border-strong hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
          >
            <AnimatedIcon name="ellipsis" size={12} animated={false} />
          </button>

          {moreMenuOpen ? (
            <div
              role="menu"
              aria-label="Workspace actions"
              className="absolute top-11 right-0 z-40 min-w-[180px] rounded-xl border border-nx-border bg-nx-surface p-1.5 shadow-xl"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setFastMode((v) => !v);
                  setMoreMenuOpen(false);
                }}
                className="flex min-h-[36px] w-full cursor-pointer items-center rounded-lg px-2.5 text-left text-xs text-nx-text-primary hover:bg-nx-bg-secondary"
              >
                {fastMode ? "Use Staged Timing" : "Instant Stage Mode"}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={handleResetDemo}
                className="flex min-h-[36px] w-full cursor-pointer items-center rounded-lg px-2.5 text-left text-xs font-medium text-nx-accent hover:bg-nx-bg-secondary"
              >
                Reset Demo
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Compact Two-Pane Body (~490–560 px across tablet/desktop; stacked clean mobile < 768px) */}
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.22fr)_minmax(232px,0.85fr)]">
        {/* Main Prompt Composer + Progression + Compact Refinement Preview */}
        <div className="min-w-0 space-y-2.5 p-3 sm:p-3.5">
          {/* Compact Orb Header + Work Scope Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="nx-ai-orb inline-block size-6 shrink-0 rounded-full"
              />
              <div>
                <h3 className="font-heading text-sm font-semibold tracking-[-0.02em] text-nx-text-primary sm:text-[0.98rem]">
                  What do you want to build today?
                </h3>
              </div>
            </div>

            <div
              role="group"
              aria-label="Work scopes"
              className="flex flex-wrap items-center gap-1"
            >
              {WORKSPACE_SCOPES.map((scope) => {
                const active = scope.id === activeScope.id;
                const isWebApp = scope.id === "web-app";
                return (
                  <button
                    key={scope.id}
                    ref={isWebApp ? scopeWebAppRef : undefined}
                    type="button"
                    onClick={() => handleScopeSelect(scope.id)}
                    aria-pressed={active}
                    className={`inline-flex min-h-[32px] max-md:min-h-[44px] cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[10.5px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-nx-accent ${active
                      ? "border-nx-accent/55 bg-nx-accent-subtle text-nx-text-primary"
                      : "border-nx-border/85 bg-nx-surface/75 text-nx-text-secondary hover:border-nx-border-strong hover:text-nx-text-primary"
                      } ${isWebApp ? touchRingFor("scope-web-app") : ""}`}
                  >
                    <AnimatedIcon
                      name={scope.icon}
                      size={11}
                      animated={false}
                      className={
                        active ? "text-nx-accent" : "text-nx-text-secondary"
                      }
                    />
                    <span>{scope.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Prompt Composer */}
          <div
            className={`nx-workspace-prompt-box rounded-xl p-2.5 transition-shadow ${activeHighlight === "input" ? "ring-1 ring-nx-accent/35" : ""
              } ${touchRingFor("composer")}`}
          >
            <div className="mb-1 flex items-center justify-between gap-2">
              <label
                htmlFor="workspace-demo-prompt"
                className="font-mono text-[10px] uppercase tracking-wider text-nx-text-secondary"
              >
                Your Goal · {activeScope.label}
              </label>
              <button
                type="button"
                onClick={handleResetDemo}
                className="cursor-pointer font-mono text-[10px] text-nx-text-secondary underline-offset-2 hover:text-nx-accent hover:underline"
              >
                Reset
              </button>
            </div>

            {libraryHandoff ? (
              <p
                data-testid="workspace-library-handoff"
                className="mb-1 inline-flex rounded-full border border-nx-accent/45 bg-nx-accent-subtle px-2 py-0.5 font-mono text-[9.5px] text-nx-accent"
              >
                Library: {libraryHandoff.title}
              </p>
            ) : null}

            <textarea
              ref={promptRef}
              id="workspace-demo-prompt"
              rows={2}
              value={
                libraryHandoff && !libraryDraftApplied
                  ? libraryHandoff.prompt
                  : promptInput
              }
              placeholder="Describe your goal (e.g., Design a responsive dashboard for my business)..."
              onChange={(event) => {
                setLibraryDraftApplied(true);
                setPromptInput(event.target.value);
                if (promptError) setPromptError(null);
              }}
              onKeyDown={(event) => {
                if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                  event.preventDefault();
                  runDiscoverySimulation({
                    label: "Simulation refreshed via keyboard.",
                  });
                }
              }}
              aria-invalid={Boolean(promptError)}
              aria-describedby={promptError ? "workspace-prompt-error" : undefined}
              className="w-full resize-none bg-transparent text-[11.5px] leading-[1.42] text-nx-text-primary placeholder:text-nx-text-muted focus:outline-none sm:text-[12px]"
            />

            {promptError ? (
              <p
                id="workspace-prompt-error"
                role="alert"
                className="mt-1 text-[10.5px] font-medium text-nx-error"
              >
                {promptError}
              </p>
            ) : null}

            <div className="relative mt-1.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-nx-border/45 pt-1.5">
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const next = !attachmentEnabled;
                    setAttachmentEnabled(next);
                    recomputePromptSnapshot({ nextAttachment: next });
                    setStatusFeedback(
                      next
                        ? `Attached ${activeProject.attachmentName}.`
                        : "Detached sample brief.",
                    );
                  }}
                  aria-pressed={attachmentEnabled}
                  className={`inline-flex min-h-[30px] max-md:min-h-[44px] cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-nx-accent ${attachmentEnabled
                    ? "border-nx-accent/55 bg-nx-accent-subtle text-nx-text-primary"
                    : "border-nx-border bg-nx-surface/80 text-nx-text-secondary hover:text-nx-text-primary"
                    }`}
                >
                  <AnimatedIcon name="paperclip" size={10} animated={false} />
                  <span>{attachmentEnabled ? "Attached" : "Attach"}</span>
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setToolsMenuOpen((v) => !v)}
                    aria-expanded={toolsMenuOpen}
                    className="inline-flex min-h-[30px] max-md:min-h-[44px] cursor-pointer items-center gap-1 rounded-md border border-nx-border bg-nx-surface/80 px-2 py-0.5 text-[10px] font-medium text-nx-text-secondary transition-colors hover:border-nx-border-strong hover:text-nx-text-primary focus-visible:outline-2 focus-visible:outline-nx-accent"
                  >
                    <AnimatedIcon name="wrench" size={10} animated={false} />
                    <span>
                      {
                        (
                          WORKSPACE_TOOLS.find((t) => t.id === activeTool) ??
                          WORKSPACE_TOOLS[0]
                        ).label
                      }
                    </span>
                    <AnimatedIcon
                      name="chevron-down"
                      size={9}
                      animated={false}
                    />
                  </button>

                  {toolsMenuOpen ? (
                    <div
                      role="menu"
                      aria-label="Simulation tools"
                      className="absolute bottom-10 left-0 z-40 min-w-[205px] rounded-xl border border-nx-border bg-nx-surface p-1.5 shadow-xl"
                    >
                      {WORKSPACE_TOOLS.map((tool) => (
                        <button
                          key={tool.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={tool.id === activeTool}
                          onClick={() => {
                            setActiveTool(tool.id);
                            setToolsMenuOpen(false);
                            runDiscoverySimulation({
                              nextTool: tool.id,
                              label: `Tool: ${tool.label}`,
                            });
                          }}
                          className={`w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-left transition-colors ${tool.id === activeTool
                            ? "bg-nx-accent-subtle text-nx-text-primary"
                            : "text-nx-text-secondary hover:bg-nx-bg-secondary hover:text-nx-text-primary"
                            }`}
                        >
                          <span className="block text-[11px] font-medium">
                            {tool.label}
                          </span>
                          <span className="block text-[10px] text-nx-text-secondary">
                            {tool.effectNote}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              <button
                ref={runBtnRef}
                type="button"
                aria-label="Refine and run prompt"
                aria-busy={isRunning}
                disabled={isRunning}
                onClick={() =>
                  runDiscoverySimulation({
                    label: `Prepared ${activeScope.label} prompt & workflow.`,
                  })
                }
                className={`inline-flex min-h-[32px] min-w-[68px] max-md:min-h-[44px] cursor-pointer items-center justify-center gap-1 rounded-lg bg-nx-accent px-3 text-[11px] font-semibold text-nx-accent-contrast shadow-[0_0_16px_-3px_var(--nx-accent-glow)] transition-colors hover:bg-nx-accent-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nx-accent ${touchRingFor("run")}`}
              >
                <AnimatedIcon name="send" size={11} animated={false} />
                <span>{isRunning ? "Running…" : "Run"}</span>
              </button>
            </div>
          </div>

          {/* Slim Single-Row Discovery Progression Indicator */}
          <div
            data-testid="workspace-discovery-progress"
            data-discovery-stage={discoveryStage}
            aria-live="polite"
            className="rounded-lg border border-nx-border/75 bg-nx-surface/70 px-2.5 py-1.5"
          >
            <div className="mb-1 flex items-center justify-between gap-2 text-[10px]">
              <span className="font-mono uppercase tracking-wider text-nx-text-secondary">
                Discovery Pipeline
              </span>
              <span className="font-mono text-nx-accent">
                {discoveryStage === "completed"
                  ? "Ready · Simulated Demo"
                  : discoveryStage === "idle"
                    ? "Awaiting Goal"
                    : DISCOVERY_PROGRESS_STEPS.find(
                      (s) => s.id === discoveryStage,
                    )?.label}
              </span>
            </div>
            <ol className="grid grid-cols-2 gap-1 xl:grid-cols-4">
              {DISCOVERY_PROGRESS_STEPS.map((step, idx) => {
                const done =
                  discoveryStage === "completed" || activeStepIndex > idx;
                const active = discoveryStage === step.id;
                const shortLabel =
                  step.id === "understanding"
                    ? "Understanding goal"
                    : step.id === "identifying"
                      ? "Identifying reqs"
                      : step.id === "structuring"
                        ? "Structuring prompt"
                        : "Preparing workflow";
                return (
                  <li
                    key={step.id}
                    title={step.label}
                    className={`flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9.5px] transition-colors ${active
                      ? "border-nx-accent bg-nx-accent-subtle text-nx-text-primary"
                      : done
                        ? "border-nx-accent/35 bg-nx-bg-secondary/75 text-nx-text-primary"
                        : "border-nx-border/65 bg-nx-bg-secondary/40 text-nx-text-muted"
                      }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-flex size-3 shrink-0 items-center justify-center rounded-full text-[8px] ${active
                        ? "bg-nx-accent text-nx-accent-contrast"
                        : done
                          ? "bg-nx-accent/25 text-nx-accent"
                          : "border border-nx-border text-nx-text-muted"
                        }`}
                    >
                      {done ? "✓" : idx + 1}
                    </span>
                    <span className="truncate font-medium">{shortLabel}</span>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Compact Refinement Preview + Quick Actions */}
          <div
            className={`space-y-2 rounded-xl border bg-nx-surface/85 p-2.5 transition-colors ${activeHighlight === "refine"
              ? "border-nx-accent/55"
              : "border-nx-border/80"
              }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCompareMode(false);
                    setPreviewMode("input");
                  }}
                  aria-pressed={!compareMode && previewMode === "input"}
                  className={`min-h-[30px] max-md:min-h-[40px] cursor-pointer rounded-md border px-2 py-0.5 text-[10.5px] font-medium transition-colors ${!compareMode && previewMode === "input"
                    ? "border-nx-accent/55 bg-nx-accent-subtle text-nx-text-primary"
                    : "border-nx-border/75 bg-nx-bg-secondary/75 text-nx-text-secondary hover:text-nx-text-primary"
                    }`}
                >
                  Your Input
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCompareMode(false);
                    setPreviewMode("improved");
                  }}
                  aria-pressed={!compareMode && previewMode === "improved"}
                  className={`min-h-[30px] max-md:min-h-[40px] cursor-pointer rounded-md border px-2 py-0.5 text-[10.5px] font-medium transition-colors ${!compareMode && previewMode === "improved"
                    ? "border-nx-accent/55 bg-nx-accent-subtle text-nx-text-primary"
                    : "border-nx-border/75 bg-nx-bg-secondary/75 text-nx-text-secondary hover:text-nx-text-primary"
                    }`}
                >
                  Improved Prompt
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {statusFeedback ? (
                  <span
                    role="status"
                    aria-live="polite"
                    className="hidden font-mono text-[10px] text-nx-accent sm:inline"
                  >
                    {statusFeedback}
                  </span>
                ) : null}
                <span className="rounded-full border border-nx-accent/35 bg-nx-accent-subtle px-2 py-0.5 text-[9.5px] font-medium text-nx-accent">
                  Simulated Preview
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-nx-border/75 bg-nx-bg-secondary/80 p-2 text-[10.5px] leading-[1.42] text-nx-text-primary">
              {compareMode ? (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="border-b border-nx-border/60 pb-1.5 sm:border-r sm:border-b-0 sm:pr-2 sm:pb-0">
                    <span className="mb-0.5 block font-mono text-[9px] uppercase tracking-wider text-nx-text-secondary">
                      Original Goal
                    </span>
                    <p className="line-clamp-4 text-nx-text-secondary">
                      {promptInput.trim() || activeScope.defaultPrompt}
                    </p>
                  </div>
                  <div>
                    <span className="mb-0.5 block font-mono text-[9px] uppercase tracking-wider text-nx-accent">
                      Structured Prompt
                    </span>
                    <p className="line-clamp-4 whitespace-pre-line">
                      {editedImprovedPrompt}
                    </p>
                  </div>
                </div>
              ) : previewMode === "input" ? (
                <p className="text-nx-text-secondary">
                  {promptInput.trim() || activeScope.defaultPrompt}
                </p>
              ) : (
                <div>
                  <label
                    htmlFor="workspace-improved-prompt-editor"
                    className="sr-only"
                  >
                    Editable improved prompt
                  </label>
                  <textarea
                    id="workspace-improved-prompt-editor"
                    rows={3}
                    value={editedImprovedPrompt}
                    onChange={(e) => setEditedImprovedPrompt(e.target.value)}
                    className="w-full resize-none rounded bg-transparent font-mono text-[10.5px] leading-[1.42] text-nx-text-primary focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPromptInput(editedImprovedPrompt);
                  setInspectorTab("workflow");
                  setStatusFeedback("Applied improved prompt to composer.");
                  dispatchRiverPulse("application", 0.9);
                }}
                className="inline-flex min-h-[32px] max-md:min-h-[44px] cursor-pointer items-center gap-1 rounded-lg bg-nx-accent px-2.5 py-1 text-[10.5px] font-semibold text-nx-accent-contrast transition-colors hover:bg-nx-accent-hover focus-visible:outline-2 focus-visible:outline-nx-accent"
              >
                <AnimatedIcon name="check" size={11} animated={false} />
                <span>Use This Prompt</span>
              </button>

              <button
                type="button"
                onClick={handleCopyImprovedPrompt}
                className="inline-flex min-h-[32px] max-md:min-h-[44px] cursor-pointer items-center gap-1 rounded-lg border border-nx-border bg-nx-bg-secondary/80 px-2.5 py-1 text-[10.5px] font-medium text-nx-text-primary transition-colors hover:border-nx-border-strong focus-visible:outline-2 focus-visible:outline-nx-accent"
              >
                <AnimatedIcon
                  name={copiedPromptNotice ? "check" : "file-text"}
                  size={10}
                  animated={false}
                />
                <span>{copiedPromptNotice ? "Copied!" : "Copy Prompt"}</span>
              </button>

              <button
                ref={compareBtnRef}
                type="button"
                onClick={() => setCompareMode((v) => !v)}
                aria-pressed={compareMode}
                className={`inline-flex min-h-[32px] max-md:min-h-[44px] cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[10.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-nx-accent ${compareMode
                  ? "border-nx-accent/55 bg-nx-accent-subtle text-nx-text-primary"
                  : "border-nx-border bg-nx-bg-secondary/80 text-nx-text-primary hover:border-nx-border-strong"
                  } ${touchRingFor("compare")}`}
              >
                <AnimatedIcon name="repeat" size={10} animated={false} />
                <span>Compare</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextIter = iterationCount + 1;
                  setIterationCount(nextIter);
                  runDiscoverySimulation({
                    nextIter,
                    label: `Regenerated pass #${nextIter + 1}.`,
                  });
                }}
                className="inline-flex min-h-[32px] max-md:min-h-[44px] cursor-pointer items-center gap-1 rounded-lg border border-nx-border bg-nx-bg-secondary/80 px-2.5 py-1 text-[10.5px] font-medium text-nx-text-primary transition-colors hover:border-nx-border-strong focus-visible:outline-2 focus-visible:outline-nx-accent"
              >
                <AnimatedIcon name="refresh-cw" size={10} animated={false} />
                <span>Regenerate</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Compact Tabbed Inspector Drawer (One Focused View at a Time -> Keeps Height ~500px) */}
        <div className="flex min-w-0 flex-col border-t border-nx-border/75 bg-nx-bg-secondary/45 p-3 md:border-t-0 md:border-l">
          {/* Drawer Tab Switcher: Prompt Coach | Discovery | Workflow Output */}
          <div
            role="tablist"
            aria-label="Workspace inspector drawer"
            className="grid grid-cols-3 gap-1 rounded-xl border border-nx-border/80 bg-nx-surface/75 p-1"
          >
            {(
              [
                { id: "coach", label: "Coach", testRef: coachTabRef },
                { id: "discovery", label: "Discovery", testRef: undefined },
                { id: "workflow", label: "Output", testRef: undefined },
              ] as const
            ).map((tab) => {
              const selected = inspectorTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={tab.testRef}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setInspectorTab(tab.id)}
                  className={`min-h-[32px] max-md:min-h-[44px] cursor-pointer rounded-lg px-2 py-1 text-[10.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-nx-accent ${selected
                    ? "bg-nx-accent text-nx-accent-contrast shadow-sm"
                    : "text-nx-text-secondary hover:text-nx-text-primary"
                    } ${tab.id === "coach" ? touchRingFor("coach-tab") : ""}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Active Drawer Panel Body */}
          <div className="mt-2.5 flex-1">
            {inspectorTab === "coach" ? (
              <div
                data-testid="workspace-coach-panel"
                className={`space-y-2 rounded-xl border bg-nx-surface/85 p-2.5 transition-colors ${activeHighlight === "coach"
                  ? "border-nx-accent/55"
                  : "border-nx-border/80"
                  }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-nx-text-primary">
                    <AnimatedIcon
                      name="sparkles"
                      size={12}
                      animated={false}
                      className="text-nx-accent"
                    />
                    <span>Prompt Coach</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-nx-accent/35 bg-nx-accent-subtle px-2 py-0.5 text-[9.5px] font-medium text-nx-accent">
                    <span className="size-1.5 rounded-full bg-nx-accent" />
                    <span>Live</span>
                  </span>
                </div>

                <div className="space-y-1 rounded-lg border border-nx-border/70 bg-nx-bg-secondary/75 p-2 text-[10px] leading-snug text-nx-text-secondary">
                  <p className="text-nx-text-primary">
                    <strong className="font-mono text-[9px] uppercase text-nx-accent">
                      Goal:{" "}
                    </strong>
                    {simulation.goalInterpretation}
                  </p>
                  <p>
                    <strong className="text-nx-text-primary">Audience:</strong>{" "}
                    {activeScope.audience}
                  </p>
                  <p>
                    <strong className="text-nx-text-primary">Missing check:</strong>{" "}
                    {simulation.coachMissingItem}
                  </p>
                  <p>
                    <strong className="text-nx-text-primary">Constraints:</strong>{" "}
                    {activeScope.constraints[0]}
                  </p>
                  <p>
                    <strong className="text-nx-text-primary">Output format:</strong>{" "}
                    {activeScope.outputFormat}
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Prompt coach panels"
                  className="flex items-center gap-3 border-b border-nx-border/70 text-[10.5px]"
                >
                  {(
                    [
                      { id: "suggestions", label: "Suggestions" },
                      { id: "structure", label: "Structure" },
                      { id: "examples", label: "Examples" },
                    ] as const
                  ).map((sub) => {
                    const selected = coachTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setCoachTab(sub.id)}
                        className={`-mb-px min-h-[28px] cursor-pointer border-b-2 pb-1 font-medium transition-colors ${selected
                          ? "border-nx-accent text-nx-text-primary"
                          : "border-transparent text-nx-text-secondary hover:text-nx-text-primary"
                          }`}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>

                {coachTab === "suggestions" ? (
                  <div className="space-y-1">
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
                          className="flex min-h-[34px] w-full cursor-pointer items-start gap-2 rounded-lg border border-nx-border/70 bg-nx-bg-secondary/75 px-2 py-1.5 text-left text-[10px] hover:border-nx-border-strong"
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 inline-flex size-3.5 shrink-0 items-center justify-center rounded-[3px] border text-[9px] ${checked
                              ? "border-nx-accent bg-nx-accent text-nx-accent-contrast"
                              : "border-nx-border bg-nx-surface text-transparent"
                              }`}
                          >
                            <AnimatedIcon name="check" size={9} animated={false} />
                          </span>
                          <span className="min-w-0 leading-tight">
                            <span className="block font-medium text-nx-text-primary">
                              {item.title}
                            </span>
                            <span className="block text-nx-text-secondary">
                              {item.detail}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : coachTab === "structure" ? (
                  <div className="space-y-1.5 text-[10px]">
                    {activeScope.structureSteps.map((stepStr) => (
                      <div
                        key={stepStr}
                        className="rounded-lg border border-nx-border/70 bg-nx-bg-secondary/75 p-2 text-nx-text-primary"
                      >
                        {stepStr}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-lg border border-nx-border/70 bg-nx-bg-secondary/75 p-2.5 text-[10.5px] leading-relaxed text-nx-text-secondary">
                    {activeScope.coachExample}
                  </div>
                )}
              </div>
            ) : inspectorTab === "discovery" ? (
              <div
                data-testid="workspace-discovery-panel"
                className="space-y-2 rounded-xl border border-nx-border/80 bg-nx-surface/85 p-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-nx-text-primary">
                    <AnimatedIcon
                      name="filter"
                      size={12}
                      animated={false}
                      className="text-nx-accent"
                    />
                    <span>Requirement Discovery</span>
                  </span>
                  <span className="font-mono text-[9.5px] text-nx-text-secondary">
                    Tap pencil to cycle
                  </span>
                </div>

                <div className="space-y-1.5">
                  {REQUIREMENT_ROWS.map((row) => {
                    const currentValue = reqValues[row.id];
                    return (
                      <div
                        key={row.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-nx-border/75 bg-nx-bg-secondary/75 px-2.5 py-2"
                      >
                        <div className="min-w-0 leading-tight">
                          <div className="text-[11px] font-medium text-nx-text-primary">
                            {row.label}
                          </div>
                          <div className="truncate text-[10px] text-nx-text-secondary">
                            {currentValue}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCycleRequirement(row.id)}
                          aria-label={`Edit ${row.label}`}
                          className="inline-flex size-9 max-md:size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-nx-border/70 text-nx-text-secondary hover:border-nx-border-strong hover:text-nx-text-primary"
                        >
                          <AnimatedIcon name="pencil" size={11} animated={false} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div
                data-testid="workspace-workflow-output"
                className="space-y-2 rounded-xl border border-nx-border/80 bg-nx-surface/85 p-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-1 border-b border-nx-border/60 pb-1.5">
                  <span className="text-[11.5px] font-semibold text-nx-text-primary">
                    {simulation.workflowTitle}
                  </span>
                  <span className="font-mono text-[9.5px] text-nx-accent">
                    Simulated Output · Local Demo
                  </span>
                </div>

                <ul className="space-y-1.5">
                  {simulation.workflowChecklist.map((stepLine) => (
                    <li
                      key={stepLine}
                      className="flex items-start gap-1.5 rounded-lg border border-nx-border/65 bg-nx-bg-secondary/75 px-2 py-1.5 text-[10px] leading-snug text-nx-text-secondary"
                    >
                      <AnimatedIcon
                        name="check"
                        size={10}
                        animated={false}
                        className="mt-0.5 shrink-0 text-nx-accent"
                      />
                      <span>{stepLine}</span>
                    </li>
                  ))}
                </ul>

                <div className="rounded-lg border border-nx-border/65 bg-nx-bg/55 px-2.5 py-2 text-[10px]">
                  <span className="block font-mono text-[9px] uppercase tracking-wider text-nx-text-muted">
                    Active Project Context
                  </span>
                  <span className="mt-0.5 block text-nx-text-primary">
                    {contextActive
                      ? activeProject.contextSnippet
                      : "Isolated session (project memory paused)"}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
