import type { ConversationGroup, ConversationRecord } from "@/lib/dashboard/types";
import {
  generatePublicChatId,
  isValidPublicChatId,
} from "@/lib/demo/chat-id";
import type {
  DemoCourse,
  DemoLearningRecord,
  DemoLearningSummary,
  DemoPlanLabel,
  DemoUsageRecord,
  DemoUsageSummary,
  DemoUser,
  PersistedDemoStorage,
  PersistedUserDemoOverlay,
} from "@/lib/demo/demo-data-types";

export function calculateProfileCompletion(profile: DemoUser): number {
  const checks = [
    Boolean(profile.name.trim()),
    Boolean(profile.email.trim()),
    profile.emailVerified,
    profile.onboardingCompleted,
    Boolean(profile.bio.trim()),
    Boolean(profile.location.trim()),
  ];
  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}

export function groupConversationByDate(isoDate: string): ConversationGroup {
  const now = new Date();
  const target = new Date(isoDate);
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const startOfYesterday = startOfToday - 86_400_000;
  const startOf7Days = startOfToday - 7 * 86_400_000;
  const t = target.getTime();

  if (t >= startOfToday) return "Today";
  if (t >= startOfYesterday) return "Yesterday";
  if (t >= startOf7Days) return "Previous 7 Days";
  return "Older";
}

export function buildUsageSummaryForRecord(
  record: DemoUsageRecord,
  planLabel: DemoPlanLabel,
  conversationCount: number,
  extraCreditsUsed = 0,
): DemoUsageSummary {
  const baseUsed = record.dailyHistory.reduce(
    (acc, d) => acc + d.creditsUsed,
    0,
  );
  const usedCredits = baseUsed + extraCreditsUsed;
  const totalCredits = record.monthlyAllowance;
  const remainingCredits = Math.max(0, totalCredits - usedCredits);
  const usagePercentage = Number(
    ((usedCredits / totalCredits) * 100).toFixed(1),
  );
  const totalPrompts = record.dailyHistory.reduce(
    (acc, d) => acc + d.promptsSubmitted,
    0,
  );

  return {
    usedCredits,
    totalCredits,
    remainingCredits,
    usagePercentage,
    totalPrompts,
    totalConversations: conversationCount,
    averageDailyUsage: record.averageDailyUsage,
    planLabel,
    isLiveMetering: false,
    isDemoData: true,
    dailyHistory: record.dailyHistory,
    modelDistribution: record.modelDistribution,
  };
}

export function buildLearningSummary(
  record: DemoLearningRecord,
  courseOverrides: Record<string, number> = {},
): DemoLearningSummary {
  const courses: (DemoCourse & { progressPercentage: number })[] =
    record.courses.map((c) => {
      const override = courseOverrides[c.id];
      const completedLessons =
        typeof override === "number"
          ? Math.max(0, Math.min(c.totalLessons, override))
          : c.completedLessons;
      return {
        ...c,
        completedLessons,
        status: completedLessons >= c.totalLessons ? "Completed" : c.status,
        progressPercentage: Math.round(
          (completedLessons / c.totalLessons) * 100,
        ),
      };
    });

  const completedLessons = courses.reduce((a, c) => a + c.completedLessons, 0);
  const totalLessons = courses.reduce((a, c) => a + c.totalLessons, 0);
  const overallProgressPercentage =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return {
    enrolledCoursesCount: courses.length,
    completedLessons,
    totalLessons,
    totalLearningHours: record.totalLearningHours,
    currentStreakDays: record.currentStreakDays,
    overallProgressPercentage,
    courses,
    isDemoData: true,
  };
}

export function sortConversations(
  conversations: readonly ConversationRecord[],
  includeArchived = false,
): ConversationRecord[] {
  return conversations
    .filter((c) => includeArchived || !c.archived)
    .slice()
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
}

export function sanitizeLocalDemoStorage(
  raw: string | null,
  expectedVersion: string,
  validUserIds: ReadonlySet<string>,
  fallbackUserId: string,
): PersistedDemoStorage | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedDemoStorage>;
    if (!parsed || typeof parsed !== "object") return null;
    if (parsed.version !== expectedVersion) return null;
    if (
      typeof parsed.activeUserId !== "string" ||
      !validUserIds.has(parsed.activeUserId)
    ) {
      return null;
    }
    if (!parsed.overlaysByUser || typeof parsed.overlaysByUser !== "object") {
      return null;
    }

    const cleanOverlays: Record<string, PersistedUserDemoOverlay> = {};
    for (const [uid, overlay] of Object.entries(parsed.overlaysByUser)) {
      if (!validUserIds.has(uid) || !overlay || typeof overlay !== "object") {
        continue;
      }
      if (
        !Array.isArray(overlay.conversations) ||
        !Array.isArray(overlay.notifications) ||
        !overlay.preferences ||
        typeof overlay.preferences !== "object"
      ) {
        continue;
      }
      // Enforce strict per-user ownership on restored records
      const seenPublicIds = new Set<string>();
      const ownedConversations = overlay.conversations
        .filter((c) => c && c.userId === uid && typeof c.id === "string")
        .map((c) => {
          const validPublicId =
            typeof c.publicChatId === "string" &&
            isValidPublicChatId(c.publicChatId) &&
            !seenPublicIds.has(c.publicChatId)
              ? c.publicChatId
              : generatePublicChatId(seenPublicIds);
          seenPublicIds.add(validPublicId);
          return { ...c, publicChatId: validPublicId };
        });
      const ownedNotifications = overlay.notifications.filter(
        (n) => n && n.userId === uid && typeof n.id === "string",
      );
      cleanOverlays[uid] = {
        conversations: ownedConversations,
        notifications: ownedNotifications,
        preferences: overlay.preferences,
        profilePatch:
          overlay.profilePatch && typeof overlay.profilePatch === "object"
            ? overlay.profilePatch
            : {},
        courseProgressOverrides:
          overlay.courseProgressOverrides &&
          typeof overlay.courseProgressOverrides === "object"
            ? overlay.courseProgressOverrides
            : {},
        selectedToolByConversationId:
          overlay.selectedToolByConversationId &&
          typeof overlay.selectedToolByConversationId === "object"
            ? overlay.selectedToolByConversationId
            : {},
        extraCreditsUsed:
          typeof overlay.extraCreditsUsed === "number" &&
          overlay.extraCreditsUsed >= 0
            ? overlay.extraCreditsUsed
            : 0,
      };
    }

    return {
      version: expectedVersion,
      activeUserId: validUserIds.has(parsed.activeUserId)
        ? parsed.activeUserId
        : fallbackUserId,
      overlaysByUser: cleanOverlays,
    };
  } catch {
    return null;
  }
}
