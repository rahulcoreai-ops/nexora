# NEXORA Customer Dashboard — Chat Composer Implementation

**Component:** `src/components/dashboard/dashboard-composer.tsx`

## 1. Features & Controls

- **Multiline Auto-Resizing Input:** `Message NEXORA...` `<textarea>` auto-sizes up to `168px`; `Enter` submits, `Shift+Enter` inserts newline.
- **Validation & States:** Empty submissions show an accessible `role="alert"` message (`Enter a message before sending.`); send button (`↑`) is disabled when empty; Stop button replaces Send during active submission.
- **Attachments & Options:** File upload picker (`<input type="file" multiple>`) displays removable attachment chips; web search button toggles an honest preview-mode notice; model selector switches between `NEXORA Adaptive` and `GPT-5 (Preview)` (`API Key Required`).
