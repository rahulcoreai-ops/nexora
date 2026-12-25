# 03. License and Dependency Audit

## Zero New npm Dependencies Added
All selected patterns from **Beautiful UI** (MIT) and **AI Native UI Kit** (open copy-paste registry) are integrated at the source level in TypeScript + Tailwind CSS 4 using NEXORA's existing dependencies:
- `react@19.3.1` / `react-dom@19.3.1`
- `next@16.5.1`
- `tailwindcss@4.3.5`
- `motion@15.0.2`
- `streamdown@2.8.4` (`@streamdown/code`, `@streamdown/math`, `@streamdown/mermaid`)
- `lucide-react@1.96.0` & `@animateicons/react@0.13.1`
- Existing Vayu UI primitives (`Badge`, `Tooltip`, `Alert`, `Skeleton`) in `src/ui/components/`

## Compatibility & Hygiene
- **React 19 / Next.js 16**: 100% compatible; zero third-party legacy context wrappers or incompatible peer dependencies introduced.
- **Tailwind CSS 4**: Uses existing `--nx-*` CSS custom properties (`globals.css`) for Dark (`#0B0D0C`, `#141816`, `#252B27`, `#C7F36B`) and Light (`#F6F7F3`, `#526B2D`) parity.
- **No Duplicate Primitives**: Did not install duplicate `Button`, `Tooltip`, `Badge`, `Dialog`, or a second chat runtime (`assistant-ui` / `CopilotKit`).
- **Bundle Impact**: Source-level modular components tree-shaken per route; zero additional external runtime packages.
