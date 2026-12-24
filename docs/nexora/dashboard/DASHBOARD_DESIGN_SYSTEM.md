# NEXORA Customer Dashboard — Design System Report

## 1. Palette & Surface Tokens

Preserves NEXORA's Obsidian / Ivory / Muted Chartreuse design system across Dark and Light themes:
- **Dark:** `#0B0D0C` background, `#141816` primary surface, `#252B27` elevated surface, `#F3F5F2` primary text, `#A5ADA7` secondary text, `#2B332E` borders, `#C7F36B` accent.
- **Light:** `#F6F7F3` background, `#FFFFFF` surface, `#171B16` primary text, `#687168` secondary text, `#526B2D` accent.

## 2. Visual Fidelity to Reference

- **Left Sidebar:** `300px–320px` expanded (`72px` collapsed), brand header, chartreuse `+ New Chat`, search bar, grouped history, and circular `AI Usage` footer.
- **Welcome & River Backdrop:** `Welcome to NEXORA` pill, `How can I help you today?` (`help you` in `#C7F36B`), existing `RiverOfIntelligenceCanvas` wave behind the welcome hero, 4 product cards, 5 suggestion chips, and bottom glass composer.
- **FloatingChatbot Isolation:** `src/components/chatbot/floating-chatbot.tsx` returns `null` on `/dashboard*` routes so the bottom-right composer Send button (`↑`) is never occluded.
