"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { ChatToolId } from "@/components/dashboard/chat/chat-types";
import type { ChatMessage, ConversationRecord } from "@/lib/dashboard/types";
import { generatePublicChatId } from "@/lib/demo/chat-id";
import { DEMO_CUSTOMER_ID, DEMO_DATASET_VERSION } from "@/lib/demo/demo-data";
import {
  getDemoAchievementsForUser,
  getDemoConversationsForUser,
  getDemoLearningForUser,
  getDemoNotificationsForUser,
  getDemoPreferencesForUser,
  getDemoProjectsForUser,
  getDemoSubscriptionForUser,
  getDemoUsageForUser,
  getDemoUserById,
  getDemoUsers,
  resolveDemoUserId,
} from "@/lib/demo/demo-data-adapter";
import type {
  DemoAchievement,
  DemoLearningSummary,
  DemoNotification,
  DemoPreference,
  DemoProject,
  DemoSubscription,
  DemoUsageSummary,
  DemoUser,
  PersistedDemoStorage,
  PersistedUserDemoOverlay,
} from "@/lib/demo/demo-data-types";
import {
  calculateProfileCompletion,
  sanitizeLocalDemoStorage,
  sortConversations,
} from "@/lib/demo/demo-data-utils";

export const DEMO_LOCAL_STORAGE_KEY = "nexora.demo.state.v1";
export const DEMO_SSR_REFERENCE_NOW_MS = Date.parse("2026-12-25T12:00:00.000Z");

export const isDemoSwitcherAllowed =
  process.env.NODE_ENV !== "production" ||
  process.env.NEXT_PUBLIC_NEXORA_DEMO_SWITCHER === "true";

function buildDefaultOverlay(userId: string): PersistedUserDemoOverlay {
  return {
    conversations: getDemoConversationsForUser(
      userId,
      DEMO_SSR_REFERENCE_NOW_MS,
      true,
    ),
    notifications: getDemoNotificationsForUser(userId),
    preferences: getDemoPreferencesForUser(userId) ?? {
      userId,
      defaultModelId: "nexora-adaptive",
      themePreference: "system",
      compactMode: false,
      promptCoachSuggestions: true,
    },
    profilePatch: {},
    courseProgressOverrides: {},
    selectedToolByConversationId: {},
    extraCreditsUsed: 0,
  };
}

export interface DemoUserContextValue {
  isInsideProvider: boolean;
  isDemoSwitcherAllowed: boolean;
  allUsers: readonly DemoUser[];
  activeUserId: string;
  activeUser: DemoUser;
  profileCompletion: number;
  conversations: ConversationRecord[];
  allConversations: ConversationRecord[];
  usage: DemoUsageSummary;
  projects: DemoProject[];
  learning: DemoLearningSummary;
  achievements: DemoAchievement[];
  notifications: DemoNotification[];
  preferences: DemoPreference;
  subscription: DemoSubscription;
  switchDemoUser: (userId: string) => void;
  createDemoConversation: (params: {
    title?: string;
    initialPrompt?: string;
    modelId?: string;
    selectedTool?: ChatToolId | null;
  }) => ConversationRecord;
  getConversationTool: (conversationId: string | null) => ChatToolId | null;
  setConversationTool: (
    conversationId: string,
    toolId: ChatToolId | null,
  ) => void;
  sendDemoMessage: (
    conversationId: string,
    prompt: string,
    modelId?: string,
  ) => ConversationRecord | null;
  editDemoUserMessage: (
    conversationId: string,
    messageId: string,
    nextContent: string,
    modelId?: string,
  ) => ConversationRecord | null;
  renameDemoConversation: (conversationId: string, title: string) => void;
  togglePinDemoConversation: (conversationId: string) => void;
  archiveDemoConversation: (conversationId: string) => void;
  deleteDemoConversation: (conversationId: string) => void;
  markNotificationRead: (notificationId: string) => void;
  updateDemoPreferences: (
    patch: Partial<
      Pick<
        DemoPreference,
        "defaultModelId" | "themePreference" | "compactMode" | "promptCoachSuggestions"
      >
    >,
  ) => void;
  updateDemoProfile: (
    patch: Partial<Pick<DemoUser, "name" | "bio" | "location">>,
  ) => void;
  advanceCourseLesson: (courseId: string) => void;
  resetDemoData: () => void;
}

