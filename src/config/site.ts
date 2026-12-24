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
    badge: "START FREE",
    summary:
      "Start learning structured prompting and working inside the adaptive workspace.",
    usageNote: "Configurable usage limits",
    featured: false,
    ctaLabel: "Start for Free",
    ctaHref: "#get-started",
    features: [
      "Basic AI Workspace",
      "Beginner Academy",
      "Basic Prompt Coach",
      "Essential Memory",
      "Starter Prompt Playground",
    ],
  },
  {
    id: "ai-plus",
    name: "AI Plus",
    badge: "MORE ROOM TO CREATE",
    summary:
      "Deeper prompt coaching, expanded academy tracks, and persistent project context for serious builders and learners.",
    usageNote: "Higher configurable usage",
    featured: true,
    ctaLabel: "Explore AI Plus",
    ctaHref: "#pricing",
    features: [
      "Higher configurable AI usage",
      "Advanced Prompt Coach",
      "Expanded Academy tracks",
      "More Prompt Playground capabilities",
      "Persistent project context",
      "Advanced projects and workflows",
    ],
  },
] as const;

export interface AcademyTier {
  id: string;
  level: string;
  icon: "sprout" | "layers" | "box" | "waypoints" | "crown";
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
    icon: "sprout",
    focus: "Prompt basics, clear context, and output definition.",
    progressPercent: 100,
    challenge: "Rewrite a vague one-line request into a structured task brief.",
    exercise: "Define audience, deliverable format, and two explicit boundaries.",
    quizSample: "Which missing input causes the highest output ambiguity?",
    milestone: "Core Spec Builder — verified by practical rubric.",
  },
  {
    id: "intermediate",
    level: "Intermediate",
    icon: "layers",
    focus: "Task framing, constraints, examples, and deliberate iteration.",
    progressPercent: 72,
    challenge: "Guide style and tone using two contrast examples without over-constraining.",
    exercise: "Compare zero-shot vs few-shot behavior on a real planning task.",
    quizSample: "When should negative constraints replace stylistic adjectives?",
    milestone: "Structured Iterator — verified by practical rubric.",
  },
  {
    id: "advanced",
    level: "Advanced",
    icon: "box",
    focus: "Context engineering, task decomposition, chaining, and evaluation.",
    progressPercent: 48,
    challenge: "Split a multi-step research synthesis into verifiable intermediate checks.",
    exercise: "Attach scoped project context while isolating unrelated notes.",
    quizSample: "How do you prevent context drift across chained steps?",
    milestone: "Context Architect — verified by practical rubric.",
  },
  {
    id: "pro",
    level: "Pro",
    icon: "waypoints",
    focus: "Reusable prompt systems, tool use boundaries, and workflow design.",
    progressPercent: 25,
    challenge: "Design a parameterized prompt template with explicit acceptance criteria.",
    exercise: "Evaluate three variants against clarity, grounding, and edge-case handling.",
    quizSample: "What belongs in a reusable system brief vs per-run input?",
    milestone: "Workflow Designer — verified by practical rubric.",
  },
  {
    id: "master",
    level: "Master",
    icon: "crown",
    focus: "AI system design, robust context architecture, and capstone builds.",
    progressPercent: 10,
    challenge: "Architect an end-to-end human-in-the-loop review workflow.",
    exercise: "Audit failure modes, memory isolation, and evaluation rubrics.",
    quizSample: "How do you separate one-off corrections from durable preferences?",
    milestone: "Capstone Readiness — verified by practical rubric.",
  },
] as const;

export interface AcademyDeckCardItem {
  id: string;
  label: string;
  icon: "sprout" | "layers" | "box" | "waypoints" | "crown" | "book-open-text";
  description?: string;
  href?: string;
}

export const ACADEMY_DECK_CARDS: readonly AcademyDeckCardItem[] = [
  ...ACADEMY_TIERS.map((tier) => ({
    id: tier.id,
    label: tier.level,
    icon: tier.icon,
  })),
  {
    id: "prompt-library",
    label: "Prompt Library",
    icon: "book-open-text",
    description: "Explore structured, reusable AI prompts.",
    href: "/prompt-library",
  },
] as const;

