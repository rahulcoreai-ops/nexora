"use client";

import type {
  DemoArtifact,
  GenerativeMessagePayload,
  ThinkingTrace,
} from "@/components/dashboard/chat/chat-types";
import { ConversationThread } from "@/components/dashboard/chat/conversation-thread";
import type { ConversationRecord } from "@/lib/dashboard/types";

interface DashboardConversationViewProps {
  conversation: ConversationRecord;
  isGenerating: boolean;
  streamingMessageId?: string | null;
  thinkingByMessageId?: Record<string, ThinkingTrace>;
  artifactByMessageId?: Record<string, DemoArtifact>;
  generativeByMessageId?: Record<string, GenerativeMessagePayload>;
  followUps?: readonly string[];
  onRetryPrompt: (prompt: string) => Promise<void>;
  onEditUserPrompt?: (messageId: string, nextContent: string) => void;
  onSelectFollowUp?: (prompt: string) => void;
  onOpenArtifact?: (artifact: DemoArtifact) => void;
}

export function DashboardConversationView(
  props: DashboardConversationViewProps,
) {
  return <ConversationThread key={props.conversation.id} {...props} />;
}
