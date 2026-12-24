"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import type {
  ChatToolId,
  DemoArtifact,
  DemoAttachment,
  ThinkingTrace,
} from "@/components/dashboard/chat/chat-types";
import { ImageGenerationPanel } from "@/components/dashboard/chat/image-generation-panel";
import {
  buildThinkingStepsForTool,
  generateMockAssistantPayload,
} from "@/components/dashboard/chat/mock-chat-engine";
import { RightContextualPanel } from "@/components/dashboard/chat/right-contextual-panel";
import { DashboardComposer } from "@/components/dashboard/dashboard-composer";
import { DashboardConversationView } from "@/components/dashboard/dashboard-conversation-view";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardWelcome } from "@/components/dashboard/dashboard-welcome";
import type { ConversationRecord } from "@/lib/dashboard/types";
import { DASHBOARD_MODELS } from "@/lib/dashboard/types";
import {
  DemoUserProvider,
  useDemoUser,
  useOptionalDemoUser,
} from "@/lib/demo/demo-user-context";

interface DashboardWorkspaceAppProps {
  userName: string;
  userEmail: string;
  initialConversation?: ConversationRecord | null;
}

const SIDEBAR_STORAGE_KEY = "nexora-dashboard-sidebar-collapsed";

function DashboardWorkspaceInner({
  initialConversation = null,
}: {
  initialConversation?: ConversationRecord | null;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const {
    activeUser,
    activeUserId,
    conversations,
    usage,
    notifications,
    createDemoConversation,
    getConversationTool,
    setConversationTool,
    sendDemoMessage,
    renameDemoConversation,
    togglePinDemoConversation,
    archiveDemoConversation,
    deleteDemoConversation,
    markNotificationRead,
  } = useDemoUser();

  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(initialConversation?.id ?? null);
  const [draftNewChatTool, setDraftNewChatTool] = useState<ChatToolId | null>(
    null,
  );
  const [composerValue, setComposerValue] = useState("");
  const [selectedModelId, setSelectedModelId] = useState<string>(
    DASHBOARD_MODELS[0].id,
  );
  const [imageStudioOpen, setImageStudioOpen] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [activeArtifact, setActiveArtifact] = useState<DemoArtifact | null>(
    null,
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamOverlay, setStreamOverlay] = useState<{
    messageId: string;
    content: string;
    status: "complete" | "stopped";
  } | null>(null);
  const [thinkingByMessageId, setThinkingByMessageId] = useState<
    Record<string, ThinkingTrace>
  >({});
  const [artifactByMessageId, setArtifactByMessageId] = useState<
    Record<string, DemoArtifact>
  >({});
  const [followUpsByConvId, setFollowUpsByConvId] = useState<
    Record<string, string[]>
  >({});
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  const streamTimerRef = useRef<number | null>(null);

  const clearStreamTimer = () => {
    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
  };

  useEffect(() => clearStreamTimer, []);

  const rawActiveConversation =
    selectedConversationId !== null
      ? conversations.find(
          (c) => c.id === selectedConversationId && c.userId === activeUserId,
        ) ?? null
      : null;

  const selectedToolId: ChatToolId | null = rawActiveConversation
    ? getConversationTool(rawActiveConversation.id)
    : draftNewChatTool;

  const handleSelectTool = (toolId: ChatToolId | null) => {
    if (rawActiveConversation) {
      setConversationTool(rawActiveConversation.id, toolId);
    } else {
      setDraftNewChatTool(toolId);
    }
  };

  const activeConversation = useMemo(() => {
    if (!rawActiveConversation) return null;
    if (!streamOverlay) return rawActiveConversation;
    const hasTarget = rawActiveConversation.messages.some(
      (m) => m.id === streamOverlay.messageId,
    );
    if (!hasTarget) return rawActiveConversation;
    return {
      ...rawActiveConversation,
      messages: rawActiveConversation.messages.map((m) =>
        m.id === streamOverlay.messageId
          ? {
              ...m,
              content: streamOverlay.content,
              status: streamOverlay.status,
            }
          : m,
      ),
    };
  }, [rawActiveConversation, streamOverlay]);

  const latestThinking: ThinkingTrace | null = useMemo(() => {
    if (!activeConversation) return null;
    for (let i = activeConversation.messages.length - 1; i >= 0; i -= 1) {
      const msg = activeConversation.messages[i];
      if (msg.role === "assistant" && thinkingByMessageId[msg.id]) {
        return thinkingByMessageId[msg.id];
      }
    }
    return null;
  }, [activeConversation, thinkingByMessageId]);

  const handleToggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {}
      return next;
    });
  };

  const handleNewChat = () => {
    clearStreamTimer();
    setIsGenerating(false);
    setStreamOverlay(null);
    setSelectedConversationId(null);
    setDraftNewChatTool(null);
    setActiveArtifact(null);
    setImageStudioOpen(false);
    setComposerValue("");
  };

  const handleSelectConversation = (id: string) => {
    clearStreamTimer();
    setIsGenerating(false);
    setStreamOverlay(null);
    setActiveArtifact(null);
    setSelectedConversationId(id);
  };

  const runMockStreamForAssistant = (params: {
    conversationId: string;
    assistantMessageId: string;
    prompt: string;
    toolId: ChatToolId | null;
    attachments: readonly DemoAttachment[];
  }) => {
    clearStreamTimer();
    const payload = generateMockAssistantPayload({
      prompt: params.prompt,
      toolId: params.toolId,
      attachments: params.attachments,
      modelId: selectedModelId,
    });

    if (payload.artifact) {
      setArtifactByMessageId((prev) => ({
        ...prev,
        [params.assistantMessageId]: payload.artifact!,
      }));
      setActiveArtifact(payload.artifact);
      setRightPanelOpen(true);
    }
    setFollowUpsByConvId((prev) => ({
      ...prev,
      [params.conversationId]: payload.followUps,
    }));

    if (prefersReducedMotion) {
      setThinkingByMessageId((prev) => ({
        ...prev,
        [params.assistantMessageId]: payload.thinking,
      }));
      setStreamOverlay({
        messageId: params.assistantMessageId,
        content: payload.content,
        status: "complete",
      });
      setIsGenerating(false);
      return;
    }

    const baseSteps = buildThinkingStepsForTool(params.toolId, params.attachments);
    setThinkingByMessageId((prev) => ({
      ...prev,
      [params.assistantMessageId]: {
        state: baseSteps[0]?.label ?? "Understanding request",
        durationMs: 120,
        steps: baseSteps.map((s, idx) => ({
          ...s,
          status: idx === 0 ? "active" : "pending",
        })),
      },
    }));

    const words = payload.content.split(" ");
    let cursor = 0;
    setIsGenerating(true);
    setStreamOverlay({
      messageId: params.assistantMessageId,
      content: "",
      status: "complete",
    });

    streamTimerRef.current = window.setInterval(() => {
      cursor = Math.min(
        words.length,
        cursor + Math.max(4, Math.ceil(words.length / 8)),
      );
      const partial = words.slice(0, cursor).join(" ");
      const progress = cursor / words.length;

      setStreamOverlay({
        messageId: params.assistantMessageId,
        content: partial,
        status: "complete",
      });

      if (progress < 0.65) {
        const activeIdx = Math.min(baseSteps.length - 1, 1);
        setThinkingByMessageId((prev) => ({
          ...prev,
          [params.assistantMessageId]: {
            state: baseSteps[activeIdx]?.label ?? "Analyzing data",
            durationMs: Math.round(progress * payload.thinking.durationMs),
            steps: baseSteps.map((s, idx) => ({
              ...s,
              status:
                idx < activeIdx
                  ? "completed"
                  : idx === activeIdx
                    ? "active"
                    : "pending",
            })),
          },
        }));
      } else if (cursor < words.length) {
        const activeIdx = baseSteps.length - 1;
        setThinkingByMessageId((prev) => ({
          ...prev,
          [params.assistantMessageId]: {
            state: "Preparing response",
            durationMs: Math.round(progress * payload.thinking.durationMs),
            steps: baseSteps.map((s, idx) => ({
              ...s,
              status: idx < activeIdx ? "completed" : "active",
            })),
          },
        }));
      } else {
        clearStreamTimer();
        setThinkingByMessageId((prev) => ({
          ...prev,
          [params.assistantMessageId]: payload.thinking,
        }));
        setIsGenerating(false);
      }
    }, 55);
  };

  const handleSubmitPrompt = async (
    prompt: string,
    options?: { toolId: ChatToolId | null; attachments: DemoAttachment[] },
  ) => {
    if (isGenerating) return;
    const toolId = options?.toolId ?? selectedToolId;
    const attachments = options?.attachments ?? [];
    setComposerValue("");
    setIsGenerating(true);

    if (toolId === "image-generation") {
      setImageStudioOpen(true);
    }

    if (!activeConversation) {
      const created = createDemoConversation({
        initialPrompt: prompt,
        modelId: selectedModelId,
        selectedTool: toolId,
      });
      setSelectedConversationId(created.id);
      const assistantMsg = created.messages[created.messages.length - 1];
      if (assistantMsg) {
        runMockStreamForAssistant({
          conversationId: created.id,
          assistantMessageId: assistantMsg.id,
          prompt,
          toolId,
          attachments,
        });
      } else {
        setIsGenerating(false);
      }
    } else {
      const updated = sendDemoMessage(
        activeConversation.id,
        prompt,
        selectedModelId,
      );
      const assistantMsg = updated?.messages[updated.messages.length - 1];
      if (updated && assistantMsg) {
        runMockStreamForAssistant({
          conversationId: updated.id,
          assistantMessageId: assistantMsg.id,
          prompt,
          toolId,
          attachments,
        });
      } else {
        setIsGenerating(false);
      }
    }
  };

  const handleStopGeneration = () => {
    clearStreamTimer();
    setIsGenerating(false);
    setStreamOverlay((prev) => (prev ? { ...prev, status: "stopped" } : null));
  };

  const handleEditUserPrompt = (_messageId: string, nextContent: string) => {
    void handleSubmitPrompt(nextContent);
  };

  const handleRenameConversation = async (id: string, title: string) => {
    renameDemoConversation(id, title);
  };

  const handleTogglePinConversation = async (id: string) => {
    togglePinDemoConversation(id);
  };

  const handleArchiveConversation = async (id: string) => {
    archiveDemoConversation(id);
    if (selectedConversationId === id) {
      setSelectedConversationId(null);
    }
  };

  const handleDeleteConversation = async (id: string) => {
    deleteDemoConversation(id);
    if (selectedConversationId === id) {
      setSelectedConversationId(null);
    }
  };

  return (
    <div
      data-testid="customer-dashboard-root"
      className="flex h-dvh w-full overflow-hidden bg-nx-bg text-nx-text-primary"
    >
      <DashboardSidebar
        conversations={conversations}
        activeConversationId={activeConversation?.id ?? null}
        usage={usage}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={handleToggleCollapse}
        onCloseMobile={() => setMobileOpen(false)}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        onRenameConversation={handleRenameConversation}
        onTogglePinConversation={handleTogglePinConversation}
        onArchiveConversation={handleArchiveConversation}
        onDeleteConversation={handleDeleteConversation}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          userName={activeUser.name}
          userEmail={activeUser.email}
          planLabel={usage.planLabel}
          selectedModelId={selectedModelId}
          onSelectModel={setSelectedModelId}
          onOpenMobileSidebar={() => setMobileOpen(true)}
          notifications={notifications}
          onMarkNotificationRead={markNotificationRead}
          rightPanelOpen={rightPanelOpen}
          onToggleRightPanel={() => setRightPanelOpen((v) => !v)}
        />

        {activeConversation ? (
          <DashboardConversationView
            conversation={activeConversation}
            isGenerating={isGenerating}
            streamingMessageId={isGenerating ? streamOverlay?.messageId ?? null : null}
            thinkingByMessageId={thinkingByMessageId}
            artifactByMessageId={artifactByMessageId}
            followUps={followUpsByConvId[activeConversation.id] ?? []}
            onRetryPrompt={(prompt) => handleSubmitPrompt(prompt)}
            onEditUserPrompt={handleEditUserPrompt}
            onSelectFollowUp={(prompt) => void handleSubmitPrompt(prompt)}
            onOpenArtifact={(art) => {
              setActiveArtifact(art);
              setRightPanelOpen(true);
            }}
          />
        ) : (
          <DashboardWelcome
            onSelectSuggestion={(text) => setComposerValue(text)}
          />
        )}

        {imageStudioOpen ? (
          <ImageGenerationPanel
            initialPrompt={composerValue}
            onClose={() => setImageStudioOpen(false)}
            onOpenArtifact={(art) => {
              setActiveArtifact(art);
              setRightPanelOpen(true);
            }}
          />
        ) : null}

        <DashboardComposer
          value={composerValue}
          onChange={setComposerValue}
          onSubmit={handleSubmitPrompt}
          isGenerating={isGenerating}
          onStopGeneration={handleStopGeneration}
          selectedModelId={selectedModelId}
          onSelectModel={setSelectedModelId}
          selectedToolId={selectedToolId}
          onSelectTool={handleSelectTool}
          onOpenImageStudio={() => setImageStudioOpen(true)}
        />
      </div>

      <RightContextualPanel
        open={rightPanelOpen}
        latestThinking={latestThinking}
        artifact={activeArtifact}
        onClosePanel={() => setRightPanelOpen(false)}
        onCloseArtifact={() => setActiveArtifact(null)}
      />
    </div>
  );
}

export function DashboardWorkspaceApp({
  initialConversation = null,
}: DashboardWorkspaceAppProps) {
  const existingProvider = useOptionalDemoUser();
  if (existingProvider) {
    return (
      <DashboardWorkspaceInner initialConversation={initialConversation} />
    );
  }
  return (
    <DemoUserProvider>
      <DashboardWorkspaceInner initialConversation={initialConversation} />
    </DemoUserProvider>
  );
}
