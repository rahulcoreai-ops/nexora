export type ChatToolId =
  | "web-search"
  | "deep-research"
  | "image-generation"
  | "code"
  | "file-analysis"
  | "create-document";

export interface ChatToolOption {
  id: ChatToolId;
  label: string;
  shortLabel: string;
  description: string;
}

export const CHAT_TOOL_OPTIONS: readonly ChatToolOption[] = [
  {
    id: "web-search",
    label: "Web Search",
    shortLabel: "Search",
    description: "Simulated web lookup with source summary",
  },
  {
    id: "deep-research",
    label: "Deep Research",
    shortLabel: "Research",
    description: "Multi-step synthesis & structured comparison",
  },
  {
    id: "image-generation",
    label: "Image Generation",
    shortLabel: "Image",
    description: "Open frontend-only visual preview studio",
  },
  {
    id: "code",
    label: "Code",
    shortLabel: "Code",
    description: "Syntax-highlighted code & artifact output",
  },
  {
    id: "file-analysis",
    label: "File Analysis",
    shortLabel: "Files",
    description: "Inspect attached documents & data tables",
  },
  {
    id: "create-document",
    label: "Create Document",
    shortLabel: "Doc",
    description: "Draft structured briefs & Markdown docs",
  },
] as const;

export type ThinkingActivityState =
  | "Understanding request"
  | "Searching"
  | "Reading files"
  | "Analyzing data"
  | "Running a tool"
  | "Preparing response"
  | "Completed"
  | "Failed";

export interface ThinkingStep {
  id: string;
  label: ThinkingActivityState;
  detail: string;
  status: "pending" | "active" | "completed" | "failed";
}

export interface ThinkingTrace {
  state: ThinkingActivityState;
  durationMs: number;
  steps: ThinkingStep[];
  errorMessage?: string;
}

export interface DemoAttachment {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  kind: "image" | "pdf" | "document" | "code";
  previewUrl?: string;
  status?: "pending" | "ready" | "failed";
  errorMessage?: string;
}

export type ImageAspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:2";

export type ArtifactKind =
  | "code"
  | "document"
  | "table"
  | "chart"
  | "diagram"
  | "image";

export interface DemoArtifact {
  id: string;
  title: string;
  kind: ArtifactKind;
  language?: string;
  content: string;
  imageUrl?: string;
  aspectRatio?: ImageAspectRatio;
  createdAt: string;
}

export type WorkflowStatus =
  | "idle"
  | "pending"
  | "running"
  | "completed"
  | "failed"
  | "cancelled"
  | "awaiting-approval";

export interface AgentStep {
  id: string;
  label: ThinkingActivityState;
  detail: string;
  status: WorkflowStatus;
  durationMs?: number;
}

export interface TaskPlanItem {
  id: string;
  title: string;
  detail?: string;
  status: WorkflowStatus;
}

export interface TaskPlan {
  id: string;
  title: string;
  status: WorkflowStatus;
  items: TaskPlanItem[];
}

export interface ToolExecution {
  id: string;
  toolId: ChatToolId | "assistant";
  label: string;
  actionText: string;
  status: WorkflowStatus;
  isDemoSimulated: true;
  summary?: string;
}

export interface SourceCitation {
  id: string;
  index: number;
  title: string;
  domain: string;
  url: string;
  excerpt: string;
  isDemoReference: true;
}

export interface ResearchResult {
  id: string;
  query: string;
  status: WorkflowStatus;
  sourcedSummary: string;
  interpretation: string;
  citations: SourceCitation[];
  caveat: string;
}

export interface ApprovalRequest {
  id: string;
  title: string;
  summary: string;
  targetLabel: string;
  riskLevel: "low" | "medium" | "high";
  status: "awaiting-approval" | "completed" | "cancelled" | "expired";
  demoNotice: string;
}

export interface Recommendation {
  id: string;
  title: string;
  rationale: string;
  impact: string;
  actionPrompt: string;
}

export interface ContextItem {
  id: string;
  label: string;
  value: string;
  source: string;
}

export interface DiffEntry {
  id: string;
  field: string;
  before: string;
  after: string;
  note?: string;
}

export interface RecordsTableData {
  id: string;
  title: string;
  columns: string[];
  rows: Array<Record<string, string>>;
}

export interface InsightMetric {
  id: string;
  label: string;
  value: string;
  delta?: string;
  note: string;
}

export type GenerativeArtifact = DemoArtifact;

export interface ImageGenerationRequest {
  prompt: string;
  style: string;
  aspectRatio: ImageAspectRatio;
  size: string;
  count: number;
  guidanceScale: number;
  seed?: string;
  referenceImageName?: string;
}

export interface ImageGenerationResult {
  request: ImageGenerationRequest;
  status: WorkflowStatus;
  items: ImageGenerationItem[];
  demoNotice: string;
}

export interface ImageGenerationItem {
  id: string;
  prompt: string;
  style: string;
  aspectRatio: ImageAspectRatio;
  size: string;
  dataUrl: string;
  createdAt: string;
  referenceImageName?: string;
  guidanceScale?: number;
  seed?: string;
}

export interface GenerativeMessagePayload {
  toolExecution?: ToolExecution;
  taskPlan?: TaskPlan;
  research?: ResearchResult;
  approval?: ApprovalRequest;
  recommendations?: Recommendation[];
  contextItems?: ContextItem[];
  diffEntries?: DiffEntry[];
  recordsTable?: RecordsTableData;
  insights?: InsightMetric[];
}
