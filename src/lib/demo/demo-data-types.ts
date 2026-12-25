import type { AnimatedIconName } from "@/components/ui/animated-icon";
import type { ChatToolId } from "@/components/dashboard/chat/chat-types";
import type { AuthRole } from "@/lib/auth/types";
import type {
  ChatMessage,
  ConversationRecord,
  CustomerUsageSnapshot,
} from "@/lib/dashboard/types";

export type DemoPlanLabel = "Free Explorer" | "Pro Creator" | "Master Creator";

export type DemoConversationCategory =
  | "AI & Technology"
  | "Learning & Education"
  | "Productivity & Business"
  | "Creative Work";

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  avatarInitials: string;
  role: AuthRole;
  accountType: "Customer";
  status: "Active";
  emailVerified: boolean;
  planLabel: DemoPlanLabel;
  onboardingCompleted: boolean;
  createdAt: string;
  bio: string;
  location: string;
}

export interface DemoConversationRow {
  id: string;
  publicChatId: string;
  userId: string;
  title: string;
  category: DemoConversationCategory;
  hoursAgo: number;
  pinned: boolean;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DemoMessageRow {
  id: string;
  conversationId: string;
  userId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  status: "complete" | "stopped" | "backend-unconfigured";
  modelId: string;
}

export interface DailyUsageEntry {
  dayLabel: string;
  creditsUsed: number;
  promptsSubmitted: number;
}

export interface ModelUsageEntry {
  modelId: string;
  label: string;
  creditsUsed: number;
  percentage: number;
}

export interface DemoUsageRecord {
  userId: string;
  monthlyAllowance: number;
  averageDailyUsage: number;
  dailyHistory: readonly DailyUsageEntry[];
  modelDistribution: readonly ModelUsageEntry[];
}

export interface DemoUsageSummary extends CustomerUsageSnapshot {
  remainingCredits: number;
  usagePercentage: number;
  totalPrompts: number;
  totalConversations: number;
  averageDailyUsage: number;
  dailyHistory: readonly DailyUsageEntry[];
  modelDistribution: readonly ModelUsageEntry[];
  isDemoData: true;
}

export interface DemoProject {
  id: string;
  userId: string;
  name: string;
  description: string;
  category: string;
  createdAt: string;
  updatedAt: string;
  status: "Active" | "In Progress" | "Completed";
  progress: number;
  conversationIds: readonly string[];
  isDemoData?: boolean;
}

export interface DemoCourse {
  id: string;
  title: string;
  instructorPlaceholder: string;
  completedLessons: number;
  totalLessons: number;
  progressPercentage?: number;
  lastAccessedAt: string;
  status: "In Progress" | "Completed" | "Active";
}

export interface DemoLearningRecord {
  userId: string;
  totalLearningHours: number;
  currentStreakDays: number;
  courses: readonly Omit<DemoCourse, "progressPercentage">[];
}

export interface DemoLearningSummary {
  enrolledCoursesCount: number;
  completedLessons: number;
  totalLessons: number;
  totalLearningHours: number;
  currentStreakDays: number;
  overallProgressPercentage: number;
  courses: readonly (DemoCourse & { progressPercentage: number })[];
  isDemoData: true;
}

export interface DemoAchievement {
  id: string;
  userId: string;
  title: string;
  description: string;
  unlockedAt: string;
  icon: AnimatedIconName;
  completed: boolean;
}

export interface DemoNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  category: "Workspace" | "Projects" | "Learning" | "Usage";
}

export interface DemoPreference {
  userId: string;
  defaultModelId: string;
  themePreference: "system" | "dark" | "light";
  compactMode: boolean;
  promptCoachSuggestions: boolean;
}

export interface DemoSubscription {
  userId: string;
  planId: string;
  planLabel: DemoPlanLabel;
  billingCycle: "monthly" | "yearly";
  status: "Active";
  monthlyCredits: number;
  renewsAt: string | null;
}

export interface DemoDataset {
  version: string;
  generatedAt: string;
  demoUsers: readonly DemoUser[];
  conversations: readonly DemoConversationRow[];
  messages: readonly DemoMessageRow[];
  usage: readonly DemoUsageRecord[];
  projects: readonly DemoProject[];
  learning: readonly DemoLearningRecord[];
  achievements: readonly DemoAchievement[];
  notifications: readonly DemoNotification[];
  preferences: readonly DemoPreference[];
  subscriptions: readonly DemoSubscription[];
}

export interface PersistedUserDemoOverlay {
  conversations: ConversationRecord[];
  notifications: DemoNotification[];
  preferences: DemoPreference;
  profilePatch: Partial<Pick<DemoUser, "name" | "bio" | "location">>;
  courseProgressOverrides: Record<string, number>;
  selectedToolByConversationId?: Record<string, ChatToolId | null>;
  extraCreditsUsed: number;
}

export interface PersistedDemoStorage {
  version: string;
  activeUserId: string;
  overlaysByUser: Record<string, PersistedUserDemoOverlay>;
}

export type { ChatMessage, ConversationRecord };
