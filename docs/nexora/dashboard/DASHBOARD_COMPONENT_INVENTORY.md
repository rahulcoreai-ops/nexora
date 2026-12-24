# NEXORA Customer Dashboard — Component Inventory

| Component / Module | Path | Purpose |
|---|---|---|
| `DashboardWorkspaceApp` | `src/components/dashboard/dashboard-workspace-app.tsx` | Client state coordinator for chat, sidebar, usage, and API sync |
| `DashboardSidebar` | `src/components/dashboard/dashboard-sidebar.tsx` | Collapsible desktop sidebar, mobile drawer, search, history CRUD, AI Usage |
| `DashboardHeader` | `src/components/dashboard/dashboard-header.tsx` | Workspace selector, model selector, notifications, ThemeToggle, avatar trigger |
| `ProfileDropdown` | `src/components/dashboard/profile-dropdown.tsx` | Customer-only account menu (Workspace, Learning, Account, Support, Sign Out) |
| `DashboardWelcome` | `src/components/dashboard/dashboard-welcome.tsx` | River wave backdrop, welcome headline, 4 product cards, 5+ suggestion chips |
| `DashboardComposer` | `src/components/dashboard/dashboard-composer.tsx` | Auto-resizing glass composer, attachments, model switcher, Send/Stop |
| `DashboardConversationView` | `src/components/dashboard/dashboard-conversation-view.tsx` | Message bubbles, honest preview-mode notice, Copy, Regenerate, Helpful |
| Dashboard Store & Types | `src/lib/dashboard/store.ts`, `src/lib/dashboard/types.ts` | Per-user server conversation & usage store |
