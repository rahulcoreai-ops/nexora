import type { AnimatedIconName } from "@/components/ui/animated-icon";

export interface WorkspaceHighlightItem {
  id: "input" | "coach" | "context" | "refine";
  title: string;
  description: string;
  icon: AnimatedIconName;
}

export const WORKSPACE_HIGHLIGHTS: readonly WorkspaceHighlightItem[] = [
  {
    id: "input",
    title: "Structured Prompt Input",
    description: "Turn rough goals into scoped prompts with active context.",
    icon: "sparkles",
  },
  {
    id: "coach",
    title: "Live Prompt Coach",
    description: "Spot missing requirements, constraints, and audience gaps.",
    icon: "graduation-cap",
  },
  {
    id: "refine",
    title: "Discovery & Iteration",
    description: "Compare drafts, refine structure, and preview workflows.",
    icon: "repeat",
  },
];

export const WORKSPACE_DEMO_TYPED_GOAL =
  "Create a responsive learning platform with courses and progress tracking.";

export type WorkspaceSidebarNavId =
  | "ai-workspace"
  | "projects"
  | "playground"
  | "academy"
  | "memory"
  | "settings";

export interface WorkspaceNavItem {
  id: WorkspaceSidebarNavId;
  label: string;
  icon: AnimatedIconName;
  subtitle: string;
}

export const WORKSPACE_SIDEBAR_NAV: readonly WorkspaceNavItem[] = [
  {
    id: "ai-workspace",
    label: "AI Workspace",
    icon: "house",
    subtitle: "Compose goals, discover requirements, and iterate on structured outputs.",
  },
  {
    id: "projects",
    label: "Projects",
    icon: "folder",
    subtitle: "Switch isolated project memories without cross-polluting constraints.",
  },
  {
    id: "playground",
    label: "Playground",
    icon: "code",
    subtitle: "Compare original goal vs improved prompt side by side before running.",
  },
  {
    id: "academy",
    label: "Academy",
    icon: "graduation-cap",
    subtitle: "Guided prompting structure with transparent requirement breakdown.",
  },
  {
    id: "memory",
    label: "Memory",
    icon: "brain",
    subtitle: "Inspect the active context slice injected into the current workspace run.",
  },
  {
    id: "settings",
    label: "Settings",
    icon: "settings",
    subtitle: "Control local simulation pacing and active coaching depth.",
  },
];

export interface WorkspaceProjectItem {
  id: string;
  name: string;
  kind: "dot" | "file" | "note";
  contextSnippet: string;
  attachmentName: string;
}

export const WORKSPACE_PROJECTS: readonly WorkspaceProjectItem[] = [
  {
    id: "web-app-mvp",
    name: "Web App MVP",
    kind: "dot",
    contextSnippet: "Stack: Next.js App Router, Tailwind CSS v4, TypeScript strict.",
    attachmentName: "product-spec-v2.md (4 UX constraints)",
  },
  {
    id: "brand-assets",
    name: "Brand Assets",
    kind: "file",
    contextSnippet: "Palette: Obsidian #0B0D0C, Ivory #F6F7F3, Chartreuse #C7F36B.",
    attachmentName: "editorial-voice-guide.md (3 tone rules)",
  },
  {
    id: "research-notes",
    name: "Research Notes",
    kind: "note",
    contextSnippet: "Cohort: 18 student & indie builders · Mobile-first priority.",
    attachmentName: "onboarding-interviews.csv (12 findings)",
  },
];

export type WorkScopeId = "web-app" | "study" | "productivity" | "creative";

export interface WorkspaceScopePreset {
  id: WorkScopeId;
  label: string;
  icon: AnimatedIconName;
  defaultPrompt: string;
  audience: string;
  missingRequirements: readonly string[];
  constraints: readonly string[];
  outputFormat: string;
  structureSteps: readonly string[];
  coachExample: string;
  defaultRequirements: {
    type: readonly string[];
    features: readonly string[];
    tech: readonly string[];
    style: readonly string[];
  };
}

