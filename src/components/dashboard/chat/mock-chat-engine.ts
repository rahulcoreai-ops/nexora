import type {
  ChatToolId,
  DemoArtifact,
  DemoAttachment,
  GenerativeMessagePayload,
  ImageAspectRatio,
  ThinkingStep,
  ThinkingTrace,
} from "@/components/dashboard/chat/chat-types";
import { classifyConversationIntent } from "@/components/dashboard/chat/intent-classifier";

export function buildThinkingStepsForTool(
  toolId: ChatToolId | null,
  attachments: readonly DemoAttachment[],
): ThinkingStep[] {
  const steps: ThinkingStep[] = [
    {
      id: "step-understand",
      label: "Understanding request",
      detail: "Reviewing your prompt and active conversation context.",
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
      detail: "Preparing simulated workspace research references.",
      status: "pending",
    });
  } else if (toolId === "code" || toolId === "create-document") {
    steps.push({
      id: "step-tool",
      label: "Running a tool",
      detail:
        toolId === "code"
          ? "Formatting typed code blocks and diff preview."
          : "Structuring document sections and artifact output.",
      status: "pending",
    });
  } else {
    steps.push({
      id: "step-analyze",
      label: "Analyzing data",
      detail: "Organizing a clear response from workspace context.",
      status: "pending",
    });
  }

  steps.push({
    id: "step-prepare",
    label: "Preparing response",
    detail: "Formatting final output.",
    status: "pending",
  });

  return steps;
}

