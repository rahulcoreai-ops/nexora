"use client";

import type { GenerativeMessagePayload } from "@/components/dashboard/chat/chat-types";
import { ApprovalCard } from "@/components/dashboard/chat/generative/approval-card";
import {
  ContextCards,
  DiffTable,
  InsightCards,
  RecommendationCards,
  RecordsTable,
} from "@/components/dashboard/chat/generative/generative-cards";
import { SourceCitations } from "@/components/dashboard/chat/research/source-citations";
import { TaskPlan } from "@/components/dashboard/chat/thinking/task-plan";
import { ToolExecutionCard } from "@/components/dashboard/chat/thinking/tool-execution-card";

interface GenerativeResponseRendererProps {
  generative?: GenerativeMessagePayload;
  isStreaming?: boolean;
  isGenerating?: boolean;
  onSelectPrompt?: (prompt: string) => void;
}

/**
 * Centralized, payload-validated Generative UI orchestrator.
 * Never renders empty components, duplicate blocks, or unvalidated payloads.
 */
export function GenerativeResponseRenderer({
  generative,
  isStreaming = false,
  isGenerating = false,
  onSelectPrompt,
}: GenerativeResponseRendererProps) {
  if (!generative) return null;

  const hasToolExecution = Boolean(
    generative.toolExecution?.id && generative.toolExecution?.label,
  );
  const hasTaskPlan = Boolean(
    generative.taskPlan && generative.taskPlan.items.length > 0,
  );
  const hasResearch = Boolean(
    generative.research &&
      generative.research.citations.length > 0 &&
      generative.research.sourcedSummary.trim(),
  );
  const hasInsights = Boolean(generative.insights && generative.insights.length > 0);
  const hasContext = Boolean(
    generative.contextItems && generative.contextItems.length > 0,
  );
  const hasDiffs = Boolean(
    generative.diffEntries && generative.diffEntries.length > 0,
  );
  const hasRecords = Boolean(
    generative.recordsTable && generative.recordsTable.columns.length > 0,
  );
  const hasApproval = Boolean(
    generative.approval?.id && generative.approval?.title,
  );
  const hasRecommendations = Boolean(
    generative.recommendations &&
      generative.recommendations.length > 0 &&
      onSelectPrompt,
  );

  if (
    !hasToolExecution &&
    !hasTaskPlan &&
    !hasResearch &&
    !hasInsights &&
    !hasContext &&
    !hasDiffs &&
    !hasRecords &&
    !hasApproval &&
    !hasRecommendations
  ) {
    return null;
  }

  return (
    <div data-testid="generative-response-renderer">
      {hasToolExecution && generative.toolExecution ? (
        <ToolExecutionCard execution={generative.toolExecution} />
      ) : null}

      {!isStreaming ? (
        <>
          {hasTaskPlan && generative.taskPlan ? (
            <TaskPlan plan={generative.taskPlan} />
          ) : null}
          {hasResearch && generative.research ? (
            <SourceCitations research={generative.research} />
          ) : null}
          {hasInsights && generative.insights ? (
            <InsightCards items={generative.insights} />
          ) : null}
          {hasContext && generative.contextItems ? (
            <ContextCards items={generative.contextItems} />
          ) : null}
          {hasDiffs && generative.diffEntries ? (
            <DiffTable entries={generative.diffEntries} />
          ) : null}
          {hasRecords && generative.recordsTable ? (
            <RecordsTable table={generative.recordsTable} />
          ) : null}
          {hasApproval && generative.approval ? (
            <ApprovalCard request={generative.approval} />
          ) : null}
          {hasRecommendations && generative.recommendations && onSelectPrompt ? (
            <RecommendationCards
              items={generative.recommendations}
              disabled={isGenerating}
              onSelectPrompt={onSelectPrompt}
            />
          ) : null}
        </>
      ) : null}
    </div>
  );
}
