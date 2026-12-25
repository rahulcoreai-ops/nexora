import { randomUUID } from "node:crypto";
import { generatePublicChatId } from "@/lib/demo/chat-id";
import { DEMO_CUSTOMER_ID } from "@/lib/demo/demo-data";
import {
  getDemoConversationsForUser,
  getDemoNotificationsForUser,
  getDemoUsageForUser,
} from "@/lib/demo/demo-data-adapter";
import type {
  DemoNotification,
  DemoUsageSummary,
} from "@/lib/demo/demo-data-types";
import type {
  ChatMessage,
  ConversationGroup,
  ConversationRecord,
  CustomerUsageSnapshot,
} from "@/lib/dashboard/types";

interface DashboardStoreState {
  conversations: Map<string, ConversationRecord>;
  creditsUsedByUser: Map<string, number>;
  notificationsByUser: Map<string, DemoNotification[]>;
  seededUsers: Set<string>;
}

const globalForDashboard = globalThis as typeof globalThis & {
  __nexoraDashboardStore?: DashboardStoreState;
};

function getStore(): DashboardStoreState {
  if (!globalForDashboard.__nexoraDashboardStore) {
    globalForDashboard.__nexoraDashboardStore = {
      conversations: new Map(),
      creditsUsedByUser: new Map(),
      notificationsByUser: new Map(),
      seededUsers: new Set(),
    };
  }
  return globalForDashboard.__nexoraDashboardStore;
}

export function isDemoDashboardSeedAllowed(): boolean {
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.NEXORA_ENABLE_DEMO_SEED === "true"
  );
}

export function seedDemoDashboardData(
  userId: string = DEMO_CUSTOMER_ID,
): { seeded: boolean; conversationsAdded: number } {
  if (!isDemoDashboardSeedAllowed()) {
    return { seeded: false, conversationsAdded: 0 };
  }
  const store = getStore();
  let conversationsAdded = 0;

  if (!store.seededUsers.has(userId)) {
    const demoConversations = getDemoConversationsForUser(userId, Date.now(), true);
    for (const conv of demoConversations) {
      if (!store.conversations.has(conv.id)) {
        store.conversations.set(conv.id, conv);
        conversationsAdded += 1;
      }
    }
    if (!store.notificationsByUser.has(userId)) {
      store.notificationsByUser.set(
        userId,
        getDemoNotificationsForUser(userId),
      );
    }
    store.seededUsers.add(userId);
  }

  return { seeded: true, conversationsAdded };
}

