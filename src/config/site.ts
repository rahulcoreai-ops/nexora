export interface NavItem {
  label: string;
  href: string;
}

export const SITE_NAV_ITEMS: readonly NavItem[] = [
  { label: "Product", href: "#how-it-works" },
  { label: "Academy", href: "#academy" },
  { label: "Playground", href: "#playground" },
  { label: "Pricing", href: "#pricing" },
] as const;

export interface PlanDefinition {
  id: "free-explorer" | "ai-plus";
  name: string;
  badge: string;
  summary: string;
  usageNote: string;
  featured: boolean;
  ctaLabel: string;
  ctaHref: string;
  features: readonly string[];
}

/**
 * Server-configurable plan catalog placeholder for Phase 6 UI.
 * Final pricing, quotas, and entitlements will be hydrated from server configuration.
 */
export const PLAN_CATALOG: readonly PlanDefinition[] = [
  {
    id: "free-explorer",
    name: "Free Explorer",
    badge: "Launch Tier",
    summary:
      "Start learning structured prompting and working inside the adaptive workspace.",
    usageNote: "Usage limits apply · Server-configurable entitlements",
    featured: false,
    ctaLabel: "Start for Free",
    ctaHref: "#get-started",
    features: [
      "Start learning",
      "Basic AI workspace access",
      "Beginner Academy",
      "Basic Prompt Playground",
    ],
  },
  {
    id: "ai-plus",
    name: "AI Plus",
    badge: "Extended Access",
    summary:
      "Deeper prompt coaching, expanded academy tracks, and persistent project context.",
    usageNote: "Higher configurable AI usage · Usage limits apply",
    featured: true,
    ctaLabel: "Explore AI Plus",
    ctaHref: "#get-started",
    features: [
      "Higher configurable AI usage",
      "Advanced Prompt Coach",
      "Broader Academy access",
      "More Playground capabilities",
      "Advanced project and context features",
    ],
  },
] as const;

export interface AcademyTier {
  id: string;
  level: string;
  focus: string;
  progressPercent: number;
  challenge: string;
  exercise: string;
  quizSample: string;
  milestone: string;
}

export const ACADEMY_TIERS: readonly AcademyTier[] = [
  {
    id: "beginner",
    level: "Beginner",
    focus: "Prompt basics, clear context, and output definition.",
    progressPercent: 100,
    challenge: "Rewrite a vague one-line request into a structured task brief.",
    exercise: "Define audience, deliverable format, and two explicit boundaries.",
    quizSample: "Which missing input causes the highest output ambiguity?",
    milestone: "Core Spec Builder — verified by practical rubric",
  },
  {
    id: "intermediate",
    level: "Intermediate",
    focus: "Task framing, constraints, examples, and deliberate iteration.",
    progressPercent: 72,
    challenge: "Guide style and tone using two contrast examples without over-constraining.",
    exercise: "Compare zero-shot vs few-shot behavior on a real planning task.",
    quizSample: "When should negative constraints replace stylistic adjectives?",
    milestone: "Structured Iterator — verified by practical rubric",
  },
  {
    id: "advanced",
    level: "Advanced",
    focus: "Context engineering, task decomposition, chaining, and evaluation.",
    progressPercent: 48,
    challenge: "Split a multi-step research synthesis into verifiable intermediate checks.",
    exercise: "Attach scoped project context while isolating unrelated notes.",
    quizSample: "How do you prevent context drift across chained steps?",
    milestone: "Context Architect — verified by practical rubric",
  },
  {
    id: "pro",
    level: "Pro",
    focus: "Reusable prompt systems, tool use boundaries, and workflow design.",
    progressPercent: 25,
    challenge: "Design a parameterized prompt template with explicit acceptance criteria.",
    exercise: "Evaluate three variants against clarity, grounding, and edge-case handling.",
    quizSample: "What belongs in a reusable system brief vs per-run input?",
    milestone: "Workflow Designer — verified by practical rubric",
  },
  {
    id: "master",
    level: "Master",
    focus: "AI system design, robust context architecture, and capstone builds.",
    progressPercent: 10,
    challenge: "Architect an end-to-end human-in-the-loop review workflow.",
    exercise: "Audit failure modes, memory isolation, and evaluation rubrics.",
    quizSample: "How do you separate one-off corrections from durable preferences?",
    milestone: "Capstone Readiness — verified by practical rubric",
  },
] as const;

export interface PlaygroundScenario {
  id: string;
  title: string;
  originalPrompt: string;
  improvedPrompt: string;
  variants: readonly {
    id: string;
    label: string;
    prompt: string;
    outputSummary: string;
    tradeOff: string;
  }[];
}

export const PLAYGROUND_SCENARIOS: readonly PlaygroundScenario[] = [
  {
    id: "product-brief",
    title: "Product Spec Clarification",
    originalPrompt: "Help me write a landing page for my study app.",
    improvedPrompt:
      "Draft a structured landing page outline for a spaced-repetition study app targeting university students. Include hero positioning, 3 concrete workflow steps, and clear free-tier boundaries without fabricated metrics.",
    variants: [
      {
        id: "concise",
        label: "Concise Spec",
        prompt:
          "Audience: university students. Goal: landing page outline (hero + 3 steps + honest free tier). Tone: calm, direct. Avoid hype.",
        outputSummary:
          "Produces a tight 5-block wireframe with scannable copy and clear hierarchy in one pass.",
        tradeOff: "Fastest to review; lighter on edge-case copy notes.",
      },
      {
        id: "critique",
        label: "Structured Critique",
        prompt:
          "First list 3 missing product constraints for a student study app landing page, then propose the headline and section flow.",
        outputSummary:
          "Surfaces target course types and pricing questions before generating final page sections.",
        tradeOff: "Adds a brief discovery turn in exchange for higher alignment.",
      },
      {
        id: "stepwise",
        label: "Stepwise Plan",
        prompt:
          "Create a 2-stage output: (1) Messaging table mapping student pain to product feature; (2) Section-by-section wireframe.",
        outputSummary:
          "Connects each page section directly to a verifiable student workflow outcome.",
        tradeOff: "Slightly longer output; easiest to hand off to design.",
      },
    ],
  },
  {
    id: "code-review",
    title: "Technical Refactor Brief",
    originalPrompt: "Fix this React form so it validates better.",
    improvedPrompt:
      "Review this client-side signup form for accessibility and input validation. Keep existing TypeScript types strict, preserve keyboard focus order, and return minimal targeted diffs.",
    variants: [
      {
        id: "concise",
        label: "Concise Spec",
        prompt:
          "Audit form validation + aria-describedby error binding in TypeScript. Return minimal diff and test cases.",
        outputSummary:
          "Pinpoints missing aria-invalid bindings and produces a focused patch.",
        tradeOff: "Assumes surrounding state management stays unchanged.",
      },
      {
        id: "critique",
        label: "Structured Critique",
        prompt:
          "Identify UX and accessibility gaps first (focus, announcements, server error display), then propose the schema update.",
        outputSummary:
          "Separates accessibility findings from validation logic before code edits.",
        tradeOff: "More diagnostic detail before implementation.",
      },
      {
        id: "stepwise",
        label: "Stepwise Plan",
        prompt:
          "List failing edge cases, define boundary schema rules, then map each rule to an accessible inline error state.",
        outputSummary:
          "Produces a testable matrix pairing edge cases with DOM assertions.",
        tradeOff: "Best for shared team components; slightly more verbose.",
      },
    ],
  },
] as const;