export const WORKSPACE_SCOPES: readonly WorkspaceScopePreset[] = [
  {
    id: "web-app",
    label: "Web App",
    icon: "code",
    defaultPrompt:
      "Create a Next.js app for an online learning platform with courses, progress tracking, and a clean, modern UI.",
    audience: "Self-paced learners & solo instructors",
    missingRequirements: [
      "Navigation route map (/courses, /courses/[slug], /progress)",
      "Responsive mobile card reflow (360px+) and keyboard focus rings",
      "Completion state persistence and error/empty boundary handling",
    ],
    constraints: [
      "Next.js App Router + strict TypeScript",
      "WCAG AA contrast across Dark & Light themes",
      "Zero unrequested auth walls in preview mode",
    ],
    outputFormat: "Architecture spec + component hierarchy + acceptance checks",
    structureSteps: [
      "1. Goal & Domain — Frame user outcome and learning flow.",
      "2. Routes & Data Model — Lock core entities and responsive breakpoints.",
      "3. UI & Verification — Specify contrast, empty states, and tests.",
    ],
    coachExample:
      '"Build a Next.js App Router learning portal with catalog filters, lesson completion tracking, and WCAG AA contrast tokens."',
    defaultRequirements: {
      type: ["Web Application", "Full-Stack SaaS MVP", "Developer Tool"],
      features: [
        "Courses, Progress, Enrollment",
        "Catalog, Checkpoints, Certificates",
        "Modules, Quizzes, Tracking",
      ],
      tech: [
        "Next.js, Tailwind CSS",
        "Next.js App Router, TypeScript",
        "Next.js, Postgres, Tailwind",
      ],
      style: [
        "Clean, Modern, Accessible",
        "Minimal Glass · Dark & Light",
        "High-Contrast Editorial UI",
      ],
    },
  },
  {
    id: "study",
    label: "Study",
    icon: "graduation-cap",
    defaultPrompt:
      "Create a structured 10-day study plan for my Geography exam with active recall.",
    audience: "Exam candidate managing limited daily study blocks",
    missingRequirements: [
      "Topic weightings between physical systems and map interpretation",
      "Spaced-repetition checkpoints (Day 3, Day 6, Day 9)",
      "Short diagnostic self-test format after each block",
    ],
    constraints: [
      "Max 90 minutes per daily study session",
      "No passive re-reading — active recall prompts only",
      "Include rest/review buffer before exam day",
    ],
    outputFormat: "Day-by-day schedule + 5-question recall drill per unit",
    structureSteps: [
      "1. Exam Blueprint — Break syllabus into weighted high-yield units.",
      "2. Recall Schedule — Interleave timed drills with spaced reviews.",
      "3. Self-Check Rubric — Measure retention gaps before exam day.",
    ],
    coachExample:
      '"Generate a 10-day Geography revision plan grouped into 60-minute active recall blocks, map drills, and scored checkpoint quizzes."',
    defaultRequirements: {
      type: ["10-Day Study Plan", "Guided Exam Prep", "Concept Mastery Track"],
      features: [
        "Active Recall, Map Drills, Quizzes",
        "Spaced Review, Weak-Spot Log",
        "Timed Mocks, Flash Prompts",
      ],
      tech: [
        "Markdown Study Table",
        "Printable Daily Checklist",
        "Structured Q&A Cards",
      ],
      style: [
        "Concise, Distraction-Free",
        "Structured Milestone Blocks",
        "Calm Academic Rhythm",
      ],
    },
  },
  {
    id: "productivity",
    label: "Productivity",
    icon: "list-checks",
    defaultPrompt: "Design a responsive dashboard for my business.",
    audience: "Operations founder reviewing weekly metrics on desktop & phone",
    missingRequirements: [
      "Primary decision metrics (revenue, churn, open orders) above the fold",
      "Mobile (< 640px) card stack replacing wide comparison tables",
      "Explicit loading, empty-period, and date-range filter states",
    ],
    constraints: [
      "Mobile-first 360px–1440px responsive layout",
      "Minimum 44×44px interactive filter controls",
      "No decorative vanity charts without clear action owners",
    ],
    outputFormat: "Information hierarchy + responsive widget grid + interaction spec",
    structureSteps: [
      "1. Decision KPIs — Surface weekly signal ahead of secondary logs.",
      "2. Breakpoint Layout — Map 12-column desktop cleanly to 1-column mobile.",
      "3. Control Semantics — Define filter, empty, and export workflows.",
    ],
    coachExample:
      '"Design a responsive operations dashboard with 3 core KPI cards, date-range filtering, and 360px-safe collapsible order rows."',
    defaultRequirements: {
      type: ["Operations Dashboard", "Executive KPI Hub", "Mobile-First Console"],
      features: [
        "KPIs, Filters, Order Queue",
        "Weekly Digest, Alerts, Export",
        "Revenue, Retention, Task Owners",
      ],
      tech: [
        "Next.js, Tailwind Grid, TypeScript",
        "React Client State + Responsive Cards",
        "Semantic Tables + Mobile Stack",
      ],
      style: [
        "High-Clarity Editorial",
        "Scannable Tabular Metrics",
        "Compact Touch-Friendly UI",
      ],
    },
  },
  {
    id: "creative",
    label: "Creative",
    icon: "pencil",
    defaultPrompt:
      "Draft clear product launch release notes explaining Prompt Coach without hype.",
    audience: "Technical founders and detail-oriented makers",
    missingRequirements: [
      "Concrete before-and-after prompt diff demonstrating real improvement",
      "Specific reader benefit in the opening 35 words",
      "Consistent editorial voice without inflated buzzwords",
    ],
    constraints: [
      "Maximum 180 words total",
      "Zero unverified performance claims or clichés",
      "Scannable sections with direct action CTA",
    ],
    outputFormat: "Headline + lead paragraph + before/after callout + changelog bullets",
    structureSteps: [
      "1. Core Proof — Open with the tangible workflow problem solved.",
      "2. Visual Diff — Show raw input vs structured output inline.",
      "3. Calm CTA — Invite hands-on testing inside the workspace.",
    ],
    coachExample:
      '"Write concise 150-word release notes for Prompt Coach featuring one before/after prompt example and zero marketing fluff."',
    defaultRequirements: {
      type: ["Launch Release Notes", "Editorial Product Brief", "Guided Walkthrough"],
      features: [
        "Before/After Diff, Scannable Copy",
        "Changelog Bullets, Direct CTA",
        "Audience Fit, Tone Guardrails",
      ],
      tech: [
        "MDX Changelog Entry",
        "Structured Copy Blocks",
        "Single-Page Product Update",
      ],
      style: [
        "Grounded, Calm, Zero-Hype",
        "Crisp Technical Editorial",
        "High-Signal Concise Prose",
      ],
    },
  },
];

