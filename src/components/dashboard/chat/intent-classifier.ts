import type {
  ChatToolId,
  DemoAttachment,
} from "@/components/dashboard/chat/chat-types";

export type ConversationIntentId =
  | "empty"
  | "greeting"
  | "identity"
  | "creator"
  | "capabilities"
  | "educational"
  | "document-creation"
  | "image-generation"
  | "data-analysis"
  | "web-research"
  | "code-generation"
  | "complex-task"
  | "general-conversation";

export interface ClassifiedIntent {
  id: ConversationIntentId;
  topic: string;
  explicitTool: ChatToolId | null;
  requiresStructuredUi: boolean;
  requiresThinkingTrace: boolean;
}

const GREETING_RE =
  /^(hi|hello|hey|good morning|good afternoon|good evening|hii+|yo|hola)\b[!.?,\s]*$/i;
const IDENTITY_RE =
  /\b(what('?s| is) your name|who are you|your name)\b/i;
const CREATOR_RE =
  /\b(who created you|who made you|who built you|who owns you|who developed you)\b/i;
const CAPABILITIES_RE =
  /\b(what can you do|what do you do|how can you help|your capabilities|help me understand what you do)\b/i;
const IMAGE_RE =
  /\b(generate (a |an )?(logo|image|illustration|icon|poster|banner|mockup)|create (a |an )?(logo|image)|design (a |an )?logo)\b/i;
const DATA_RE =
  /\b(analy[sz]e (this )?(csv|data|dataset|table|spreadsheet|file)|csv|spreadsheet|tabular)\b/i;
const RESEARCH_RE =
  /\b(search|find sources|look up|latest trends|ai trends|research|compare sources)\b/i;
const CODE_RE =
  /\b(write (some )?(typescript|javascript|python|react|sql|css|html|code)|typescript|react hook|scaffold|refactor|snippet|function|component)\b/i;
const DOCUMENT_RE =
  /\b(write (a |an )?(business plan|brief|proposal|document|memo|report|prd|spec)|business plan|executive summary|pitch deck)\b/i;
const EDUCATIONAL_RE =
  /^(what is|what are|explain|how does|how do|why does|define|tell me about)\b/i;
const COMPLEX_TASK_RE =
  /\b(plan|roadmap|architecture|step[- ]by[- ]step|strategy|migration)\b/i;

export function classifyConversationIntent(params: {
  prompt: string;
  toolId: ChatToolId | null;
  attachments?: readonly DemoAttachment[];
}): ClassifiedIntent {
  const clean = params.prompt.trim();
  const attachments = params.attachments ?? [];

  if (!clean) {
    return {
      id: "empty",
      topic: "",
      explicitTool: params.toolId,
      requiresStructuredUi: false,
      requiresThinkingTrace: false,
    };
  }

  // Explicit tool selection takes precedence for workflow routing
  if (params.toolId === "image-generation") {
    return {
      id: "image-generation",
      topic: clean,
      explicitTool: params.toolId,
      requiresStructuredUi: true,
      requiresThinkingTrace: true,
    };
  }
  if (params.toolId === "web-search" || params.toolId === "deep-research") {
    return {
      id: "web-research",
      topic: clean,
      explicitTool: params.toolId,
      requiresStructuredUi: true,
      requiresThinkingTrace: true,
    };
  }
  if (params.toolId === "code") {
    return {
      id: "code-generation",
      topic: clean,
      explicitTool: params.toolId,
      requiresStructuredUi: true,
      requiresThinkingTrace: true,
    };
  }
  if (params.toolId === "file-analysis") {
    return {
      id: "data-analysis",
      topic: clean,
      explicitTool: params.toolId,
      requiresStructuredUi: true,
      requiresThinkingTrace: true,
    };
  }
  if (params.toolId === "create-document") {
    return {
      id: "document-creation",
      topic: clean,
      explicitTool: params.toolId,
      requiresStructuredUi: true,
      requiresThinkingTrace: true,
    };
  }

  if (GREETING_RE.test(clean)) {
    return {
      id: "greeting",
      topic: clean,
      explicitTool: null,
      requiresStructuredUi: false,
      requiresThinkingTrace: false,
    };
  }

  if (IDENTITY_RE.test(clean)) {
    return {
      id: "identity",
      topic: clean,
      explicitTool: null,
      requiresStructuredUi: false,
      requiresThinkingTrace: false,
    };
  }

  if (CREATOR_RE.test(clean)) {
    return {
      id: "creator",
      topic: clean,
      explicitTool: null,
      requiresStructuredUi: false,
      requiresThinkingTrace: false,
    };
  }

  if (CAPABILITIES_RE.test(clean)) {
    return {
      id: "capabilities",
      topic: clean,
      explicitTool: null,
      requiresStructuredUi: false,
      requiresThinkingTrace: false,
    };
  }

  if (IMAGE_RE.test(clean)) {
    return {
      id: "image-generation",
      topic: clean,
      explicitTool: null,
      requiresStructuredUi: true,
      requiresThinkingTrace: true,
    };
  }

  if (attachments.length > 0 || DATA_RE.test(clean)) {
    return {
      id: "data-analysis",
      topic: clean,
      explicitTool: null,
      requiresStructuredUi: true,
      requiresThinkingTrace: true,
    };
  }

  if (DOCUMENT_RE.test(clean)) {
    return {
      id: "document-creation",
      topic: clean,
      explicitTool: null,
      requiresStructuredUi: true,
      requiresThinkingTrace: true,
    };
  }

  if (RESEARCH_RE.test(clean)) {
    return {
      id: "web-research",
      topic: clean,
      explicitTool: null,
      requiresStructuredUi: true,
      requiresThinkingTrace: true,
    };
  }

  if (CODE_RE.test(clean)) {
    return {
      id: "code-generation",
      topic: clean,
      explicitTool: null,
      requiresStructuredUi: true,
      requiresThinkingTrace: true,
    };
  }

  if (EDUCATIONAL_RE.test(clean)) {
    return {
      id: "educational",
      topic: clean,
      explicitTool: null,
      requiresStructuredUi: false,
      requiresThinkingTrace: true,
    };
  }

  if (COMPLEX_TASK_RE.test(clean)) {
    return {
      id: "complex-task",
      topic: clean,
      explicitTool: null,
      requiresStructuredUi: true,
      requiresThinkingTrace: true,
    };
  }

  return {
    id: "general-conversation",
    topic: clean,
    explicitTool: null,
    requiresStructuredUi: false,
    requiresThinkingTrace: true,
  };
}
