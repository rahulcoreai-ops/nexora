# NEXORA Customer Dashboard — Sidebar & Conversation Report

## 1. Sidebar Capabilities (`src/components/dashboard/dashboard-sidebar.tsx`)

- **Collapse / Expand:** Smooth width transition (`300px–320px` ↔ `72px`) persisted in `localStorage` (`nexora-dashboard-sidebar-collapsed`).
- **Mobile Drawer:** Slide-over drawer with backdrop and `Close sidebar` control on `< lg` viewports.
- **Search:** Debounced (`140ms`) title filtering with clear (`×`) button.
- **Grouped History:** `Today`, `Yesterday`, `Previous 7 Days`, `Older`, with three-dot menu for `Open`, `Rename`, `Pin`/`Unpin`, `Archive`, and `Delete`.
- **AI Usage Card:** Circular SVG ring + linear progress bar bound to `/api/dashboard/usage` (`0 / 10,000 credits` initial honest state, incrementing only on actual submitted prompts) + `Upgrade Plan` link to `/dashboard/billing`.

## 2. Conversation Experience (`src/components/dashboard/dashboard-conversation-view.tsx`)

- Smooth transition from Welcome state to active conversation thread upon prompt submission or history selection.
- Honest preview-mode assistant notice (`Live AI model inference is not yet connected in this preview environment.`) with working `Copy`, `Regenerate`, and `Helpful` controls.
