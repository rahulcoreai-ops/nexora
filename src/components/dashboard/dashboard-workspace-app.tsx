"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useReducedMotion } from "motion/react";
import type {
  ChatToolId,
  DemoArtifact,
  DemoAttachment,
  GenerativeMessagePayload,
  ThinkingTrace,
} from "@/components/dashboard/chat/chat-types";
import { ImageGenerationPanel } from "@/components/dashboard/chat/image-generation-panel";
import { classifyConversationIntent } from "@/components/dashboard/chat/intent-classifier";
import {
  buildGenerativePayloadForPrompt,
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
import { Alert } from "@/ui/components/Alert";

interface DashboardWorkspaceAppProps {
  userName: string;
  userEmail: string;
  initialConversation?: ConversationRecord | null;
  initialConversationId?: string | null;
}

const SIDEBAR_STORAGE_KEY = "nexora-dashboard-sidebar-collapsed";

function DashboardWorkspaceInner({
  initialConversation = null,
  initialConversationId = null,
}: {
  initialConversation?: ConversationRecord | null;
  initialConversationId?: string | null;
}) {
  const router = useRouter();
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
    editDemoUserMessage,
    renameDemoConversation,
    togglePinDemoConversation,
    archiveDemoConversation,
    deleteDemoConversation,
    markNotificationRead,
  } = useDemoUser();

  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(initialConversation?.publicChatId ?? initialConversation?.id ?? initialConversationId ?? null);
  const [draftNewChatTool, setDraftNewChatTool] = useState<ChatToolId | null>(
    null,
  );
  const [composerValue, setComposerValue] = useState("");
  const [selectedModelId, setSelectedModelId] = useState<string>(
    DASHBOARD_MODELS[0].id,
  );
  const [imageStudioPrompt, setImageStudioPrompt] = useState<string>("");
  const [imageStudioOpen, setImageStudioOpen] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [activeArtifact, setActiveArtifact] = useState<DemoArtifact | null>(
    null,
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiMode, setAiMode] = useState<"demo" | "live">("demo");
  const liveAbortRef = useRef<AbortController | null>(null);
  const [streamOverlay, setStreamOverlay] = useState<{
    messageId: string;
    content: string;
    status: "complete" | "stopped" | "failed";
  } | null>(null);
  const [thinkingByMessageId, setThinkingByMessageId] = useState<
    Record<string, ThinkingTrace>
  >({});
  const [artifactByMessageId, setArtifactByMessageId] = useState<
    Record<string, DemoArtifact>
  >({});
  const [generativeByMessageId, setGenerativeByMessageId] = useState<
    Record<string, GenerativeMessagePayload>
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

  // Safe workspace keyboard shortcuts (ignored when typing in inputs/textareas)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document
          .querySelector<HTMLInputElement>('[aria-label="Search conversations"]')
          ?.focus();
        return;
      }

      if (isEditable) return;

      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        document
          .querySelector<HTMLTextAreaElement>('[aria-label="Message NEXORA"]')
          ?.focus();
      } else if (
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === "o"
      ) {
        e.preventDefault();
        setSelectedConversationId(null);
        setDraftNewChatTool(null);
        setImageStudioOpen(false);
        router.push("/dashboard");
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [router]);

  const rawActiveConversation =
    selectedConversationId !== null
      ? conversations.find(
          (c) =>
            (c.publicChatId === selectedConversationId ||
              c.id === selectedConversationId) &&
            c.userId === activeUserId,
        ) ?? null
      : null;

  const isMissingRequestedChat =
    Boolean(initialConversationId) &&
    selectedConversationId === initialConversationId &&
    rawActiveConversation === null;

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
    router.push("/dashboard");
  };

  const handleSelectConversation = (id: string) => {
    clearStreamTimer();
    setIsGenerating(false);
    setStreamOverlay(null);
    setActiveArtifact(null);
    const target = conversations.find(
      (c) => (c.id === id || c.publicChatId === id) && c.userId === activeUserId,
    );
    const routeId = target?.publicChatId ?? id;
    setSelectedConversationId(routeId);
    router.push(`/dashboard/chat/${routeId}`);
  };

  const runLiveStreamForAssistant = async (params: {
    conversationId: string;
    assistantMessageId: string;
    prompt: string;
    toolId: ChatToolId | null;
    history: Array<{ role: "user" | "assistant"; content: string }>;
  }) => {
    liveAbortRef.current?.abort();
    const controller = new AbortController();
    liveAbortRef.current = controller;
    setIsGenerating(true);

    let accumulated = "";
    setStreamOverlay({
      messageId: params.assistantMessageId,
      content: "",
      status: "complete",
    });
    setThinkingByMessageId((prev) => ({
      ...prev,
      [params.assistantMessageId]: {
        state: "Understanding request",
        durationMs: 0,
        steps: [
          {
            id: "live-step-1",
            label: "Understanding request",
            detail: "Connecting to NEXORA AI gateway…",
            status: "active",
          },
        ],
      },
    }));

    const startTime = Date.now();
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: params.prompt,
          modelId: selectedModelId,
          toolId: params.toolId,
          history: params.history,
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const errJson = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        setStreamOverlay({
          messageId: params.assistantMessageId,
          content:
            errJson.error ||
            `Live AI request failed (HTTP ${res.status}). Check provider configuration.`,
          status: "failed",
        });
        setThinkingByMessageId((prev) => ({
          ...prev,
          [params.assistantMessageId]: {
            state: "Failed",
            durationMs: Date.now() - startTime,
            steps: [],
            errorMessage: errJson.error || `HTTP ${res.status}`,
          },
        }));
        setIsGenerating(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith("data:")) continue;
          try {
            const ev = JSON.parse(line.slice(5).trim()) as {
              type: string;
              delta?: string;
              message?: string;
              execution?: GenerativeMessagePayload["toolExecution"];
              citations?: NonNullable<GenerativeMessagePayload["research"]>["citations"];
              query?: string;
              approval?: GenerativeMessagePayload["approval"];
            };

            if (ev.type === "text" && ev.delta) {
              accumulated += ev.delta;
              setStreamOverlay({
                messageId: params.assistantMessageId,
                content: accumulated,
                status: "complete",
              });
            } else if (ev.type === "tool-execution" && ev.execution) {
              setGenerativeByMessageId((prev) => ({
                ...prev,
                [params.assistantMessageId]: {
                  ...(prev[params.assistantMessageId] ?? {}),
                  toolExecution: ev.execution,
                },
              }));
            } else if (ev.type === "citations" && ev.citations) {
              setGenerativeByMessageId((prev) => ({
                ...prev,
                [params.assistantMessageId]: {
                  ...(prev[params.assistantMessageId] ?? {}),
                  research: {
                    id: `live-res-${Date.now()}`,
                    query: ev.query ?? params.prompt,
                    status: "completed",
                    sourcedSummary: `Retrieved ${ev.citations?.length ?? 0} verified external source(s).`,
                    interpretation: accumulated || "Synthesized from retrieved sources.",
                    citations: ev.citations ?? [],
                    caveat: "Live search citations retrieved via server-side tool.",
                  },
                },
              }));
            } else if (ev.type === "approval" && ev.approval) {
              setGenerativeByMessageId((prev) => ({
                ...prev,
                [params.assistantMessageId]: {
                  ...(prev[params.assistantMessageId] ?? {}),
                  approval: ev.approval,
                },
              }));
            } else if (ev.type === "error") {
              setStreamOverlay({
                messageId: params.assistantMessageId,
                content: accumulated || ev.message || "Live AI provider error.",
                status: "failed",
              });
              setThinkingByMessageId((prev) => ({
                ...prev,
                [params.assistantMessageId]: {
                  state: "Failed",
                  durationMs: Date.now() - startTime,
                  steps: [],
                  errorMessage: ev.message,
                },
              }));
              setIsGenerating(false);
              return;
            } else if (ev.type === "done") {
              setThinkingByMessageId((prev) => ({
                ...prev,
                [params.assistantMessageId]: {
                  state: "Completed",
                  durationMs: Date.now() - startTime,
                  steps: [
                    {
                      id: "live-done",
                      label: "Preparing response",
                      detail: "Live stream completed.",
                      status: "completed",
                    },
                  ],
                },
              }));
              setIsGenerating(false);
              return;
            }
          } catch {
            // Ignore partial SSE JSON
          }
        }
      }
      setIsGenerating(false);
    } catch (err) {
      if (controller.signal.aborted) {
        setStreamOverlay({
          messageId: params.assistantMessageId,
          content: accumulated,
          status: "stopped",
        });
      } else {
        setStreamOverlay({
          messageId: params.assistantMessageId,
          content:
            err instanceof Error ? err.message : "Network error during live AI stream.",
          status: "failed",
        });
      }
      setIsGenerating(false);
    }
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

    const generativePayload = buildGenerativePayloadForPrompt({
      prompt: params.prompt,
      toolId: params.toolId,
      attachments: params.attachments,
    });
    if (generativePayload) {
      setGenerativeByMessageId((prev) => ({
        ...prev,
        [params.assistantMessageId]: generativePayload,
      }));
    }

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

    const detectedIntent = classifyConversationIntent({
      prompt,
      toolId,
      attachments,
    });
    if (toolId === "image-generation" || detectedIntent.id === "image-generation") {
      setImageStudioPrompt(prompt);
      setImageStudioOpen(true);
    } else {
      setImageStudioOpen(false);
    }

    if (!activeConversation) {
      const created = createDemoConversation({
        initialPrompt: prompt,
        modelId: selectedModelId,
        selectedTool: toolId,
      });
      setSelectedConversationId(created.publicChatId);
      router.push(`/dashboard/chat/${created.publicChatId}`);
      const assistantMsg = created.messages[created.messages.length - 1];
      if (assistantMsg) {
        if (aiMode === "live") {
          void runLiveStreamForAssistant({
            conversationId: created.id,
            assistantMessageId: assistantMsg.id,
            prompt,
            toolId,
            history: [],
          });
        } else {
          runMockStreamForAssistant({
            conversationId: created.id,
            assistantMessageId: assistantMsg.id,
            prompt,
            toolId,
            attachments,
          });
        }
      } else {
        setIsGenerating(false);
      }
    } else {
      const priorHistory = activeConversation.messages
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));
      const updated = sendDemoMessage(
        activeConversation.id,
        prompt,
        selectedModelId,
      );
      const assistantMsg = updated?.messages[updated.messages.length - 1];
      if (updated && assistantMsg) {
        if (aiMode === "live") {
          void runLiveStreamForAssistant({
            conversationId: updated.id,
            assistantMessageId: assistantMsg.id,
            prompt,
            toolId,
            history: priorHistory,
          });
        } else {
          runMockStreamForAssistant({
            conversationId: updated.id,
            assistantMessageId: assistantMsg.id,
            prompt,
            toolId,
            attachments,
          });
        }
      } else {
        setIsGenerating(false);
      }
    }
  };

  const handleStopGeneration = () => {
    clearStreamTimer();
    liveAbortRef.current?.abort();
    setIsGenerating(false);
    setStreamOverlay((prev) => (prev ? { ...prev, status: "stopped" } : null));
  };

  const handleEditUserPrompt = (messageId: string, nextContent: string) => {
    if (!activeConversation || isGenerating) return;
    const clean = nextContent.trim();
    if (!clean) return;
    const toolId = selectedToolId;
    setIsGenerating(true);

    if (toolId === "image-generation") {
      setImageStudioPrompt(clean);
      setImageStudioOpen(true);
    } else {
      setImageStudioOpen(false);
    }

    const updated = editDemoUserMessage(
      activeConversation.id,
      messageId,
      clean,
      selectedModelId,
    );
    const assistantMsg = updated?.messages[updated.messages.length - 1];
    if (updated && assistantMsg) {
      runMockStreamForAssistant({
        conversationId: updated.id,
        assistantMessageId: assistantMsg.id,
        prompt: clean,
        toolId,
        attachments: [],
      });
    } else {
      setIsGenerating(false);
    }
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
          aiMode={aiMode}
          onToggleAiMode={() =>
            setAiMode((m) => (m === "demo" ? "live" : "demo"))
          }
        />

        {activeConversation ? (
          <DashboardConversationView
            conversation={activeConversation}
            isGenerating={isGenerating}
            streamingMessageId={isGenerating ? streamOverlay?.messageId ?? null : null}
            thinkingByMessageId={thinkingByMessageId}
            artifactByMessageId={artifactByMessageId}
            generativeByMessageId={generativeByMessageId}
            followUps={followUpsByConvId[activeConversation.id] ?? []}
            onRetryPrompt={(prompt) => handleSubmitPrompt(prompt)}
            onEditUserPrompt={handleEditUserPrompt}
            onSelectFollowUp={(prompt) => void handleSubmitPrompt(prompt)}
            onOpenArtifact={(art) => {
              setActiveArtifact(art);
              setRightPanelOpen(true);
            }}
          />
        ) : isMissingRequestedChat ? (
          <div className="flex flex-1 items-center justify-center px-4">
            <div className="w-full max-w-md space-y-4">
              <Alert variant="warning" data-testid="chat-not-found-alert">
                <Alert.Content>
                  <Alert.Title>Conversation not found</Alert.Title>
                  <Alert.Description>
                    This Chat ID does not exist in your active customer workspace
                    or belongs to another account.
                  </Alert.Description>
                </Alert.Content>
              </Alert>
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleNewChat}
                  className="cursor-pointer rounded-full bg-nx-accent px-5 py-2 text-[12.5px] font-semibold text-nx-accent-contrast hover:bg-nx-accent-hover"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          </div>
        ) : (
          <DashboardWelcome
            onSelectSuggestion={(text) => setComposerValue(text)}
          />
        )}

        {imageStudioOpen && activeConversation ? (
          <ImageGenerationPanel
            key={imageStudioPrompt}
            initialPrompt={imageStudioPrompt}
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
  initialConversationId = null,
}: DashboardWorkspaceAppProps) {
  const existingProvider = useOptionalDemoUser();
  if (existingProvider) {
    return (
      <DashboardWorkspaceInner
        initialConversation={initialConversation}
        initialConversationId={initialConversationId}
      />
    );
  }
  return (
    <DemoUserProvider>
      <DashboardWorkspaceInner
        initialConversation={initialConversation}
        initialConversationId={initialConversationId}
      />
    </DemoUserProvider>
  );
}
