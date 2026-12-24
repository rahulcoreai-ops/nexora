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

export interface ImageGenerationItem {
  id: string;
  prompt: string;
  style: string;
  aspectRatio: ImageAspectRatio;
  size: string;
  dataUrl: string;
  createdAt: string;
}