export function buildGenerativePayloadForPrompt(params: {
  prompt: string;
  toolId: ChatToolId | null;
  attachments: readonly DemoAttachment[];
}): GenerativeMessagePayload | undefined {
  const { prompt, toolId, attachments } = params;
  const intent = classifyConversationIntent({ prompt, toolId, attachments });
  const clean = prompt.trim();
  const shortTopic = clean.slice(0, 64) || "Workspace query";

  if (!intent.requiresStructuredUi) {
    return undefined;
  }

  if (intent.id === "web-research") {
    const isDeep = toolId === "deep-research";
    return {
      toolExecution: {
        id: `exec-${toolId ?? "web-search"}`,
        toolId: toolId ?? "web-search",
        label: isDeep ? "Deep Research" : "Web Search",
        actionText: isDeep
          ? "Researching (Demo Preview)"
          : "Searching (Demo Preview)",
        status: "completed",
        isDemoSimulated: true,
        summary: `Topic: ${shortTopic}`,
      },
      taskPlan: isDeep
        ? {
            id: `plan-${Date.now()}`,
            title: "Multi-step Research Plan",
            status: "completed",
            items: [
              {
                id: "tp-1",
                title: "Scope key architecture & evaluation criteria",
                status: "completed",
              },
              {
                id: "tp-2",
                title: "Cross-check simulated reference notes",
                status: "completed",
              },
              {
                id: "tp-3",
                title: "Synthesize comparison & structured takeaways",
                status: "completed",
              },
            ],
          }
        : undefined,
      research: {
        id: `res-${Date.now()}`,
        query: shortTopic,
        status: "completed",
        sourcedSummary:
          "Simulated reference notes highlight modular component boundaries, deterministic state transitions, and strict separation between sourced evidence and synthesized interpretation.",
        interpretation: `For "${shortTopic}", prioritize clear user-facing state indicators and verifiable artifacts before adding live external APIs.`,
        citations: [
          {
            id: "cit-1",
            index: 1,
            title: "NEXORA Generative UI Architecture Notes",
            domain: "nexora.local/docs",
            url: "#research-reference-1",
            excerpt:
              "Structured workspace outputs separate factual source excerpts from assistant interpretation in Frontend Demo Mode.",
            isDemoReference: true,
          },
          {
            id: "cit-2",
            index: 2,
            title: "Workflow Determinism & Human Approval Patterns",
            domain: "nexora.local/patterns",
            url: "#research-reference-2",
            excerpt:
              "Consequential actions surface an explicit Approval Card with Approve, Cancel, and local-state-only notice.",
            isDemoReference: true,
          },
        ],
        caveat:
          "Frontend Demo Mode: No live search provider is connected. Citations above are simulated workspace reference previews.",
      },
      insights: isDeep
        ? [
            {
              id: "ins-1",
              label: "Clarity Score (Demo)",
              value: "94%",
              delta: "+12%",
              note: "Structured brief with explicit scope & constraints",
            },
            {
              id: "ins-2",
              label: "Reference Coverage",
              value: "2 / 2",
              note: "Simulated local workspace references attached",
            },
          ]
        : undefined,
    };
  }

  if (intent.id === "code-generation") {
    return {
      toolExecution: {
        id: "exec-code",
        toolId: "code",
        label: "Code",
        actionText: "Preparing code artifact",
        status: "completed",
        isDemoSimulated: true,
        summary: "TypeScript module & diff preview ready",
      },
      taskPlan: {
        id: `plan-code-${Date.now()}`,
        title: "Code Generation Plan",
        status: "completed",
        items: [
          { id: "c-1", title: "Define WorkspaceQuery interface", status: "completed" },
          { id: "c-2", title: "Implement buildStructuredPlan helper", status: "completed" },
          { id: "c-3", title: "Emit reviewable diff & artifact", status: "completed" },
        ],
      },
      diffEntries: [
        {
          id: "diff-1",
          field: "src/lib/workspace-plan.ts",
          before: "export function buildPlan(q: string) { return q; }",
          after: "export function buildStructuredPlan(input: WorkspaceQuery) { ... }",
          note: "Typed input contract + deterministic step array",
        },
      ],
      approval: {
        id: `appr-code-${Date.now()}`,
        title: "Apply proposed TypeScript changes?",
        summary:
          "Review the generated module and diff before marking it applied in your local demo session.",
        targetLabel: "src/lib/workspace-plan.ts",
        riskLevel: "medium",
        status: "awaiting-approval",
        demoNotice:
          "Frontend Demo Mode: Approving updates local UI state only — no files on disk are modified.",
      },
    };
  }

  if (intent.id === "data-analysis") {
    return {
      toolExecution: {
        id: "exec-files",
        toolId: "file-analysis",
        label: "File Analysis",
        actionText: "Analyzing data preview",
        status: "completed",
        isDemoSimulated: true,
        summary: `${attachments.length || 1} local preview(s) inspected`,
      },
      contextItems: [
        {
          id: "ctx-1",
          label: "Inspected Input",
          value:
            attachments.length > 0
              ? attachments.map((a) => a.name).join(", ")
              : shortTopic,
          source: "Local workspace preview",
        },
        {
          id: "ctx-2",
          label: "Analysis Scope",
          value: "Frontend Demo Preview",
          source: "No live parser or external warehouse",
        },
      ],
      recordsTable: {
        id: `tbl-${Date.now()}`,
        title: "Structured Data Preview",
        columns: ["Item", "Type", "Status"],
        rows:
          attachments.length > 0
            ? attachments.map((a) => ({
                Item: a.name,
                Type: a.kind,
                Status: "Previewed",
              }))
            : [
                {
                  Item: "sample-records.csv",
                  Type: "tabular",
                  Status: "Previewed",
                },
                {
                  Item: "summary-metrics.json",
                  Type: "json",
                  Status: "Ready",
                },
              ],
      },
    };
  }

  if (intent.id === "document-creation") {
    return {
      toolExecution: {
        id: "exec-doc",
        toolId: "create-document",
        label: "Create Document",
        actionText: "Drafting document",
        status: "completed",
        isDemoSimulated: true,
        summary: "Structured Markdown brief ready",
      },
      approval: {
        id: `appr-doc-${Date.now()}`,
        title: "Save drafted document to local workspace?",
        summary: `Confirm saving "${shortTopic}" brief in your local demo session.`,
        targetLabel: "Document Artifact (.md)",
        riskLevel: "low",
        status: "awaiting-approval",
        demoNotice:
          "Frontend Demo Mode: Confirmation updates local UI state only.",
      },
    };
  }

  if (intent.id === "image-generation") {
    return {
      toolExecution: {
        id: "exec-img",
        toolId: "image-generation",
        label: "Image Generation",
        actionText: "Preparing visual preview",
        status: "completed",
        isDemoSimulated: true,
        summary: "Image Generation Studio (Demo Preview)",
      },
    };
  }

  if (intent.id === "complex-task") {
    return {
      taskPlan: {
        id: `plan-task-${Date.now()}`,
        title: `Execution Plan: ${shortTopic}`,
        status: "completed",
        items: [
          {
            id: "step-1",
            title: "Clarify goals, constraints, and success metrics",
            status: "completed",
          },
          {
            id: "step-2",
            title: "Break work into verifiable milestones",
            status: "completed",
          },
          {
            id: "step-3",
            title: "Review deliverables and iterate",
            status: "completed",
          },
        ],
      },
      recommendations: [
        {
          id: "rec-doc",
          title: "Turn into Document Brief",
          rationale: "Generate a structured Markdown specification.",
          impact: "Document Artifact",
          actionPrompt: `Write a structured brief for: ${shortTopic}`,
        },
        {
          id: "rec-code",
          title: "Scaffold TypeScript Module",
          rationale: "Create typed interfaces and helper functions.",
          impact: "Code Artifact",
          actionPrompt: `Write TypeScript code for: ${shortTopic}`,
        },
      ],
    };
  }

  return undefined;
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
  generative?: GenerativeMessagePayload;
} {
  const { prompt, toolId, attachments, modelId } = params;
  const now = new Date().toISOString();
  const clean = prompt.trim();
  const intent = classifyConversationIntent({ prompt, toolId, attachments });
  const generative = buildGenerativePayloadForPrompt({
    prompt,
    toolId,
    attachments,
  });

  const attachmentNote =
    attachments.length > 0
      ? `\n\nAttached previews: ${attachments.map((a) => `\`${a.name}\``).join(", ")}`
      : "";

  if (intent.id === "empty") {
    return {
      content:
        "Please enter a question or choose a tool in the composer to get started.",
      artifact: null,
      followUps: [],
      thinking: {
        state: "Completed",
        durationMs: 120,
        steps: [
          {
            id: "step-understand",
            label: "Understanding request",
            detail: "Waiting for prompt input.",
            status: "completed",
          },
        ],
      },
    };
  }

  if (intent.id === "greeting") {
    return {
      content:
        "Hi! I'm **NEXORA**. What are we working on today — writing, coding, research, or planning?",
      artifact: null,
      followUps: [
        "Explain React hooks simply",
        "Write a business plan outline",
        "Help me scaffold TypeScript code",
      ],
      thinking: {
        state: "Completed",
        durationMs: 180,
        steps: [
          {
            id: "step-understand",
            label: "Understanding request",
            detail: "Natural greeting.",
            status: "completed",
          },
        ],
      },
    };
  }

  if (intent.id === "identity") {
    return {
      content:
        "I'm **NEXORA**, your adaptive AI workspace assistant. Right now I'm running in local frontend preview mode, so I can help you explore workflows, drafts, and structured artifacts without sending data to an external API.",
      artifact: null,
      followUps: [
        "What can you do?",
        "Show me a code artifact example",
        "Draft a project brief",
      ],
      thinking: {
        state: "Completed",
        durationMs: 210,
        steps: [
          {
            id: "step-understand",
            label: "Understanding request",
            detail: "Answered assistant identity question.",
            status: "completed",
          },
        ],
      },
    };
  }

  if (intent.id === "creator") {
    return {
      content:
        "I was built as part of **NEXORA** — an Adaptive AI Workspace and Prompt Engineering platform designed to bring structured thinking, prompt craft, research, and artifact creation into one calm interface.",
      artifact: null,
      followUps: [
        "What can you do?",
        "Explore Prompt Engineering Academy",
        "Start a structured document",
      ],
      thinking: {
        state: "Completed",
        durationMs: 240,
        steps: [
          {
            id: "step-understand",
            label: "Understanding request",
            detail: "Explained NEXORA platform background.",
            status: "completed",
          },
        ],
      },
    };
  }

  if (intent.id === "capabilities") {
    return {
      content: `Here's how I can help inside **NEXORA**:\n\n- **Write & Structure:** Draft briefs, business plans, specs, and Markdown documents.\n- **Code & Review:** Generate typed TypeScript/React snippets and reviewable diff previews.\n- **Research & Citations:** Organize structured summaries with expandable reference previews.\n- **Data & Files:** Inspect attached file previews and sortable tables.\n- **Visual Studio:** Open the Image Generation Studio for deterministic layout previews.\n\n*(Running in local Frontend Demo Mode — no live external API is connected yet.)*`,
      artifact: null,
      followUps: [
        "Write TypeScript code for a custom hook",
        "Write a business plan",
        "Search AI trends",
      ],
      thinking: {
        state: "Completed",
        durationMs: 290,
        steps: [
          {
            id: "step-understand",
            label: "Understanding request",
            detail: "Summarized workspace capabilities.",
            status: "completed",
          },
        ],
      },
    };
  }

  if (intent.id === "educational") {
    const lower = clean.toLowerCase();
    if (lower.includes("react")) {
      return {
        content: `**React** is a declarative JavaScript library for building user interfaces out of small, reusable **components**.\n\nInstead of manually mutating the DOM, you describe what the UI should look like for a given state:\n\n- **Components:** Self-contained functions that accept \`props\` and return JSX.\n- **State & Hooks:** \`useState\`, \`useEffect\`, and \`useMemo\` let components manage local state and side effects cleanly.\n- **Predictable Updates:** When state changes, React reconciles only the parts of the DOM that need to update.`,
        artifact: null,
        followUps: [
          "Show a practical React example",
          "Explain React hooks",
          "Compare React with Vue",
        ],
        thinking: {
          state: "Completed",
          durationMs: 420,
          steps: [
            {
              id: "step-understand",
              label: "Understanding request",
              detail: "Identified educational query about React.",
              status: "completed",
            },
            {
              id: "step-prepare",
              label: "Preparing response",
              detail: "Organized concise explanation.",
              status: "completed",
            },
          ],
        },
      };
    }

    if (lower.includes("climate change")) {
      return {
        content: `**Climate change** refers to long-term shifts in Earth's average temperatures and weather patterns, driven primarily since the 1800s by human activities.\n\n### Core Drivers\n- **Greenhouse Gas Emissions:** Burning fossil fuels (coal, oil, gas) releases carbon dioxide and methane that trap heat in the atmosphere.\n- **Land Use Changes:** Deforestation reduces natural carbon sinks.\n\n### Observable Effects\n- Rising global average surface and ocean temperatures.\n- More frequent heatwaves, intense storms, and shifting precipitation patterns.\n- Glacier retreat and gradual sea-level rise.\n\n### Key Responses\n- **Mitigation:** Transitioning to clean energy, improving efficiency, and protecting ecosystems.\n- **Adaptation:** Building resilient infrastructure, water management, and early-warning systems.`,
        artifact: null,
        followUps: [
          "Compare mitigation vs adaptation",
          "Explain carbon capture simply",
          "Turn this into a study summary",
        ],
        thinking: {
          state: "Completed",
          durationMs: 480,
          steps: [
            {
              id: "step-understand",
              label: "Understanding request",
              detail: "Identified educational query on climate science.",
              status: "completed",
            },
            {
              id: "step-prepare",
              label: "Preparing response",
              detail: "Structured drivers, effects, and responses.",
              status: "completed",
            },
          ],
        },
      };
    }

    return {
      content: `Here is a clear overview of **${clean}**:${attachmentNote}\n\nTo understand it quickly, focus on three parts:\n1. **Core Concept:** What problem it solves and its fundamental building blocks.\n2. **How It Works:** The main inputs, transformations, and outputs involved.\n3. **Practical Trade-offs:** Where it shines versus where simpler alternatives work better.`,
      artifact: null,
      followUps: [
        `Show a practical example of ${clean.slice(0, 32)}`,
        "Explain this step by step",
        "Summarize key takeaways",
      ],
      thinking: {
        state: "Completed",
        durationMs: 410,
        steps: buildThinkingStepsForTool(toolId, attachments).map((s) => ({
          ...s,
          status: "completed",
        })),
      },
    };
  }

  if (intent.id === "code-generation") {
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
      content: `Here is a typed TypeScript module for **${clean.slice(0, 64)}**:${attachmentNote}\n\n\`\`\`typescript\n${codeSnippet}\n\`\`\`\n\nI've also attached the code artifact and a reviewable diff preview below.`,
      artifact: {
        id: `art-code-${Date.now()}`,
        title: "workspace-plan.ts",
        kind: "code",
        language: "typescript",
        content: codeSnippet,
        createdAt: now,
      },
      followUps: [
        "Add unit tests for buildStructuredPlan",
        "Refactor with Zod validation",
        "Explain the TypeScript types",
      ],
      thinking: {
        state: "Completed",
        durationMs: 820,
        steps: buildThinkingStepsForTool("code", attachments).map((s) => ({
          ...s,
          status: "completed",
        })),
      },
      generative,
    };
  }

  if (intent.id === "web-research") {
    const isDeep = toolId === "deep-research";
    const docContent = `# ${isDeep ? "Deep Research Synthesis" : "Research Summary"}\n\n**Topic:** ${clean}\n\n## 1. Research Steps\n- Scoped workspace requirements\n- Cross-checked simulated reference notes\n\n## 2. Comparison Matrix\n\n| Dimension | Baseline | Recommended |\n| :--- | :--- | :--- |\n| State Scope | Global | Per-conversation |\n| Rendering | Plain text | Streamdown + Code + KaTeX |\n| Activity | Spinner | Collapsible Step Trace |\n\n*Frontend Demo Mode: Simulated workspace references — no live search API connected.*`;

    return {
      content: isDeep
        ? `### Deep Research Synthesis\n\nI organized a structured synthesis for **${clean}** below, separating simulated reference notes from generated recommendations.${attachmentNote}`
        : `Here is a structured research preview for **${clean}** with expandable reference cards below.${attachmentNote}`,
      artifact: isDeep
        ? {
            id: `art-research-${Date.now()}`,
            title: "Deep Research Brief.md",
            kind: "document",
            content: docContent,
            createdAt: now,
          }
        : null,
      followUps: [
        "Compare the sources",
        "Explore a related topic",
        "Summarize the findings",
      ],
      thinking: {
        state: "Completed",
        durationMs: isDeep ? 1120 : 780,
        steps: buildThinkingStepsForTool(
          toolId ?? "web-search",
          attachments,
        ).map((s) => ({
          ...s,
          status: "completed",
        })),
      },
      generative,
    };
  }

  if (intent.id === "data-analysis") {
    const chartJson = JSON.stringify({
      labels: ["Clarity", "Structure", "Completeness", "Readability"],
      values: [88, 92, 85, 95],
    });
    return {
      content: `### Data & File Preview\n\nI inspected the available local input for **${clean.slice(0, 64)}** and organized the results into a sortable table and metric preview.${attachmentNote}`,
      artifact: {
        id: `art-chart-${Date.now()}`,
        title: "Analysis Metrics (Demo Preview)",
        kind: "chart",
        content: chartJson,
        createdAt: now,
      },
      followUps: [
        "Export summary as Markdown",
        "Highlight top anomalies",
        "Draft an executive overview",
      ],
      thinking: {
        state: "Completed",
        durationMs: 890,
        steps: buildThinkingStepsForTool("file-analysis", attachments).map(
          (s) => ({
            ...s,
            status: "completed",
          }),
        ),
      },
      generative,
    };
  }

  if (intent.id === "document-creation") {
    const isBusinessPlan = /business plan/i.test(clean);
    const docBody = isBusinessPlan
      ? `# Business Plan Outline\n\n**Prepared for:** ${clean}\n\n## 1. Executive Summary\n- Core problem, target customer segment, and value proposition.\n\n## 2. Market & Positioning\n- Ideal customer profile, competitive differentiation, and distribution.\n\n## 3. Product & Operations\n- MVP scope, key milestones, and delivery workflow.\n\n## 4. Financial Model\n- Pricing tiers, unit economics, and 12-month runway assumptions.`
      : `# Structured Brief\n\n**Topic:** ${clean}\n\n## 1. Executive Summary\n- Clear problem statement and target outcome.\n\n## 2. Scope & Deliverables\n- Primary components and verifiable milestones.\n\n## 3. Next Actions\n- Immediate priorities and ownership.`;

    return {
      content: `I've drafted a structured document for **${clean.slice(0, 64)}** and opened it in the **Artifact Preview**.${attachmentNote}`,
      artifact: {
        id: `art-doc-${Date.now()}`,
        title: isBusinessPlan ? "Business Plan.md" : "NEXORA Brief.md",
        kind: "document",
        content: docBody,
        createdAt: now,
      },
      followUps: isBusinessPlan
        ? [
            "Create a financial forecast",
            "Prepare an executive summary",
            "Create a pitch deck",
          ]
        : [
            "Expand section 2 with timelines",
            "Convert this into a task plan",
            "Refine executive summary",
          ],
      thinking: {
        state: "Completed",
        durationMs: 920,
        steps: buildThinkingStepsForTool("create-document", attachments).map(
          (s) => ({
            ...s,
            status: "completed",
          }),
        ),
      },
      generative,
    };
  }

  if (intent.id === "image-generation") {
    const imgUrl = buildDeterministicDemoImageUrl({
      prompt: clean,
      style: "Editorial",
      aspectRatio: "16:9",
      variantIndex: 0,
    });
    return {
      content: `Opened **Image Generation Studio** for **${clean.slice(0, 64)}**.\n\nYou can adjust style presets, aspect ratio, guidance scale, and compare variations directly in the studio. *(Demo Preview — no live image API connected.)*`,
      artifact: {
        id: `art-img-${Date.now()}`,
        title: "Image Preview (Demo)",
        kind: "image",
        content: `Demo visual preview for: ${clean}`,
        imageUrl: imgUrl,
        aspectRatio: "16:9",
        createdAt: now,
      },
      followUps: [
        "Try 1:1 aspect ratio in Image Studio",
        "Switch to Minimalist style",
        "Create a brand brief document",
      ],
      thinking: {
        state: "Completed",
        durationMs: 740,
        steps: buildThinkingStepsForTool("image-generation", attachments).map(
          (s) => ({
            ...s,
            status: "completed",
          }),
        ),
      },
      generative,
    };
  }

  if (intent.id === "complex-task") {
    return {
      content: `Here is a structured execution plan for **${clean.slice(0, 72)}**:${attachmentNote}\n\nStart by locking the core requirements and constraints, then break implementation into small, verifiable milestones.`,
      artifact: null,
      followUps: [
        `Write a structured brief for ${clean.slice(0, 32)}`,
        `Write TypeScript code for ${clean.slice(0, 32)}`,
        "Identify top risks and mitigations",
      ],
      thinking: {
        state: "Completed",
        durationMs: 680,
        steps: buildThinkingStepsForTool(toolId, attachments).map((s) => ({
          ...s,
          status: "completed",
        })),
      },
      generative,
    };
  }

  // Natural general-conversation fallback (no repetitive boilerplate)
  return {
    content: `Here's a concise take on **${clean.slice(0, 80)}**:${attachmentNote}\n\nIf you'd like to go deeper, tell me your target audience, constraints, or preferred format (code, document brief, or research comparison) and we'll shape it from there.`,
    artifact: null,
    followUps: [
      `Draft a structured brief on ${clean.slice(0, 30)}`,
      `Break this down step by step`,
      "Give a concrete example",
    ],
    thinking: {
      state: "Completed",
      durationMs: 460,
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
