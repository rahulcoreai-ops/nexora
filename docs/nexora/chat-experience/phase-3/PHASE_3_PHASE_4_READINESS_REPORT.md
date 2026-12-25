# Phase 3 — Phase 4 Readiness Report

Ready for Phase 4 once live provider credentials are supplied:
1. **Configure `.env.local`**: Add `OPENAI_API_KEY` (and/or `GEMINI_API_KEY`) + `TAVILY_API_KEY` to enable live LLM streaming, image generation, and web research.
2. **Database Persistence**: Migrate `localStorage` conversation overlays and in-memory `approvalStore` / `rateBuckets` to PostgreSQL + Drizzle/Prisma + Redis.
3. **Object Storage**: Persist generated images and user-uploaded attachments to S3/R2/GCS.
