# Phase 3 — Web Research Integration

- **`web-search` Server Handler**: Calls Tavily Search API (`https://api.tavily.com/search`) only when `TAVILY_API_KEY` is configured; otherwise throws `PROVIDER_NOT_CONFIGURED` (`503`).
- **SSRF & Citation Validation**: Every returned URL is checked by `validateExternalUrl()` (`ai-security.ts`), blocking private/loopback IPs and non-HTTP(S) schemes before surfacing to `SourceCitations`.
- **Status**: **BLOCKED BY CONFIGURATION** for live external search until `TAVILY_API_KEY` is set in `.env.local` (mocked-provider unit tests pass).
