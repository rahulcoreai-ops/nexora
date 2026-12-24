import type {
  ChatToolId,
  DemoArtifact,
  DemoAttachment,
  ImageAspectRatio,
  ThinkingStep,
  ThinkingTrace,
} from "@/components/dashboard/chat/chat-types";

export function buildThinkingStepsForTool(
  toolId: ChatToolId | null,
  attachments: readonly DemoAttachment[],
): ThinkingStep[] {
  const steps: ThinkingStep[] = [
    {
      id: "step-understand",
      label: "Understanding request",
      detail: "Parsing prompt intent and active workspace context.",
      status: "pending",
    },
  ];

  if (attachments.length > 0 || toolId === "file-analysis") {
    steps.push({
      id: "step-files",
      label: "Reading files",
      detail: `Inspecting ${attachments.length || 1} local attachment preview(s).`,
      status: "pending",
    });
  }

  if (toolId === "web-search" || toolId === "deep-research") {
    steps.push({
      id: "step-search",
      label: "Searching",
      detail: "Running simulated knowledge & reference lookup (Demo Mode).",
      status: "pending",
    });
  } else if (toolId === "code" || toolId === "create-document") {
    steps.push({
      id: "step-tool",
      label: "Running a tool",
      detail:
        toolId === "code"
          ? "Formatting typed code blocks and artifact output."
          : "Structuring document sections and tables.",
      status: "pending",
    });
  } else {
    steps.push({
      id: "step-analyze",
      label: "Analyzing data",
      detail: "Synthesizing structured response from demo workspace context.",
      status: "pending",
    });
  }

  steps.push({
    id: "step-prepare",
    label: "Preparing response",
    detail: "Streaming formatted Markdown output.",
    status: "pending",
  });

  return steps;
}

export function generateMockAssistantPayload(params: {
  prompt: string;
  toolId: ChatToolId | null;
  attachments: readonly DemoAttachment[];
  modelId: string;
}): {
  content: string;
  artifact: DemoArtifact | null;
  followUps: string[];
  thinking: ThinkingTrace;
} {
  const { prompt, toolId, attachments, modelId } = params;
  const now = new Date().toISOString();
  const attachmentNote =
    attachments.length > 0
      ? `\n\n> **Attached Previews:** ${attachments.map((a) => `\`${a.name}\``).join(", ")}`
      : "";

  if (toolId === "code") {
    const codeSnippet = `export interface WorkspaceQuery {
  userId: string;
  prompt: string;
  modelId: "${modelId}";
}

