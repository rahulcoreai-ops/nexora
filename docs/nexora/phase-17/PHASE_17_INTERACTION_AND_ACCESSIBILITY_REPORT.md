# NEXORA — Interaction and Accessibility Report (Dual Mega Menu)

## 1. Interaction Behavior
- **Open & Switch:** Hovering or clicking `Product` or `Academy` opens the corresponding mega menu (`210ms` `motion/react` `opacity + y + scale` transition). Moving from `Product` to `Academy` (or vice versa) transitions directly without two menus ever opening simultaneously.
- **Close Grace:** A `140ms` close timer prevents accidental closure when moving the pointer from the navbar trigger into the mega-menu panel.
- **Dismissal:** Closes on `Escape`, outside `mousedown`, selecting any destination link, or toggling the active menu trigger.

## 2. Accessibility
- Dedicated `<button>` menu triggers carry `aria-expanded`, `aria-controls={megaMenuId}`, `aria-label`, and `ArrowDown` support.
- `Escape` closes the open menu and restores focus to the active trigger button (`productMenuBtnRef` or `academyMenuBtnRef`).
- `MegaMenuContainer` respects `useReducedMotion()` (`duration: 0`).
- Mobile drawer uses accessible `<button aria-expanded aria-controls>` accordions for `Product` and `Academy`.
