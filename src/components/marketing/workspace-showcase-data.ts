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
    title: "Intelligent Prompt Input",
    description: "Turn ideas into structured prompts.",
    icon: "sparkles",
  },
  {
    id: "coach",
    title: "Prompt Coach",
    description: "Get real-time suggestions and improvements.",
    icon: "graduation-cap",
  },
  {
    id: "context",
    title: "Project Context",
    description: "Keep your work organized and relevant.",
    icon: "layers",
  },
  {
    id: "refine",
    title: "Iterative Refinement",
    description: "Improve, compare, and get better results.",
    icon: "repeat",
  },
];

export interface WorkspaceNavItem {
  id: string;
  label: string;
  icon: AnimatedIconName;
}

export const WORKSPACE_SIDEBAR_NAV: readonly WorkspaceNavItem[] = [
  { id: "ai-workspace", label: "AI Workspace", icon: "house" },
  { id: "projects", label: "Projects", icon: "folder" },
  { id: "playground", label: "Playground", icon: "code" },
  { id: "academy", label: "Academy", icon: "graduation-cap" },
  { id: "memory", label: "Memory", icon: "brain" },
  { id: "settings", label: "Settings", icon: "settings" },
];

export interface WorkspaceProjectItem {
  id: string;
  name: string;
  kind: "dot" | "file" | "note";
}

export const WORKSPACE_PROJECTS: readonly WorkspaceProjectItem[] = [
  { id: "web-app-mvp", name: "Web App MVP", kind: "dot" },
  { id: "brand-assets", name: "Brand Assets", kind: "file" },
  { id: "research-notes", name: "Research Notes", kind: "note" },
];

export interface WorkspaceTaskShortcut {
  id: "web-app" | "analyze-doc" | "create-content" | "plan-project";
  label: string;
  icon: AnimatedIconName;
  rawPrompt: string;
  improvedIntro: string;
  improvedBullets: readonly string[];
  iteratedIntro: string;
  iteratedBullets: readonly string[];
}

export const WORKSPACE_TASK_SHORTCUTS: readonly WorkspaceTaskShortcut[] = [
  {
    id: "web-app",
    label: "Build a web app",
    icon: "code",
    rawPrompt:
      "Create a Next.js app for an online learning platform with courses, progress tracking, and a clean, modern UI.",
    improvedIntro:
      "Build a modern, responsive online learning platform using Next.js (App Router) with the following:",
    improvedBullets: [
      "Course catalog and detail pages",
      "User enrollment and progress tracking",
      "Clean, accessible, and modern UI (Tailwind CSS)",
      "A scalable structure for future features (quiz, certificate, etc.)",
    ],
    iteratedIntro:
      "Deliver an App Router architecture + verified UI spec for the Next.js learning platform:",
    iteratedBullets: [
      "App Router routes: /courses, /courses/[slug], and /dashboard progress tracker",
      "TypeScript course & lesson progress schema with optimistic completion updates",
      "WCAG AA contrast tokens across Light & Dark themes (Tailwind CSS)",
      "Extensible module hooks for quiz checkpoints and completion certificates",
    ],
  },
  {
    id: "analyze-doc",
    label: "Analyze a document",
    icon: "file-text",
    rawPrompt:
      "Summarize our Q4 product research interviews and highlight the top onboarding friction points.",
    improvedIntro:
      "Analyze the Q4 user research transcript set and extract a structured product brief with:",
    improvedBullets: [
      "Executive synthesis anchored to verbatim participant quotes",
      "Top 4 onboarding drop-off triggers ranked by frequency",
      "Actionable UX hypotheses scoped for Web App MVP sprint planning",
      "Explicit list of open questions where sample size is insufficient",
    ],
    iteratedIntro:
      "Produce an evidence-backed research audit with decision criteria:",
    iteratedBullets: [
      "Frequency-weighted friction matrix segmented by first-time vs returning builders",
      "Traceable citations mapped directly to transcript IDs",
      "Low-effort / high-impact fixes for first-session prompt completion",
    ],
  },
  {
    id: "create-content",
    label: "Create content",
    icon: "pencil",
    rawPrompt:
      "Draft product launch release notes explaining NEXORA Prompt Coach without hype or vague claims.",
    improvedIntro:
      "Write clear, grounded release notes introducing NEXORA Prompt Coach covering:",
    improvedBullets: [
      "How live structure suggestions sharpen ambiguous prompts in-place",
      "Scannable before-and-after example tailored to Web App builders",
      "Concrete workflow benefit: requirement discovery and repeatable iteration",
      "Direct, calm editorial voice aligned with NEXORA brand standards",
    ],
    iteratedIntro:
      "Refine the launch note into multi-channel product copy:",
    iteratedBullets: [
      "Lead summary (45 words max) highlighting in-context coaching",
      "Side-by-side prompt diff callout showing added tech & UI clarity",
      "Zero speculative benchmarks or unverified claims",
    ],
  },
  {
    id: "plan-project",
    label: "Plan a project",
    icon: "list-checks",
    rawPrompt:
      "Plan a 4-week milestone schedule to launch the Web App MVP cleanly.",
    improvedIntro:
      "Create a 4-week solo-builder execution plan for launching Web App MVP with:",
    improvedBullets: [
      "Weekly milestone deliverables mapped to architecture & core flows",
      "Explicit UI states, responsive breakpoints, and keyboard QA checkpoints",
      "Scoped out-of-bounds list to prevent mid-sprint feature creep",
      "Production pre-launch readiness checklist and rollback plan",
    ],
    iteratedIntro:
      "Convert the 4-week roadmap into sprint tickets with exit gates:",
    iteratedBullets: [
      "Week 1–2: Schema, routing, and primary prompt workspace components",
      "Week 3: Accessibility contrast, mobile reflow, and edge-state verification",
      "Week 4: Bundle audit, smoke tests, and staged production release",
    ],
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
    detail: "(e.g., quiz, certificates, roles).",
  },
  {
    id: "stack",
    title: "Mention your preferred tech stack",
    detail: "(e.g., Next.js, Tailwind, Postgres).",
  },
  {
    id: "expectations",
    title: "Add output expectations",
    detail: "(e.g., project structure, key pages).",
  },
];

export interface RequirementRowConfig {
  id: "type" | "features" | "tech" | "style";
  label: string;
  values: readonly string[];
}

export const REQUIREMENT_ROWS: readonly RequirementRowConfig[] = [
  {
    id: "type",
    label: "Project type",
    values: ["Web Application", "Full-Stack SaaS MVP", "Developer Tool"],
  },
  {
    id: "features",
    label: "Core features",
    values: [
      "Courses, Progress, Enrollment",
      "Auth, Course Graph, Progress",
      "Modules, Quizzes, Tracking",
    ],
  },
  {
    id: "tech",
    label: "Tech preference",
    values: [
      "Next.js, Tailwind CSS",
      "Next.js App Router, TypeScript",
      "Next.js, Postgres, Tailwind",
    ],
  },
  {
    id: "style",
    label: "UI style",
    values: [
      "Clean, Modern, Accessible",
      "Minimal, Editorial, High-Contrast",
      "Structured Glass, Keyboard-First",
    ],
  },
];