export function buildStructuredPlan(input: WorkspaceQuery) {
  return {
    scope: input.userId,
    summary: input.prompt.slice(0, 80),
    steps: ["Validate context", "Synthesize output", "Emit artifact"],
  };
}`;
    return {
      content: `### Structured TypeScript Implementation\n\nHere is a clean, frontend-ready TypeScript pattern for **${prompt.slice(0, 64)}**:${attachmentNote}\n\n\`\`\`typescript\n${codeSnippet}\n\`\`\`\n\n- **Strict typing:** Zero \`any\` types.\n- **Preview notice:** Generated in **Frontend Demo Mode** (${modelId}).`,
      artifact: {
        id: `art-${Date.now()}`,
        title: "workspace-plan.ts",
        kind: "code",
        language: "typescript",
        content: codeSnippet,
        createdAt: now,
      },
      followUps: [
        "Add Vitest unit tests for buildStructuredPlan",
        "Convert this into a React hook",
        "Export as a Markdown spec",
      ],
      thinking: {
        state: "Completed",
        durationMs: 920,
        steps: buildThinkingStepsForTool(toolId, attachments).map((s) => ({
          ...s,
          status: "completed",
        })),
      },
    };
  }

  if (toolId === "create-document") {
    const docBody = `# Project Brief: ${prompt.slice(0, 60)}\n\n## Executive Summary\nPrepared in NEXORA Frontend Demo Mode for structured planning and review.\n\n## Key Deliverables\n| Phase | Focus | Status |\n|---|---|---|\n| Phase 1 | Architecture & Scope | Ready |\n| Phase 2 | Implementation | In Progress |\n| Phase 3 | QA & Sign-off | Planned |\n\n## Next Actions\n1. Review acceptance criteria.\n2. Confirm responsive Dark & Light parity.`;
    return {
      content: `### Document Draft Ready\n\nI prepared a structured Markdown brief in the **Artifact Panel**.${attachmentNote}\n\n| Section | Purpose |\n|---|---|\n| Executive Summary | Aligns scope and constraints |\n| Key Deliverables | Tracks phased milestones |\n| Next Actions | Defines immediate verification steps |`,
      artifact: {
        id: `art-${Date.now()}`,
        title: "NEXORA Project Brief.md",
        kind: "document",
        content: docBody,
        createdAt: now,
      },
      followUps: [
        "Expand the Next Actions checklist",
        "Add a Mermaid architecture diagram",
        "Summarize into 3 bullet points",
      ],
      thinking: {
        state: "Completed",
        durationMs: 880,
        steps: buildThinkingStepsForTool(toolId, attachments).map((s) => ({
          ...s,
          status: "completed",
        })),
      },
    };
  }

  if (toolId === "web-search") {
    const summaryTable = `| Source (Simulated Demo) | Focus | Relevance |\n|---|---|---|\n| NEXORA Architecture Notes | Modular React & App Router | High |\n| Prompt Patterns Guide | Structured system prompts | High |\n| Local Workspace Context | ${prompt.slice(0, 32)} | Direct |`;
    return {
      content: `### Simulated Web Search Summary\n\n**Query:** *${prompt.slice(0, 72)}* *(Frontend Demo Mode — no external search API connected)*${attachmentNote}\n\n#### Sources (Simulated)\n- **NEXORA Architecture Notes** — Modular React 19 + Next.js App Router patterns\n- **Prompt Engineering Guide** — Deterministic context & output constraints\n\n#### Key Takeaways\n1. Separate data adapters from UI presentation components.\n2. Keep persistent tool state scoped per conversation.`,
      artifact: {
        id: `art-${Date.now()}`,
        title: "Search Sources & Summary",
        kind: "table",
        content: summaryTable,
        createdAt: now,
      },
      followUps: [
        "Compare these findings in Deep Research",
        "Turn this summary into a Document",
        "Generate TypeScript code from this",
      ],
      thinking: {
        state: "Completed",
        durationMs: 940,
        steps: buildThinkingStepsForTool(toolId, attachments).map((s) => ({
          ...s,
          status: "completed",
        })),
      },
    };
  }

  if (toolId === "deep-research") {
    const researchDoc = `# Deep Research Synthesis\n\n**Topic:** ${prompt.slice(0, 64)}\n\n## 1. Research Steps\n- Scoped workspace requirements\n- Cross-checked architectural trade-offs\n\n## 2. Comparison Matrix\n| Dimension | Baseline | Recommended |\n|---|---|---|\n| State Scope | Global | Per-conversation |\n| Rendering | Plain text | Streamdown + Code + KaTeX |\n| Activity | Spinner | Collapsible Step Trace |`;
    return {
      content: `### Deep Research Synthesis\n\nCompleted multi-step frontend synthesis for **${prompt.slice(0, 72)}** *(Demo Mode)*:${attachmentNote}\n\n1. **Synthesis:** Cohesive 3-pane layout balances navigation, reading width, and contextual inspection.\n2. **Verification:** Complexity scales as $O(n)$ with thread length.\n\n| Dimension | Baseline | Recommended |\n|---|---|---|\n| State Scope | Global | Per-conversation |\n| Outputs | Inline | Right Artifact Panel |`,
      artifact: {
        id: `art-${Date.now()}`,
        title: "Deep Research Brief.md",
        kind: "document",
        content: researchDoc,
        createdAt: now,
      },
      followUps: [
        "Export this research brief",
        "Create an implementation checklist",
        "Summarize into 3 bullets",
      ],
      thinking: {
        state: "Completed",
        durationMs: 1120,
        steps: buildThinkingStepsForTool(toolId, attachments).map((s) => ({
          ...s,
          status: "completed",
        })),
      },
    };
  }

  if (toolId === "file-analysis") {
    const chartData = JSON.stringify({
      labels: ["Structure", "Readability", "Coverage", "Safety"],
      values: [90, 86, 84, 96],
    });
    return {
      content: `### File Analysis Summary\n\nInspected local attachment metadata for **${prompt.slice(0, 64)}** *(Frontend Demo Mode)*:${attachmentNote}\n\n- **Files Reviewed:** ${attachments.length > 0 ? attachments.map((a) => `\`${a.name}\``).join(", ") : "Active workspace context"}\n- **Output:** Metric breakdown chart opened in the Artifact Panel.`,
      artifact: {
        id: `art-${Date.now()}`,
        title: "File Analysis Metrics",
        kind: "chart",
        content: chartData,
        createdAt: now,
      },
      followUps: [
        "Generate a refactoring checklist",
        "Create a summary document",
        "Write unit tests for this module",
      ],
      thinking: {
        state: "Completed",
        durationMs: 890,
        steps: buildThinkingStepsForTool(toolId, attachments).map((s) => ({
          ...s,
          status: "completed",
        })),
      },
    };
  }

  if (toolId === "image-generation") {
    const previewUrl = buildDeterministicDemoImageUrl({
      prompt,
      style: "Obsidian Glass",
      aspectRatio: "16:9",
      variantIndex: 0,
    });
    return {
      content: `### Visual Preview Generated\n\nCreated a deterministic **Demo Preview** for **${prompt.slice(0, 64)}** *(No live image API connected)*.\n\nYou can adjust style, aspect ratio, or size in the **Image Generation Studio** below.`,
      artifact: {
        id: `art-${Date.now()}`,
        title: prompt.slice(0, 32) || "NEXORA Visual Preview",
        kind: "image",
        content: prompt,
        imageUrl: previewUrl,
        aspectRatio: "16:9",
        createdAt: now,
      },
      followUps: [
        "Try 1:1 aspect ratio in Image Studio",
        "Create a design brief document",
      ],
      thinking: {
        state: "Completed",
        durationMs: 760,
        steps: buildThinkingStepsForTool(toolId, attachments).map((s) => ({
          ...s,
          status: "completed",
        })),
      },
    };
  }

  return {
    content: `### NEXORA Workspace Response\n\nHere is a structured response for **${prompt.slice(0, 72)}**:${attachmentNote}\n\n- **Context:** Active local demo session using \`${modelId}\`.\n- **Next Step:** Open any code or document in the Artifact Panel, edit your prompt above, or switch tools in the composer.\n\n\`\`\`json\n{\n  "mode": "frontend-demo",\n  "model": "${modelId}",\n  "status": "ready"\n}\n\`\`\``,
    artifact: null,
    followUps: [
      "Turn this into a structured document",
      "Write TypeScript code for this",
      "Summarize key takeaways",
    ],
    thinking: {
      state: "Completed",
      durationMs: 780,
      steps: buildThinkingStepsForTool(toolId, attachments).map((s) => ({
        ...s,
        status: "completed",
      })),
    },
  };
}

