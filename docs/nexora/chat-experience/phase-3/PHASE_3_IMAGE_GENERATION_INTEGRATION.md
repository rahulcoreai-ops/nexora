# Phase 3 — Image Generation Integration

- **`POST /api/ai/image`**: Validates prompt (1–1000 chars), enforces `10/min` rate limit, and delegates to `openAICompatibleAdapter.generateImages` using `OPENAI_API_KEY` and `OPENAI_IMAGE_MODEL` (default `gpt-image-1`).
- **Status**: **BLOCKED BY CONFIGURATION** for live external image generation until `OPENAI_API_KEY` is set in `.env.local`; `ImageGenerationPanel` continues to clearly label local previews as `Demo Preview (No Live API)`.
- **Future Storage**: Generated images are returned transiently; permanent asset persistence requires object storage (Phase 4).