export type DiscoveryStageId =
  | "idle"
  | "understanding"
  | "identifying"
  | "structuring"
  | "preparing"
  | "completed";

export const DISCOVERY_PROGRESS_STEPS: readonly {
  id: Exclude<DiscoveryStageId, "idle" | "completed">;
  label: string;
}[] = [
  { id: "understanding", label: "Understanding your goal" },
  { id: "identifying", label: "Identifying requirements" },
  { id: "structuring", label: "Structuring the prompt" },
  { id: "preparing", label: "Preparing your workflow" },
];

export type WorkspaceToolId =
  | "requirement-extractor"
  | "constraint-auditor"
  | "architecture-planner";

export const WORKSPACE_TOOLS: readonly {
  id: WorkspaceToolId;
  label: string;
  effectNote: string;
}[] = [
  {
    id: "requirement-extractor",
    label: "Requirement Extractor",
    effectNote: "Extracts implicit scope, user roles, and edge states.",
  },
  {
    id: "constraint-auditor",
    label: "Constraint Auditor",
    effectNote: "Locks responsive bounds, WCAG contrast, and performance gates.",
  },
  {
    id: "architecture-planner",
    label: "Workflow Planner",
    effectNote: "Breaks deliverables into sequenced build checkpoints.",
  },
];

