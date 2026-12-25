# 01. Component Source Research

## Primary & Additional Sources Audited

1. **Beautiful UI** — `https://www.beautifului.dev/`
   - **Focus**: Handcrafted copy-paste React + Tailwind CSS components for agentic workflows and generative UI.
   - **Relevant Components**: `Thinking`, `Streaming Text`, `Tool Chips`, `Task Rows`, `Task Plan`, `Approval Card`, `Expired Approval`, `Agent Ask`, `Recommendation Card`, `Context Cards`, `Diff Table`, `Records Table`, `Insight Cards`, `Code Block`, `Selection Actions`.
   - **Architecture Fit**: MIT-licensed source-level copy-paste primitives compatible with React 19, Next.js 16 App Router, and Tailwind CSS 4.

2. **AI Native UI Kit** — `https://ai-native-ui.com/`
   - **Focus**: Accessible shadcn-compatible copy-paste React + Tailwind components for AI-native interfaces.
   - **Relevant Components**: `Prompt Composer`, `Attachment Composer`, `Follow-up Suggestions`, `Reasoning Disclosure`, `Agent Steps`, `Source Citations`, `Caveat`, `Action Approval`, `Parameters` (range/value controls), `Job Toast`.
   - **Architecture Fit**: Open source-owned components; adapted directly into NEXORA's Obsidian / Ivory / Muted Chartreuse token system (`--nx-*`) without introducing a second design system or duplicate primitives.

3. **UI Skills — Generative UI** — `https://www.ui-skills.com/components/generative-ui`
   - **Focus**: Design engineering guardrails (`ui-skills-root`, `improve-ui`, `improve-animations`, `baseline-ui`) for spacing, hierarchy, reduced-motion, and compositor-only animations.

4. **Retained Existing Ecosystem**
   - **Vayu UI** (`https://vayu-ui.com/`): `Badge`, `Tooltip`, `Alert`, `Skeleton` retained in `src/ui/components/`.
   - **Streamdown** (`https://streamdown.ai/docs/usage`): `streamdown` + `@streamdown/code`, `@streamdown/math`, `@streamdown/mermaid` retained as the single Markdown renderer.
   - **Prompt Kit / AICSS / assistant-ui**: Inspected for patterns; not installed as separate runtimes to preserve `DemoUserProvider` and avoid duplicate chat state stores.