export interface PlaygroundVariantLine {
  label: string;
  value: string;
}

export interface PlaygroundScenario {
  id: string;
  title: string;
  icon: "layers" | "code-xml";
  originalPrompt: string;
  improvedPrompt: string;
  variants: readonly {
    id: string;
    label: string;
    prompt: string;
    structuredLines: readonly PlaygroundVariantLine[];
    outputSummary: string;
    tradeOff: string;
  }[];
}

export const PLAYGROUND_SCENARIOS: readonly PlaygroundScenario[] = [
  {
    id: "product-brief",
    title: "Product Spec Clarification",
    icon: "layers",
    originalPrompt: "Help me write a landing page for my study app.",
    improvedPrompt:
      "Draft a structured landing page outline for a spaced-repetition study app targeting university students. Include hero positioning, three concrete workflow steps (e.g., create study sets, review with spaced repetition, track progress), and clear, honest free-tier boundaries (e.g., limited study sets and essential features).",
    variants: [
      {
        id: "concise",
        label: "Concise Spec",
        prompt:
          "Audience: university students. Goal: landing page outline (hero + 3 steps + honest free tier). Tone: calm, direct, and clear. Constraints: no fabricated metrics, keep it concise and actionable.",
        structuredLines: [
          { label: "Audience", value: "university students." },
          {
            label: "Goal",
            value: "landing page outline (hero + 3 steps + honest free tier).",
          },
          { label: "Tone", value: "calm, direct, and clear." },
          {
            label: "Constraints",
            value: "no fabricated metrics, keep it concise and actionable.",
          },
        ],
        outputSummary:
          "Produces a tight 5-block wireframe with scannable copy and clear hierarchy in one pass.",
        tradeOff: "Fastest to review, lighter on edge-case copy notes.",
      },
      {
        id: "critique",
        label: "Structured Critique",
        prompt:
          "Audience: university students comparing spaced-repetition tools. Objective: surface gaps before drafting landing page copy. Missing requirements: course deck limits, import workflow, review cadence. Quality criteria: verifiable workflow clarity and plain language. Constraints: no invented social proof or unverified benchmarks. Potential ambiguity: guest preview vs free account limits.",
        structuredLines: [
          {
            label: "Audience",
            value: "university students comparing spaced-repetition study tools.",
          },
          {
            label: "Objective",
            value: "diagnose messaging gaps before drafting final section copy.",
          },
          {
            label: "Missing requirements",
            value: "deck import format, offline review rules, free-tier study set limit.",
          },
          {
            label: "Quality criteria",
            value: "scannable hierarchy, honest feature scope, verifiable steps.",
          },
          {
            label: "Constraints",
            value: "no fabricated student testimonials, ratings, or pass-rate claims.",
          },
          {
            label: "Potential ambiguity",
            value: "clarify how spaced-repetition intervals adapt after missed days.",
          },
        ],
        outputSummary:
          "Audits missing product facts and pricing boundaries first, then delivers an aligned outline.",
        tradeOff: "Adds a diagnostic pass up front in exchange for fewer revisions later.",
      },
      {
        id: "stepwise",
        label: "Stepwise Plan",
        prompt:
          "Step 1: Understand the goal — clarify exam retention value for students. Step 2: Define requirements — hero positioning, 3 study steps, transparent free tier. Step 3: Structure the solution — map each student workflow moment to a page block. Step 4: Produce the output — draft concise copy blocks and CTA labels. Step 5: Validate the result — check tone clarity and zero unverified claims.",
        structuredLines: [
          {
            label: "Step 1: Understand the goal",
            value: "focus on predictable exam retention for university students.",
          },
          {
            label: "Step 2: Define requirements",
            value: "hero positioning, 3 workflow steps, and transparent free-tier limits.",
          },
          {
            label: "Step 3: Structure the solution",
            value: "pair study-set creation, spaced review, and progress visibility.",
          },
          {
            label: "Step 4: Produce the output",
            value: "assemble clean headline, step copy, and grounded CTA microcopy.",
          },
          {
            label: "Step 5: Validate the result",
            value: "confirm zero invented metrics and direct, calm student tone.",
          },
        ],
        outputSummary:
          "Builds an auditable section-by-section blueprint connecting student friction to clear product blocks.",
        tradeOff: "Slightly longer structured reasoning; easiest for design and copy handoff.",
      },
    ],
  },
  {
    id: "code-review",
    title: "Technical Refactor Brief",
    icon: "code-xml",
    originalPrompt: "Fix this React form so it validates better.",
    improvedPrompt:
      "Review this client-side signup form for accessibility and deterministic input validation in React TypeScript. Preserve existing exported types, keep keyboard focus order intact, bind errors with aria-describedby, and return minimal targeted diffs with unit tests.",
    variants: [
      {
        id: "concise",
        label: "Concise Spec",
        prompt:
          "Audience: frontend TypeScript engineers. Goal: harden client-side validation + aria-describedby error binding. Tone: precise, diff-focused, terse. Constraints: zero breaking API changes, include focused Vitest assertions.",
        structuredLines: [
          { label: "Audience", value: "frontend engineers maintaining strict React TypeScript." },
          {
            label: "Goal",
            value: "fix field validation timing and aria-describedby error associations.",
          },
          { label: "Tone", value: "precise, technical, and diff-oriented." },
          {
            label: "Constraints",
            value: "no new form dependencies, keep public component props backwards-compatible.",
          },
        ],
        outputSummary:
          "Pinpoints unbound invalid states and generates a minimal patch with unit test assertions.",
        tradeOff: "Assumes surrounding submit transport and server contract stay unchanged.",
      },
      {
        id: "critique",
        label: "Structured Critique",
        prompt:
          "Audience: React accessibility & form maintainers. Objective: separate WCAG focus defects from schema validation rules. Missing requirements: blur vs submit validation timing, screen-reader live announcement. Quality criteria: full keyboard operability and deterministic error copy. Constraints: avoid re-rendering unrelated sibling inputs. Potential ambiguity: password rule visibility before first blur.",
        structuredLines: [
          {
            label: "Audience",
            value: "engineering reviewers auditing accessibility and state safety.",
          },
          {
            label: "Objective",
            value: "isolate keyboard focus issues from input schema validation gaps.",
          },
          {
            label: "Missing requirements",
            value: "first-invalid-field focus handoff and server error reconciliation.",
          },
          {
            label: "Quality criteria",
            value: "aria-invalid sync, non-shifting inline helper layout, strict types.",
          },
          {
            label: "Constraints",
            value: "preserve existing DOM landmarks and avoid full form rewrite.",
          },
          {
            label: "Potential ambiguity",
            value: "define whether password strength validates on change or blur.",
          },
        ],
        outputSummary:
          "Surfaces focus management and ARIA edge cases separately before proposing schema updates.",
        tradeOff: "More diagnostic commentary before patch output; prevents brittle UX fixes.",
      },
      {
        id: "stepwise",
        label: "Stepwise Plan",
        prompt:
          "Step 1: Understand the goal — audit current validation triggers and focus traps. Step 2: Define requirements — specify boundary schema checks for email and password. Step 3: Structure the solution — map each error key to an id and aria-describedby attribute. Step 4: Produce the output — apply targeted handler and JSX patch. Step 5: Validate the result — run typecheck and keyboard validation test suite.",
        structuredLines: [
          {
            label: "Step 1: Understand the goal",
            value: "audit existing onSubmit/onBlur flow and focus order.",
          },
          {
            label: "Step 2: Define requirements",
            value: "list deterministic field rules and required inline feedback messages.",
          },
          {
            label: "Step 3: Structure the solution",
            value: "bind each error slot to input via aria-invalid and aria-describedby.",
          },
          {
            label: "Step 4: Produce the output",
            value: "write minimal TypeScript refactor keeping existing props intact.",
          },
          {
            label: "Step 5: Validate the result",
            value: "verify keyboard navigation, screen-reader text, and strict typecheck.",
          },
        ],
        outputSummary:
          "Produces a sequenced refactor checklist pairing every boundary rule with a verifiable test case.",
        tradeOff: "Highest upfront rigor; ideal for shared component library forms.",
      },
    ],
  },
] as const;
