# NEXORA — Social OAuth Integration

## 1. UI Layout
Implemented `AuthSocialRow` (`src/components/auth/auth-social-row.tsx`) rendering **Google**, **GitHub**, and **Microsoft** in a single equal-width horizontal row (`grid grid-cols-3 gap-2 sm:gap-2.5`, height `40px`) with authentic provider SVG icons and compact labels.

## 2. Server-Side PKCE & State Initiation (`GET /api/auth/oauth/[provider]`)
- Generates cryptographically random `state` and PKCE `code_verifier` / `S256` `code_challenge` (`generatePkcePair()`).
- Checks `getOAuthProviderStatus(provider)` against `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`/`GITHUB_CLIENT_SECRET`, and `MICROSOFT_CLIENT_ID`/`MICROSOFT_CLIENT_SECRET`.
- When credentials are present, sets an `HttpOnly`, `SameSite=Lax` state cookie and redirects to the official Google / GitHub / Microsoft OAuth 2.0 authorization URL.
- When credentials are absent, returns `503 OAUTH_NOT_CONFIGURED` with `missingEnvVars` and surfaces an honest inline message in `AuthPanel` without simulating a login.