export type PromptCoachTab = "suggestions" | "structure" | "examples";

export interface CoachSuggestionItem {
  id: string;
  title: string;
  detail: string;
}

export const COACH_SUGGESTIONS: readonly CoachSuggestionItem[] = [
  {
    id: "features",
    title: "Be more specific about features",
    detail: "(e.g., core views, filters, checkpoints).",
  },
  {
    id: "stack",
    title: "Mention constraints & format",
    detail: "(e.g., responsive 360px+, TypeScript, scannable output).",
  },
  {
    id: "expectations",
    title: "Add output expectations",
    detail: "(e.g., milestone plan, structure, edge states).",
  },
];

export interface RequirementRowConfig {
  id: "type" | "features" | "tech" | "style";
  label: string;
}

export const REQUIREMENT_ROWS: readonly RequirementRowConfig[] = [
  { id: "type", label: "Project type" },
  { id: "features", label: "Core features" },
  { id: "tech", label: "Tech / Format" },
  { id: "style", label: "Quality bar" },
];

export interface SimulationOutputResult {
  goalInterpretation: string;
  improvedPrompt: string;
  workflowTitle: string;
  workflowChecklist: readonly string[];
  coachMissingItem: string;
}

export function generateDeterministicSimulation({
  prompt,
  scope,
  project,
  contextActive,
  attachmentEnabled,
  activeTool,
  requirementValues,
  iterationCount,
}: {
  prompt: string;
  scope: WorkspaceScopePreset;
  project: WorkspaceProjectItem;
  contextActive: boolean;
  attachmentEnabled: boolean;
  activeTool: WorkspaceToolId;
  requirementValues: { type: string; features: string; tech: string; style: string };
  iterationCount: number;
}): SimulationOutputResult {
  const cleanPrompt = prompt.trim() || scope.defaultPrompt;
  const toolInfo =
    WORKSPACE_TOOLS.find((item) => item.id === activeTool) ?? WORKSPACE_TOOLS[0];

  const goalInterpretation = `Scoped as ${scope.label} (${requirementValues.type}) for ${scope.audience.toLowerCase()}: "${cleanPrompt}"`;

  const lines = [
    `Objective (${scope.label}): ${cleanPrompt}`,
    `Deliverable Type: ${requirementValues.type}`,
    `Core Modules: ${requirementValues.features}`,
    `Tech & Format: ${requirementValues.tech}`,
    `Quality Standard: ${requirementValues.style}`,
  ];

  if (contextActive) {
    lines.push(`Project Context (${project.name}): ${project.contextSnippet}`);
  }
  if (attachmentEnabled) {
    lines.push(`Attached Reference: ${project.attachmentName}`);
  }
  if (iterationCount > 0) {
    lines.push(
      `Iteration Pass #${iterationCount + 1} (${toolInfo.label}): Include explicit empty/error states, 360px–1440px reflow rules, and verifiable acceptance checks.`,
    );
  } else {
    lines.push(
      `Active Coach Guard (${toolInfo.label}): Define edge cases, audience constraints, and clean ${scope.outputFormat.toLowerCase()}.`,
    );
  }

  const workflowChecklist = [
    `Lock ${scope.label.toLowerCase()} scope (${requirementValues.type}) around ${requirementValues.features}`,
    contextActive
      ? `Inject ${project.name} constraints without leaking unrelated project memory`
      : `Run session-isolated without loading persistent project memory`,
    `Validate output using ${requirementValues.tech} & ${requirementValues.style.toLowerCase()} standards`,
    iterationCount > 0
      ? `Verify Pass #${iterationCount + 1} diff improvements and prepare exportable brief`
      : `Produce structured ${scope.outputFormat.toLowerCase()}`,
  ];

  return {
    goalInterpretation,
    improvedPrompt: lines.join("\n"),
    workflowTitle: `${scope.label} Workflow · ${project.name}`,
    workflowChecklist,
    coachMissingItem: scope.missingRequirements[0],
  };
}
