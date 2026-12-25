export type ConversationGroup =
  | "Today"
  | "Yesterday"
  | "Previous 7 Days"
  | "Older";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  status?: "complete" | "stopped" | "failed" | "backend-unconfigured";
  modelId?: string;
}

export interface ConversationRecord {
  id: string;
  publicChatId: string;
  userId: string;
  title: string;
  pinned: boolean;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface CustomerUsageSnapshot {
  usedCredits: number;
  totalCredits: number;
  planLabel: string;
  isLiveMetering: boolean;
}

export interface DashboardModelOption {
  id: string;
  label: string;
  badge: string;
  available: boolean;
}

export const DASHBOARD_MODELS: readonly DashboardModelOption[] = [
  { id: "nexora-adaptive", label: "NEXORA Adaptive", badge: "Default", available: true },
  { id: "gpt-5-preview", label: "GPT-5 (Preview)", badge: "API Key Required", available: false },
] as const;

export const DASHBOARD_WORKSPACES: readonly {
  id: string;
  label: string;
  href: string;
}[] = [
  { id: "ai-workspace", label: "AI Workspace", href: "/dashboard" },
  { id: "playground", label: "Prompt Playground", href: "/dashboard/playground" },
  { id: "projects", label: "My Projects", href: "/dashboard/projects" },
  { id: "library", label: "Prompt Library", href: "/dashboard/library" },
] as const;