export function buildDeterministicDemoImageUrl(params: {
  prompt: string;
  style: string;
  aspectRatio: ImageAspectRatio;
  variantIndex: number;
}): string {
  const dims: Record<ImageAspectRatio, { w: number; h: number }> = {
    "1:1": { w: 512, h: 512 },
    "16:9": { w: 640, h: 360 },
    "9:16": { w: 360, h: 640 },
    "4:3": { w: 560, h: 420 },
    "3:2": { w: 600, h: 400 },
  };
  const { w, h } = dims[params.aspectRatio];
  const safePrompt = params.prompt
    .slice(0, 42)
    .replace(/[<>&"']/g, "");
  const accent = params.variantIndex % 2 === 0 ? "#C7F36B" : "#8BBF3F";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="g" cx="50%" cy="42%" r="65%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.28"/>
      <stop offset="65%" stop-color="#141816" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#0B0D0C" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  <circle cx="${Math.round(w * 0.5)}" cy="${Math.round(h * 0.45)}" r="${Math.round(Math.min(w, h) * 0.24)}" fill="none" stroke="${accent}" stroke-width="1.5" stroke-opacity="0.65"/>
  <circle cx="${Math.round(w * 0.5)}" cy="${Math.round(h * 0.45)}" r="${Math.round(Math.min(w, h) * 0.14)}" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-width="1"/>
  <text x="${Math.round(w * 0.5)}" y="${Math.round(h * 0.8)}" text-anchor="middle" fill="#F3F5F2" font-family="ui-sans-serif, system-ui, sans-serif" font-size="14" font-weight="600">${safePrompt || "NEXORA Visual Preview"}</text>
  <text x="${Math.round(w * 0.5)}" y="${Math.round(h * 0.87)}" text-anchor="middle" fill="#A5ADA7" font-family="ui-monospace, monospace" font-size="11">DEMO PREVIEW • ${params.style} • ${params.aspectRatio}</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
