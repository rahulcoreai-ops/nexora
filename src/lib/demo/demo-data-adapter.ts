import type { ConversationRecord } from "@/lib/dashboard/types";
import { DEMO_CUSTOMER_ID, DEMO_DATASET } from "@/lib/demo/demo-data";
import type {
  DemoAchievement,
  DemoLearningSummary,
  DemoNotification,
  DemoPreference,
  DemoProject,
  DemoSubscription,
  DemoUsageSummary,
  DemoUser,
} from "@/lib/demo/demo-data-types";
import {
  buildLearningSummary,
  buildUsageSummaryForRecord,
  sortConversations,
} from "@/lib/demo/demo-data-utils";

export function getDemoUsers(): readonly DemoUser[] {
  return DEMO_DATASET.demoUsers;
}

export function getDemoUserById(userId: string): DemoUser | null {
  return DEMO_DATASET.demoUsers.find((u) => u.id === userId) ?? null;
}

export function getDemoUserByEmail(email: string): DemoUser | null {
  const normalized = email.trim().toLowerCase();
  return (
    DEMO_DATASET.demoUsers.find((u) => u.email.toLowerCase() === normalized) ??
    null
  );
}

export function resolveDemoUserId(candidateId?: string | null): string {
  if (candidateId && getDemoUserById(candidateId)) {
    return candidateId;
  }
  return DEMO_CUSTOMER_ID;
}

export function getDemoConversationsForUser(
  userId: string,
  nowMs: number = Date.now(),
  includeArchived = false,
): ConversationRecord[] {
  const user = getDemoUserById(userId);
  if (!user) return [];

  const rows = DEMO_DATASET.conversations.filter((c) => c.userId === userId);
  const messagesByConv = new Map<string, ConversationRecord["messages"]>();

  for (const msg of DEMO_DATASET.messages) {
    if (msg.userId !== userId) continue;
    const list = messagesByConv.get(msg.conversationId) ?? [];
    list.push({
      id: msg.id,
      role: msg.role,
      content: msg.content,
      createdAt: msg.createdAt,
      status: msg.status,
      modelId: msg.modelId,
    });
    messagesByConv.set(msg.conversationId, list);
  }

  const records: ConversationRecord[] = rows.map((row) => {
    const updatedAt = new Date(nowMs - row.hoursAgo * 3_600_000).toISOString();
    const createdAt = new Date(
      nowMs - (row.hoursAgo + 1) * 3_600_000,
    ).toISOString();
    const convMessages = (messagesByConv.get(row.id) ?? []).map((m, idx) => ({
      ...m,
      createdAt: idx === 0 ? createdAt : updatedAt,
    }));

    return {
      id: row.id,
      publicChatId: row.publicChatId,
      userId: row.userId,
      title: row.title,
      pinned: row.pinned,
      archived: row.archived,
      createdAt,
      updatedAt,
      messages: convMessages,
    };
  });

  return sortConversations(records, includeArchived);
}

export function getDemoConversationById(
  userId: string,
  conversationIdOrPublicId: string,
  nowMs: number = Date.now(),
): ConversationRecord | null {
  const all = getDemoConversationsForUser(userId, nowMs, true);
  return (
    all.find(
      (c) =>
        (c.publicChatId === conversationIdOrPublicId ||
          c.id === conversationIdOrPublicId) &&
        c.userId === userId,
    ) ?? null
  );
}

export function getDemoUsageForUser(
  userId: string,
  extraCreditsUsed = 0,
  conversationCountOverride?: number,
): DemoUsageSummary | null {
  const user = getDemoUserById(userId);
  const record = DEMO_DATASET.usage.find((u) => u.userId === userId);
  if (!user || !record) return null;

  const convCount =
    typeof conversationCountOverride === "number"
      ? conversationCountOverride
      : DEMO_DATASET.conversations.filter((c) => c.userId === userId).length;

  return buildUsageSummaryForRecord(
    record,
    user.planLabel,
    convCount,
    extraCreditsUsed,
  );
}

export function getDemoProjectsForUser(userId: string): DemoProject[] {
  if (!getDemoUserById(userId)) return [];
  return DEMO_DATASET.projects
    .filter((p) => p.userId === userId)
    .map((p) => ({ ...p, isDemoData: true }));
}

export function getDemoLearningForUser(
  userId: string,
  courseOverrides: Record<string, number> = {},
): DemoLearningSummary | null {
  if (!getDemoUserById(userId)) return null;
  const record = DEMO_DATASET.learning.find((l) => l.userId === userId);
  if (!record) return null;
  return buildLearningSummary(record, courseOverrides);
}

export function getDemoAchievementsForUser(userId: string): DemoAchievement[] {
  if (!getDemoUserById(userId)) return [];
  return DEMO_DATASET.achievements
    .filter((a) => a.userId === userId)
    .map((a) => ({ ...a }));
}

export function getDemoNotificationsForUser(userId: string): DemoNotification[] {
  if (!getDemoUserById(userId)) return [];
  return DEMO_DATASET.notifications
    .filter((n) => n.userId === userId)
    .map((n) => ({ ...n }));
}

export function getDemoPreferencesForUser(userId: string): DemoPreference | null {
  const pref = DEMO_DATASET.preferences.find((p) => p.userId === userId);
  return pref ? { ...pref } : null;
}

export function getDemoSubscriptionForUser(
  userId: string,
): DemoSubscription | null {
  const sub = DEMO_DATASET.subscriptions.find((s) => s.userId === userId);
  return sub ? { ...sub } : null;
}
