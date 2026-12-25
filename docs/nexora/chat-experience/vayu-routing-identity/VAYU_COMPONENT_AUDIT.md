# VAYU UI COMPONENT AUDIT

## 1. Registry Discovery (`npx -y vayu-ui-cli@latest list`)
- Inspected all 59 components and 34 hooks in Vayu UI (`https://www.vayu.design/`).
- Configured project-level MCP in `.mcp.json` (`vayu-ui`: `npx -y vayu-ui-mcp`).
- Ran dry-run (`npx -y vayu-ui-cli@latest add tooltip badge skeleton alert --dry-run -y`) before installation.

## 2. Selected vs. Preserved Components
| Component | Registry Slug | Decision | Rationale |
|---|---|---|---|
| `Tooltip` | `tooltip` | **Installed** | Accessible portal tooltip for `Copy Chat ID` in `ConversationThread`. |
| `Badge` | `badge` | **Installed** | Compact semantic badge for `Chat ID nx_chat_...` identity chip. |
| `Alert` | `alert` | **Installed** | Compound alert banner for invalid/unauthorized `/dashboard/chat/{id}` states. |
| `Skeleton` | `skeleton` | **Installed** | Available for async loading placeholders without custom CSS duplication. |
| `Sidebar`, `Drawer`, `Modal`, `Tabs`, `Select`, `Popover` | — | **Preserved Existing** | Existing NEXORA components (`DashboardSidebar`, `AuthModal`, `DashboardHeader`, `DashboardComposer`) already provide tailored Liquid Glass + Motion behavior. |
