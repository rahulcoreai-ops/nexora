# SMART COMPOSER REPORT

## 1. Upgraded Capabilities (`src/components/dashboard/dashboard-composer.tsx`)
1. Multiline auto-resizing `<textarea>` (`min-h-[42px]`, `max-h-[168px]`).
2. `Enter` to send; `Shift + Enter` for newline; empty-input validation alert.
3. File attachment picker (`+` / paperclip) + `AttachmentPreview` for images (with thumbnail), PDFs, documents, and code files + remove button.
4. `Tools` menu (`Web Search`, `Deep Research`, `Image Generation`, `Code`, `File Analysis`, `Create Document`) with active tool pill (`Tool: <Label>`) and clear button.
5. Model selector (`NEXORA Adaptive`, `GPT-5 (Preview)`).
6. Voice-input UI preview toggle (`aria-pressed`).
7. `Stop generation` button (`composer-stop-btn`) during mock streaming.
