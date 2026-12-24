# Phase 10 — Full-Page Preloader Architecture

## 1. Overview
`NexoraPreloader` (`src/components/river/nexora-preloader.tsx`) replaces the Globe bootstrap overlay as the initial loading experience while preparing the real NEXORA landing page and unified WebGL River of Intelligence behind it.

## 2. Design & Layering
- **Stacking & Backdrop:** `fixed inset-0 z-[90] flex items-center justify-center bg-nx-bg/98 backdrop-blur-xl` — sits above all page sections, navigation, and `FloatingChatbot` (`NexoraProviders`) until reveal.
- **Brand Tokens:** Uses NEXORA's Obsidian/Ivory/Chartreuse CSS variables (`bg-nx-bg`, `bg-nx-surface/90`, `border-nx-border-subtle`, `text-nx-text-primary`, `text-nx-text-secondary`, `nx-accent`), adapting natively to Dark and Light themes without purple or neon gradients.
- **SSR & JS-Disabled Safety:** Includes `<noscript><style>{`[data-nexora-preloader]{display:none!important;}`}</style></noscript>` so JS-disabled visitors immediately see all SSR landing content and `ssr-river-bootstrap`.
- **Single-Engine Preservation:** Renders zero additional `<canvas>` elements; the single `RiverCanvas3D` WebGL renderer initializes behind the overlay at full viewport dimensions (`fixed inset-0 z-0`).