function ensureDemoSeededForUser(userId: string): void {
  if (userId === DEMO_CUSTOMER_ID) {
    seedDemoDashboardData(userId);
  }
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

export function listUserConversations(
  userId: string,
  includeArchived = false,
): ConversationRecord[] {
  ensureDemoSeededForUser(userId);
  const store = getStore();
  return Array.from(store.conversations.values())
    .filter((c) => c.userId === userId && (includeArchived || !c.archived))
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
}

export function getUserConversation(
  userId: string,
  conversationIdOrPublicId: string,
): ConversationRecord | null {
  ensureDemoSeededForUser(userId);
  const store = getStore();
  const direct = store.conversations.get(conversationIdOrPublicId);
  if (direct && direct.userId === userId) return direct;
  for (const conv of store.conversations.values()) {
    if (conv.userId === userId && conv.publicChatId === conversationIdOrPublicId) {
      return conv;
    }
  }
  return null;
}

export function createUserConversation(
  userId: string,
  title: string,
  initialMessage?: { content: string; modelId?: string },
): ConversationRecord {
  ensureDemoSeededForUser(userId);
  const store = getStore();
  const now = new Date().toISOString();
  const id = randomUUID();
  const cleanTitle = title.trim().slice(0, 80) || "New Conversation";
  const messages: ChatMessage[] = [];

  if (initialMessage?.content.trim()) {
    messages.push({
      id: randomUUID(),
      role: "user",
      content: initialMessage.content.trim(),
      createdAt: now,
      status: "complete",
      modelId: initialMessage.modelId,
    });
    messages.push({
      id: randomUUID(),
      role: "assistant",
      content:
        "Live AI model inference is not yet connected in this preview environment. Your prompt has been saved to your conversation history and is ready for backend provider integration.",
      createdAt: now,
      status: "backend-unconfigured",
      modelId: initialMessage.modelId,
    });
    const prev = store.creditsUsedByUser.get(userId) ?? 0;
    store.creditsUsedByUser.set(userId, prev + 10);
  }

  const record: ConversationRecord = {
    id,
    publicChatId: generatePublicChatId(),
    userId,
    title: cleanTitle,
    pinned: false,
    archived: false,
    createdAt: now,
    updatedAt: now,
    messages,
  };
  store.conversations.set(id, record);
  return record;
}

export function updateUserConversation(
  userId: string,
  conversationId: string,
  patch: {
    title?: string;
    pinned?: boolean;
    archived?: boolean;
    appendPrompt?: string;
    modelId?: string;
  },
): ConversationRecord | null {
  ensureDemoSeededForUser(userId);
  const store = getStore();
  const existing = store.conversations.get(conversationId);
  if (!existing || existing.userId !== userId) return null;

  const now = new Date().toISOString();
  const nextMessages = [...existing.messages];

  if (patch.appendPrompt?.trim()) {
    nextMessages.push({
      id: randomUUID(),
      role: "user",
      content: patch.appendPrompt.trim(),
      createdAt: now,
      status: "complete",
      modelId: patch.modelId,
    });
    nextMessages.push({
      id: randomUUID(),
      role: "assistant",
      content:
        "Live AI model inference is not yet connected in this preview environment. Your message has been persisted to your conversation thread.",
      createdAt: now,
      status: "backend-unconfigured",
      modelId: patch.modelId,
    });
    const prev = store.creditsUsedByUser.get(userId) ?? 0;
    store.creditsUsedByUser.set(userId, prev + 10);
  }

  const updated: ConversationRecord = {
    ...existing,
    title:
      typeof patch.title === "string" && patch.title.trim()
        ? patch.title.trim().slice(0, 80)
        : existing.title,
    pinned: typeof patch.pinned === "boolean" ? patch.pinned : existing.pinned,
    archived:
      typeof patch.archived === "boolean" ? patch.archived : existing.archived,
    updatedAt: now,
    messages: nextMessages,
  };
  store.conversations.set(conversationId, updated);
  return updated;
}

export function deleteUserConversation(
  userId: string,
  conversationId: string,
): boolean {
  ensureDemoSeededForUser(userId);
  const store = getStore();
  const existing = store.conversations.get(conversationId);
  if (!existing || existing.userId !== userId) return false;
  return store.conversations.delete(conversationId);
}

export function getUserUsageSnapshot(
  userId: string,
): CustomerUsageSnapshot | DemoUsageSummary {
  ensureDemoSeededForUser(userId);
  const store = getStore();
  const extra = store.creditsUsedByUser.get(userId) ?? 0;
  if (userId === DEMO_CUSTOMER_ID) {
    return getDemoUsageForUser(userId, extra)!;
  }
  return {
    usedCredits: extra,
    totalCredits: 10_000,
    planLabel: "Free Explorer",
    isLiveMetering: false,
  };
}

export function listUserNotifications(userId: string): DemoNotification[] {
  ensureDemoSeededForUser(userId);
  return getStore().notificationsByUser.get(userId) ?? [];
}

export function markUserNotificationRead(
  userId: string,
  notificationId: string,
): DemoNotification[] {
  ensureDemoSeededForUser(userId);
  const store = getStore();
  const list = store.notificationsByUser.get(userId) ?? [];
  const next = list.map((n) =>
    n.id === notificationId ? { ...n, read: true } : n,
  );
  store.notificationsByUser.set(userId, next);
  return next;
}
