# COMPONENT SELECTION REPORT

## 1. Evaluation Matrix

| Candidate | Official URL | Package(s) | React 19 / Next 16 / TW4 | Backend Required? | Decision | Reason |
|---|---|---|---|---|---|---|
| **Streamdown** | https://streamdown.ai/docs/usage | `streamdown@2.8.4`, `@streamdown/code@2.0.2`, `@streamdown/math@1.1.0`, `@streamdown/mermaid@2.0.0` | Yes (`react: ^18 \|\| ^19`) | No | **Selected** | Purpose-built streaming AI Markdown renderer with Shiki syntax highlighting, KaTeX math, and Mermaid diagrams. |
| **assistant-ui** | https://www.assistant-ui.com/docs | `@assistant-ui/react@0.16.0` | Yes (`react: ^18 \|\| ^19`) | Pulls `assistant-cloud`, `assistant-stream`, `zustand`, `zod`, `@assistant-ui/core` | **Pattern Adopted (Not Installed)** | Bundling `assistant-cloud` and a second state store duplicates `DemoUserProvider` in a frontend-only phase. We adopt its compositional primitives (`Thread`, `Message`, `MessageActions`, `Thinking`, `Tool`, `Composer`) directly in `src/components/dashboard/chat/`. |
| **shadcn AI Elements** | https://ui.shadcn.com/docs/ai-elements | Registry patterns | Yes | No | **Pattern Adopted** | Avoids duplicate component ownership alongside our NEXORA Liquid Glass primitives. |
| **Motion** | https://motion.dev/ | `motion@15.0.2` (installed) | Yes | No | **Selected (Existing)** | Drives message entrance, thinking transitions, composer pills, and artifact drawer with `useReducedMotion()`. |
| **React Bits** | https://www.reactbits.dev/ | Copy-paste micro-effects | Yes | No | **Selective CSS/Motion** | No extra particle engine or canvas added; River of Intelligence stays the sole canvas. |
| **CopilotKit** | https://www.copilotkit.ai/ | `@copilotkit/*` | N/A | Yes (runtime-oriented) | **Deferred** | Recommended for a future phase if server-backed Generative UI tool calling is introduced. |
