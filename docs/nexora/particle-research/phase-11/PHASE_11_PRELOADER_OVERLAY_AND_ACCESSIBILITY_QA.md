# Phase 11 Preloader Overlay and Accessibility QA

## Overlay Stacking Audit (Checkpoint A)
- `NexoraPreloader`: `fixed inset-0 z-[90]` (`src/components/river/nexora-preloader.tsx:65`)
- `ThemeToggle` overlay: `pointer-events-none z-[9999]` (`src/components/theme/theme-toggle.tsx:202`)
- `FloatingChatbot` (`ChatbotLauncher` at `src/components/chatbot/chatbot-launcher.tsx:16`, `ChatbotPanel` at `src/components/chatbot/chatbot-panel.tsx:83`): `fixed z-50`, mounted in `NexoraProviders` (`src/components/providers/nexora-providers.tsx:21`) outside `RiverProvider`/`RiverRenderer` (`src/app/page.tsx:17-19`)
- `WorkspaceSearchDialog` (`src/components/layout/workspace-search-dialog.tsx:268`): `z-50`
- `NavigationMenu` (`src/components/layout/navigation-menu.tsx:195`): `z-40`
- `<main>` (`src/app/page.tsx:21`): `z-10`
- `RiverCanvas3D` (`src/components/river/r3f/river-canvas-3d.tsx:184`): `z-0`

## `inert` Isolation Fix (Checkpoint B/C)
- Added `PreloaderOverlayContext` and `preloaderActive` state in `src/components/river/river-provider.tsx`.
- Updated `src/components/providers/nexora-providers.tsx` to mark `[data-nexora-app-shell]` and `[data-nexora-chatbot-shell]` (`FloatingChatbot`) as `inert` while `preloaderActive` is `true`, restoring interactivity on reveal.

## QA Results
- Headed Chromium (`9/9` scenarios): `chatbotInertDuringPreload: true` -> `false` after reveal.
- `e2e/landing.spec.ts` (`27/27` tests): verified `NexoraPreloader` `inert` behavior during preload and post-reveal interactivity.
