import type { AnimatedIconName } from "@/components/ui/animated-icon";

export interface ChatActionLink {
  label: string;
  href: string;
}

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  action?: ChatActionLink;
}

export interface ChatQuickAction {
  id: string;
  label: string;
  prompt: string;
  icon: AnimatedIconName;
  responseKey: ChatbotTopicKey;
}

export type ChatbotTopicKey =
  | "how-it-works"
  | "workspace"
  | "academy"
  | "playground"
  | "prompt-library"
  | "pricing"
  | "get-started"
  | "fallback";

export const CHAT_QUICK_ACTIONS: readonly ChatQuickAction[] = [
  {
    id: "qa-how-it-works",
    label: "How NEXORA Works?",
    prompt: "How NEXORA works?",
    icon: "layers",
    responseKey: "how-it-works",
  },
  {
    id: "qa-workspace",
    label: "Explore AI Workspace",
    prompt: "Tell me about AI Workspace.",
    icon: "monitor",
    responseKey: "workspace",
  },
  {
    id: "qa-academy",
    label: "Academy & Tracks",
    prompt: "How does the Academy work?",
    icon: "graduation-cap",
    responseKey: "academy",
  },
  {
    id: "qa-library",
    label: "Prompt Library",
    prompt: "What is Prompt Library?",
    icon: "book-open-text",
    responseKey: "prompt-library",
  },
  {
    id: "qa-pricing",
    label: "Pricing & Plans",
    prompt: "What plans and pricing are available?",
    icon: "tag",
    responseKey: "pricing",
  },
  {
    id: "qa-get-started",
    label: "Get Started",
    prompt: "How do I get started with NEXORA?",
    icon: "rocket",
    responseKey: "get-started",
  },
] as const;

interface ChatbotTopicResponse {
  content: string;
  action?: ChatActionLink;
  keywords: readonly string[];
}

const TOPIC_RESPONSES: Record<ChatbotTopicKey, ChatbotTopicResponse> = {
  "how-it-works": {
    content:
      "NEXORA combines an Adaptive AI Workspace with a structured Prompt Engineering Academy. You share a goal, clarify requirements with Context and Prompt Coach, iterate in Prompt Playground, and save reusable templates in Prompt Library.",
    action: { label: "See How It Works", href: "/#how-it-works" },
    keywords: [
      "how",
      "work",
      "overview",
      "what is nexora",
      "about nexora",
      "ecosystem",
      "adaptive intelligence",
      "memory",
    ],
  },
  workspace: {
    content:
      "AI Workspace keeps your prompt input, project context, Requirement Discovery, and Prompt Coach suggestions in one unified view so your drafts evolve into structured prompts.",
    action: { label: "Explore AI Workspace", href: "/#workspace" },
    keywords: ["workspace", "coach", "requirement", "context", "draft"],
  },
  academy: {
    content:
      "Prompt Engineering Academy teaches structured prompting across five progressive stages — Beginner, Intermediate, Advanced, Pro, and Master — using practical challenges, exercises, and rubric-verified milestones.",
    action: { label: "Explore Academy", href: "/#academy" },
    keywords: [
      "academy",
      "track",
      "stage",
      "learn",
      "beginner",
      "intermediate",
      "advanced",
      "master",
      "quiz",
      "course",
    ],
  },
  playground: {
    content:
      "Prompt Playground lets you compare Original vs Improved prompts side-by-side across structured variations before committing a pattern to your workflow.",
    action: { label: "Open Prompt Playground", href: "/#playground" },
    keywords: ["playground", "compare", "variant", "variation", "diff"],
  },
  "prompt-library": {
    content:
      "Prompt Library is a curated collection of ready-to-use prompt templates. You can discover, save, organize, and reuse prompts for writing, coding, research, and more.",
    action: { label: "Open Prompt Library", href: "/prompt-library" },
    keywords: ["library", "template", "templates", "collection", "saved", "reuse"],
  },
  pricing: {
    content:
      "NEXORA offers Free Explorer (₹0, always free) to start learning and working, alongside AI Plus with admin-configurable quotas and Monthly or Yearly billing options. Usage limits and entitlements remain transparent and configurable.",
    action: { label: "View Pricing & Plans", href: "/#pricing" },
    keywords: ["price", "pricing", "plan", "plans", "free", "plus", "cost", "billing", "subscription"],
  },
  "get-started": {
    content:
      "You can start immediately in the interactive AI Workspace demo, browse starter templates in Prompt Library, or explore the five ecosystem modules in the Get Started section.",
    action: { label: "Go to Get Started", href: "/#get-started" },
    keywords: ["start", "started", "begin", "sign up", "onboard", "try"],
  },
  fallback: {
    content:
      "I'm not fully sure about that yet. You can explore the available NEXORA sections or ask me about our current features.",
    keywords: [],
  },
};

export const INITIAL_CHAT_MESSAGES: readonly ChatMessageItem[] = [
  {
    id: "seed-user-prompt-library",
    role: "user",
    content: "What is Prompt Library?",
    timestamp: "Today",
  },
  {
    id: "seed-assistant-prompt-library",
    role: "assistant",
    content: TOPIC_RESPONSES["prompt-library"].content,
    timestamp: "Today",
    action: TOPIC_RESPONSES["prompt-library"].action,
  },
] as const;

export function resolveChatbotResponse(
  query: string,
  explicitTopic?: ChatbotTopicKey,
): Omit<ChatMessageItem, "id" | "role" | "timestamp"> {
  if (explicitTopic) {
    const chosen = TOPIC_RESPONSES[explicitTopic];
    return {
      content: chosen.content,
      action: chosen.action,
    };
  }

  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return { content: TOPIC_RESPONSES.fallback.content };
  }

  // Order more specific product modules before broad "how/overview" matches
  const matchOrder: readonly ChatbotTopicKey[] = [
    "prompt-library",
    "workspace",
    "academy",
    "playground",
    "pricing",
    "get-started",
    "how-it-works",
  ];

  for (const key of matchOrder) {
    const spec = TOPIC_RESPONSES[key];
    if (spec.keywords.some((kw) => normalized.includes(kw))) {
      return {
        content: spec.content,
        action: spec.action,
      };
    }
  }

  return { content: TOPIC_RESPONSES.fallback.content };
}

export function formatChatTimestamp(date = new Date()): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
