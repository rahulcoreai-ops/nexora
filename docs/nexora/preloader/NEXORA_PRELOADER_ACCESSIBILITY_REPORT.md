# NEXORA Preloader Accessibility Report

## Background Focus & `inert` Isolation
In Phase 10, `FloatingChatbot` (`ChatbotLauncher` `z-50`, `ChatbotPanel` `z-50`) was mounted in `NexoraProviders` (`src/components/providers/nexora-providers.tsx:21`) outside `RiverProvider`/`RiverRenderer` (`src/app/page.tsx:17-19`). Although `NexoraPreloader` (`z-[90]`) visually covered `z-50` and `z-40` (`NavigationMenu`) layers, underlying controls remained keyboard-focusable behind the overlay.

Phase 11 resolved this via:
- `PreloaderOverlayContext` and `preloaderActive` state in `src/components/river/river-provider.tsx`.
- `src/components/providers/nexora-providers.tsx` marking `[data-nexora-app-shell]` and `[data-nexora-chatbot-shell]` (`FloatingChatbot`) as `inert` while `preloaderActive` is `true`, and restoring interactivity on reveal.
- Verified in headed Chromium (`9/9` scenarios) and `e2e/landing.spec.ts` (`27/27` tests): `chatbotInertDuringPreload: true` -> `false` after reveal.

## Reduced Motion & No-JS Fallback
- `src/components/river/nexora-preloader.tsx` includes `prefers-reduced-motion` support.
- `src/components/river/nexora-preloader.tsx` includes a `<noscript>` hide so users without JavaScript are not blocked behind the overlay.
