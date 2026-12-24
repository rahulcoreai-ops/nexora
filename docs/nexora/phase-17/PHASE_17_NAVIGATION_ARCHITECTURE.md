# NEXORA — Navigation Architecture (Dual Mega Menu)

## 1. Overview
Extended the existing sticky `NavigationMenu` (`src/components/layout/navigation-menu.tsx`) without creating a parallel navigation bar or replacing existing routes.

## 2. Component Architecture
- **`src/components/layout/navigation-menu.tsx`**:
  - Owns `activeMegaMenu: "product" | "academy" | null`, `pointerLeftPx`, `expandedMobileGroup`, hover open/close grace timer (`140ms`), `Escape` key handler, and outside-click (`mousedown`) handler.
  - Preserves `<Link href={item.href}>` for `Product` (`#how-it-works`) and `Academy` (`#academy`) so existing anchor links and `aria-current="location"` continue working, paired with dedicated `<button aria-expanded aria-controls aria-label="Product menu | Academy menu">` triggers inside each pill.
  - Inside the mobile drawer (`lg:hidden`), `Product` and `Academy` render accessible expandable accordions (`aria-expanded`, `aria-controls`).
- **`src/components/layout/mega-menu-container.tsx`**:
  - Shared `motion/react` `AnimatePresence` container (`max-w-[1160px]`, centered beneath header at `top-[76px]`, `.nx-mega-menu-glass` Obsidian/Ivory Liquid Glass surface, `210ms` `opacity + y + scale` entrance, top caret aligned to active trigger).
- **`src/components/layout/product-mega-menu.tsx`**:
  - Three-column Product ecosystem showcase + bottom navigation strip.
- **`src/components/layout/academy-mega-menu.tsx`**:
  - Three-column Academy introduction + `ACADEMY_TIERS` learning path + resources + bottom navigation strip.
