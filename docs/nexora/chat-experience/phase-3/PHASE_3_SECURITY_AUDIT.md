# Phase 3 — Security Audit

- **Authentication**: All `/api/ai/*` routes enforce `getServerSession()` (`401 Unauthorized` if unauthenticated).
- **Secret Protection**: API keys (`OPENAI_API_KEY`, `GEMINI_API_KEY`, `TAVILY_API_KEY`) are read only on the server; `sanitizeErrorMessage()` redacts `sk-...`, `AIza...`, `tvly-...`, and `Bearer ...` tokens.
- **SSRF Protection**: `validateExternalUrl()` blocks `localhost`, `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, IPv6 loopback/ULA, `.local`/`.internal`, and non-`http:`/`https:` schemes.
- **Abuse Limits**: `checkAIRateLimit()` (`30/min` chat, `10/min` image), `MAX_PROMPT_CHARS = 16,000`, `MAX_HISTORY_MESSAGES = 24`, and 45s `AbortController` request timeout.
- **XSS**: `Streamdown` strips/blocks `<script>` tags in Markdown.
