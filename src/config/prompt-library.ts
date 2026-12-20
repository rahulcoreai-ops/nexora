export type PromptLibraryCategory =
  | "Writing"
  | "Coding"
  | "Research"
  | "Business"
  | "Education"
  | "Marketing"
  | "Productivity"
  | "Creative Work";

export const PROMPT_LIBRARY_CATEGORIES: readonly PromptLibraryCategory[] = [
  "Writing",
  "Coding",
  "Research",
  "Business",
  "Education",
  "Marketing",
  "Productivity",
  "Creative Work",
] as const;

export interface PromptLibraryTemplate {
  id: string;
  title: string;
  category: PromptLibraryCategory;
  summary: string;
  prompt: string;
  tags: readonly string[];
  recommendedDestination: "workspace" | "playground";
  isUserCreated?: boolean;
}

/**
 * Representative curated starter templates for the NEXORA Prompt Library demo.
 * Custom user-created templates and favorites persist locally in browser storage.
 */
export const DEMO_PROMPT_LIBRARY_TEMPLATES: readonly PromptLibraryTemplate[] = [
  {
    id: "lib-writing-clarity-brief",
    title: "Executive Clarity Edit",
    category: "Writing",
    summary:
      "Tighten a rough draft into scannable paragraphs without losing technical nuance or invented claims.",
    prompt:
      "Rewrite this draft for clarity and conciseness. Keep the original meaning intact, eliminate filler transitions, surface key decisions first, and list any ambiguous claims separately rather than guessing.",
    tags: ["editing", "clarity", "concise"],
    recommendedDestination: "playground",
  },
  {
    id: "lib-coding-targeted-refactor",
    title: "Strict TypeScript Refactor Diff",
    category: "Coding",
    summary:
      "Scope an accessibility and validation fix while keeping public types intact and changes minimal.",
    prompt:
      "Audit this React component for accessible keyboard focus order, aria-describedby error associations, and strict TypeScript types. Propose minimal targeted diffs and corresponding test cases.",
    tags: ["typescript", "accessibility", "diff"],
    recommendedDestination: "playground",
  },
  {
    id: "lib-coding-architecture-review",
    title: "Module Boundary Audit",
    category: "Coding",
    summary:
      "Evaluate state isolation, failure modes, and cleanup logic before writing implementation code.",
    prompt:
      "Inspect the module responsibilities and list side effects, timer cleanup risks, and interface boundaries. Recommend the smallest structural change without introducing extra dependencies.",
    tags: ["architecture", "audit"],
    recommendedDestination: "workspace",
  },
  {
    id: "lib-research-synthesis-matrix",
    title: "Evidence Comparison Matrix",
    category: "Research",
    summary:
      "Compare multiple sources systematically while flagging unsupported extrapolations.",
    prompt:
      "Synthesize the supplied notes into a structured comparison table (claim, evidence quality, assumptions, and open gaps). Mark any unverified claim explicitly as needing primary citation.",
    tags: ["synthesis", "matrix", "citation"],
    recommendedDestination: "workspace",
  },
  {
    id: "lib-business-spec-discovery",
    title: "Product Requirement Discovery Brief",
    category: "Business",
    summary:
      "Turn an ambiguous stakeholder idea into explicit scope, non-goals, and measurable acceptance criteria.",
    prompt:
      "Convert this rough product idea into a structured specification: target user, core job-to-be-done, explicit non-goals, acceptance criteria, and key risks before sprint planning.",
    tags: ["spec", "product", "discovery"],
    recommendedDestination: "workspace",
  },
  {
    id: "lib-education-rubric-practice",
    title: "Spaced-Repetition Study Guide",
    category: "Education",
    summary:
      "Build active-recall questions and rubric checkpoints tailored to a student's weak spots.",
    prompt:
      "Create a structured study session covering the provided syllabus topic: 3 progressive active-recall prompts, common misconceptions to avoid, and a self-check rubric.",
    tags: ["study", "rubric", "recall"],
    recommendedDestination: "playground",
  },
  {
    id: "lib-marketing-honest-positioning",
    title: "No-Hype Product Positioning Outline",
    category: "Marketing",
    summary:
      "Draft landing page hero copy and workflow blocks grounded strictly in real capabilities.",
    prompt:
      "Draft a structured landing page outline highlighting concrete user workflows, real plan boundaries, and clear primary CTAs. Avoid fabricated statistics, buzzwords, or exaggerated guarantees.",
    tags: ["positioning", "copy", "landing"],
    recommendedDestination: "playground",
  },
  {
    id: "lib-productivity-decision-memo",
    title: "10-Minute Decision Memo",
    category: "Productivity",
    summary:
      "Structure options, reversible vs irreversible trade-offs, and concrete next owners.",
    prompt:
      "Turn these rough meeting notes into a 1-page decision brief: context, 2–3 evaluated options, trade-offs, chosen direction, and immediate next actions with clear owners.",
    tags: ["memo", "decisions", "notes"],
    recommendedDestination: "workspace",
  },
  {
    id: "lib-creative-world-consistency",
    title: "Visual Tone & Narrative Guardrails",
    category: "Creative Work",
    summary:
      "Define stylistic constraints, sensory motifs, and pacing rules before generating long-form work.",
    prompt:
      "Establish a concise creative brief defining voice, pacing rhythm, visual motifs, and explicit elements to exclude so multi-part scenes remain cohesive.",
    tags: ["creative", "constraints", "tone"],
    recommendedDestination: "workspace",
  },
] as const;