const DemoUserContext = createContext<DemoUserContextValue | null>(null);

export function useOptionalDemoUser(): DemoUserContextValue | null {
  return useContext(DemoUserContext);
}

export function useDemoUser(): DemoUserContextValue {
  const ctx = useContext(DemoUserContext);
  if (!ctx) {
    throw new Error("useDemoUser must be used within a DemoUserProvider.");
  }
  return ctx;
}

interface DemoUserProviderProps {
  children: ReactNode;
  initialUserId?: string | null;
}

export function DemoUserProvider({
  children,
  initialUserId,
}: DemoUserProviderProps) {
  const allUsers = useMemo(() => getDemoUsers(), []);
  const validUserIds = useMemo(
    () => new Set(allUsers.map((u) => u.id)),
    [allUsers],
  );
  const fallbackUserId = resolveDemoUserId(initialUserId);
  const hasHydratedRef = useRef(false);

  // Deterministic initial snapshot shared by SSR and initial client render (prevents hydration mismatch)
  const [storageState, setStorageState] = useState<PersistedDemoStorage>(() => ({
    version: DEMO_DATASET_VERSION,
    activeUserId: fallbackUserId,
    overlaysByUser: {
      [fallbackUserId]: buildDefaultOverlay(fallbackUserId),
    },
  }));

  // Hydrate persisted client-only localStorage state safely after mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const restored = sanitizeLocalDemoStorage(
        window.localStorage.getItem(DEMO_LOCAL_STORAGE_KEY),
        DEMO_DATASET_VERSION,
        validUserIds,
        fallbackUserId,
      );
      hasHydratedRef.current = true;
      if (restored) {
        setStorageState(restored);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [fallbackUserId, validUserIds]);

  useEffect(() => {
    if (typeof window === "undefined" || !hasHydratedRef.current) return;
    try {
      window.localStorage.setItem(
        DEMO_LOCAL_STORAGE_KEY,
        JSON.stringify(storageState),
      );
    } catch {
      // Ignore quota errors in restricted browser contexts
    }
  }, [storageState]);

  const activeUserId = validUserIds.has(storageState.activeUserId)
    ? storageState.activeUserId
    : fallbackUserId;

  const activeOverlay = useMemo(
    () =>
      storageState.overlaysByUser[activeUserId] ??
      buildDefaultOverlay(activeUserId),
    [storageState.overlaysByUser, activeUserId],
  );

  const baseUser = useMemo(
    () => getDemoUserById(activeUserId) ?? getDemoUserById(DEMO_CUSTOMER_ID)!,
    [activeUserId],
  );

  const activeUser: DemoUser = useMemo(
    () => ({
      ...baseUser,
      ...activeOverlay.profilePatch,
    }),
    [baseUser, activeOverlay.profilePatch],
  );

  const profileCompletion = useMemo(
    () => calculateProfileCompletion(activeUser),
    [activeUser],
  );

  const allConversations = useMemo(
    () => sortConversations(activeOverlay.conversations, true),
    [activeOverlay.conversations],
  );

  const conversations = useMemo(
    () => sortConversations(activeOverlay.conversations, false),
    [activeOverlay.conversations],
  );

  const usage = useMemo(
    () =>
      getDemoUsageForUser(
        activeUserId,
        activeOverlay.extraCreditsUsed,
        allConversations.length,
      )!,
    [activeUserId, activeOverlay.extraCreditsUsed, allConversations.length],
  );

  const projects = useMemo(
    () => getDemoProjectsForUser(activeUserId),
    [activeUserId],
  );

  const learning = useMemo(
    () =>
      getDemoLearningForUser(
        activeUserId,
        activeOverlay.courseProgressOverrides,
      )!,
    [activeUserId, activeOverlay.courseProgressOverrides],
  );

  const achievements = useMemo(
    () => getDemoAchievementsForUser(activeUserId),
    [activeUserId],
  );

  const subscription = useMemo(
    () => getDemoSubscriptionForUser(activeUserId)!,
    [activeUserId],
  );

  const updateActiveOverlay = useCallback(
    (updater: (prev: PersistedUserDemoOverlay) => PersistedUserDemoOverlay) => {
      setStorageState((prev) => {
        const uid = validUserIds.has(prev.activeUserId)
          ? prev.activeUserId
          : fallbackUserId;
        const current = prev.overlaysByUser[uid] ?? buildDefaultOverlay(uid);
        return {
          ...prev,
          overlaysByUser: {
            ...prev.overlaysByUser,
            [uid]: updater(current),
          },
        };
      });
    },
    [validUserIds, fallbackUserId],
  );

  const switchDemoUser = useCallback(
    (nextUserId: string) => {
      if (!validUserIds.has(nextUserId)) return;
      setStorageState((prev) => ({
        ...prev,
        activeUserId: nextUserId,
        overlaysByUser: prev.overlaysByUser[nextUserId]
          ? prev.overlaysByUser
          : {
              ...prev.overlaysByUser,
              [nextUserId]: buildDefaultOverlay(nextUserId),
            },
      }));
    },
    [validUserIds],
  );

  const createDemoConversation = useCallback(
    (params: {
      title?: string;
      initialPrompt?: string;
      modelId?: string;
      selectedTool?: ChatToolId | null;
    }): ConversationRecord => {
      const now = new Date().toISOString();
      const id = `demo-live-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const cleanTitle =
        params.title?.trim().slice(0, 80) ||
        params.initialPrompt?.trim().slice(0, 48) ||
        "New Conversation";

      const messages: ChatMessage[] = [];
      let addedCredits = 0;

      if (params.initialPrompt?.trim()) {
        messages.push({
          id: `${id}-m1`,
          role: "user",
          content: params.initialPrompt.trim(),
          createdAt: now,
          status: "complete",
          modelId: params.modelId ?? "nexora-adaptive",
        });
        messages.push({
          id: `${id}-m2`,
          role: "assistant",
          content:
            "Frontend Demo Mode: Your prompt has been added to this local demo session. Connect an AI provider backend in a later phase for live model inference.",
          createdAt: now,
          status: "backend-unconfigured",
          modelId: params.modelId ?? "nexora-adaptive",
        });
        addedCredits = 10;
      }

      const existingPublicIds = new Set(
        activeOverlay.conversations.map((c) => c.publicChatId),
      );
      const publicChatId = generatePublicChatId(existingPublicIds);

      const record: ConversationRecord = {
        id,
        publicChatId,
        userId: activeUserId,
        title: cleanTitle,
        pinned: false,
        archived: false,
        createdAt: now,
        updatedAt: now,
        messages,
      };

      updateActiveOverlay((prev) => ({
        ...prev,
        conversations: [record, ...prev.conversations],
        selectedToolByConversationId:
          params.selectedTool !== undefined
            ? {
                ...(prev.selectedToolByConversationId ?? {}),
                [id]: params.selectedTool,
              }
            : prev.selectedToolByConversationId,
        extraCreditsUsed: prev.extraCreditsUsed + addedCredits,
      }));

      return record;
    },
    [activeUserId, activeOverlay.conversations, updateActiveOverlay],
  );

  const sendDemoMessage = useCallback(
    (
      conversationId: string,
      prompt: string,
      modelId?: string,
    ): ConversationRecord | null => {
      const clean = prompt.trim();
      if (!clean) return null;

      let updatedRecord: ConversationRecord | null = null;
      const now = new Date().toISOString();

      updateActiveOverlay((prev) => {
        const nextConversations = prev.conversations.map((conv) => {
          if (conv.id !== conversationId || conv.userId !== activeUserId) {
            return conv;
          }
          const nextMessages: ChatMessage[] = [
            ...conv.messages,
            {
              id: `${conversationId}-m-${Date.now()}-u`,
              role: "user",
              content: clean,
              createdAt: now,
              status: "complete",
              modelId: modelId ?? "nexora-adaptive",
            },
            {
              id: `${conversationId}-m-${Date.now()}-a`,
              role: "assistant",
              content:
                "Frontend Demo Mode: Message saved to local demo state. Live AI inference is not connected in this frontend-only phase.",
              createdAt: now,
              status: "backend-unconfigured",
              modelId: modelId ?? "nexora-adaptive",
            },
          ];
          updatedRecord = {
            ...conv,
            updatedAt: now,
            messages: nextMessages,
          };
          return updatedRecord;
        });

        return {
          ...prev,
          conversations: nextConversations,
          extraCreditsUsed: updatedRecord
            ? prev.extraCreditsUsed + 10
            : prev.extraCreditsUsed,
        };
      });

      return updatedRecord;
    },
    [activeUserId, updateActiveOverlay],
  );

  const editDemoUserMessage = useCallback(
    (
      conversationId: string,
      messageId: string,
      nextContent: string,
      modelId?: string,
    ): ConversationRecord | null => {
      const clean = nextContent.trim();
      if (!clean) return null;

      const targetConv = activeOverlay.conversations.find(
        (conv) => conv.id === conversationId && conv.userId === activeUserId,
      );
      if (!targetConv) return null;

      const msgIndex = targetConv.messages.findIndex(
        (m) => m.id === messageId && m.role === "user",
      );
      if (msgIndex === -1) return null;

      const now = new Date().toISOString();
      const existingUserMsg = targetConv.messages[msgIndex];
      const resolvedModelId =
        modelId ?? existingUserMsg.modelId ?? "nexora-adaptive";
      const assistantId = `${conversationId}-m-${Date.now()}-a`;

      const nextMessages: ChatMessage[] = [
        ...targetConv.messages.slice(0, msgIndex),
        {
          ...existingUserMsg,
          content: clean,
          createdAt: now,
          status: "complete",
          modelId: resolvedModelId,
        },
        {
          id: assistantId,
          role: "assistant",
          content:
            "Frontend Demo Mode: Message saved to local demo state. Live AI inference is not connected in this frontend-only phase.",
          createdAt: now,
          status: "backend-unconfigured",
          modelId: resolvedModelId,
        },
      ];

      const updatedRecord: ConversationRecord = {
        ...targetConv,
        updatedAt: now,
        messages: nextMessages,
      };

      updateActiveOverlay((prev) => ({
        ...prev,
        conversations: prev.conversations.map((conv) =>
          conv.id === conversationId && conv.userId === activeUserId
            ? updatedRecord
            : conv,
        ),
        extraCreditsUsed: prev.extraCreditsUsed + 10,
      }));

      return updatedRecord;
    },
    [activeOverlay.conversations, activeUserId, updateActiveOverlay],
  );

  const renameDemoConversation = useCallback(
    (conversationId: string, title: string) => {
      const clean = title.trim().slice(0, 80);
      if (!clean) return;
      const now = new Date().toISOString();
      updateActiveOverlay((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId && c.userId === activeUserId
            ? { ...c, title: clean, updatedAt: now }
            : c,
        ),
      }));
    },
    [activeUserId, updateActiveOverlay],
  );

  const togglePinDemoConversation = useCallback(
    (conversationId: string) => {
      updateActiveOverlay((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId && c.userId === activeUserId
            ? { ...c, pinned: !c.pinned }
            : c,
        ),
      }));
    },
    [activeUserId, updateActiveOverlay],
  );

  const archiveDemoConversation = useCallback(
    (conversationId: string) => {
      updateActiveOverlay((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId && c.userId === activeUserId
            ? { ...c, archived: true }
            : c,
        ),
      }));
    },
    [activeUserId, updateActiveOverlay],
  );

  const deleteDemoConversation = useCallback(
    (conversationId: string) => {
      updateActiveOverlay((prev) => ({
        ...prev,
        conversations: prev.conversations.filter(
          (c) => !(c.id === conversationId && c.userId === activeUserId),
        ),
      }));
    },
    [activeUserId, updateActiveOverlay],
  );

  const markNotificationRead = useCallback(
    (notificationId: string) => {
      updateActiveOverlay((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notificationId && n.userId === activeUserId
            ? { ...n, read: true }
            : n,
        ),
      }));
    },
    [activeUserId, updateActiveOverlay],
  );

  const updateDemoPreferences = useCallback(
    (
      patch: Partial<
        Pick<
          DemoPreference,
          | "defaultModelId"
          | "themePreference"
          | "compactMode"
          | "promptCoachSuggestions"
        >
      >,
    ) => {
      updateActiveOverlay((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          ...patch,
          userId: activeUserId,
        },
      }));
    },
    [activeUserId, updateActiveOverlay],
  );

  const updateDemoProfile = useCallback(
    (patch: Partial<Pick<DemoUser, "name" | "bio" | "location">>) => {
      updateActiveOverlay((prev) => ({
        ...prev,
        profilePatch: {
          ...prev.profilePatch,
          ...patch,
        },
      }));
    },
    [updateActiveOverlay],
  );

  const advanceCourseLesson = useCallback(
    (courseId: string) => {
      const baseLearning = getDemoLearningForUser(activeUserId);
      const targetCourse = baseLearning?.courses.find((c) => c.id === courseId);
      if (!targetCourse) return;
      updateActiveOverlay((prev) => {
        const current =
          prev.courseProgressOverrides[courseId] ??
          targetCourse.completedLessons;
        const next =
          current >= targetCourse.totalLessons
            ? targetCourse.completedLessons
            : current + 1;
        return {
          ...prev,
          courseProgressOverrides: {
            ...prev.courseProgressOverrides,
            [courseId]: next,
          },
        };
      });
    },
    [activeUserId, updateActiveOverlay],
  );

  const getConversationTool = useCallback(
    (conversationId: string | null): ChatToolId | null => {
      if (!conversationId) return null;
      return (
        activeOverlay.selectedToolByConversationId?.[conversationId] ?? null
      );
    },
    [activeOverlay.selectedToolByConversationId],
  );

  const setConversationTool = useCallback(
    (conversationId: string, toolId: ChatToolId | null) => {
      updateActiveOverlay((prev) => ({
        ...prev,
        selectedToolByConversationId: {
          ...(prev.selectedToolByConversationId ?? {}),
          [conversationId]: toolId,
        },
      }));
    },
    [updateActiveOverlay],
  );

  const resetDemoData = useCallback(() => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(DEMO_LOCAL_STORAGE_KEY);
    }
    setStorageState({
      version: DEMO_DATASET_VERSION,
      activeUserId: fallbackUserId,
      overlaysByUser: {
        [fallbackUserId]: buildDefaultOverlay(fallbackUserId),
      },
    });
  }, [fallbackUserId]);

  const value: DemoUserContextValue = useMemo(
    () => ({
      isInsideProvider: true,
      isDemoSwitcherAllowed,
      allUsers,
      activeUserId,
      activeUser,
      profileCompletion,
      conversations,
      allConversations,
      usage,
      projects,
      learning,
      achievements,
      notifications: activeOverlay.notifications,
      preferences: activeOverlay.preferences,
      subscription,
      switchDemoUser,
      createDemoConversation,
      getConversationTool,
      setConversationTool,
      sendDemoMessage,
      editDemoUserMessage,
      renameDemoConversation,
      togglePinDemoConversation,
      archiveDemoConversation,
      deleteDemoConversation,
      markNotificationRead,
      updateDemoPreferences,
      updateDemoProfile,
      advanceCourseLesson,
      resetDemoData,
    }),
    [
      allUsers,
      activeUserId,
      activeUser,
      profileCompletion,
      conversations,
      allConversations,
      usage,
      projects,
      learning,
      achievements,
      activeOverlay.notifications,
      activeOverlay.preferences,
      subscription,
      switchDemoUser,
      createDemoConversation,
      getConversationTool,
      setConversationTool,
      sendDemoMessage,
      editDemoUserMessage,
      renameDemoConversation,
      togglePinDemoConversation,
      archiveDemoConversation,
      deleteDemoConversation,
      markNotificationRead,
      updateDemoPreferences,
      updateDemoProfile,
      advanceCourseLesson,
      resetDemoData,
    ],
  );

  return (
    <DemoUserContext.Provider value={value}>
      {children}
    </DemoUserContext.Provider>
  );
}
