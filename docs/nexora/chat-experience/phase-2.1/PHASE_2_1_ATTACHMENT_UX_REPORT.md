# Phase 2.1 — Attachment UX Report

## `AttachmentPreview` & `DashboardComposer`
- **Drag-and-Drop**: `DashboardComposer` accepts dropped files with an active dashed-accent drop indicator.
- **Validation & States**: Enforces a 10 MB limit and supported file extensions/MIME types, displaying `pending` (`Preparing preview…`), `ready` (`{size} · Local preview`), or `failed` (`Unsupported file type` / `Exceeds 10 MB limit`) states without claiming server upload. Failed attachments are excluded from submission.
- **Image Lightbox & Removal**: Clicking an image attachment opens a modal Lightbox dismissible via `Escape`, close button, or backdrop click; all attachments have keyboard-accessible `Remove {name}` buttons.
