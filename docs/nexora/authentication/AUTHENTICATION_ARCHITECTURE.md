# NEXORA — Authentication Architecture

## 1. Routes
- `/auth/sign-in` (`src/app/auth/sign-in/page.tsx`)
- `/auth/sign-up` (`src/app/auth/sign-up/page.tsx`)
- `/auth/verify-email` (`src/app/auth/verify-email/page.tsx`)
- `/auth/forgot-password` (`src/app/auth/forgot-password/page.tsx`)
- `/auth/verify-otp` (`src/app/auth/verify-otp/page.tsx`)
- `/dashboard` (`src/app/dashboard/page.tsx`) — Server-protected RBAC workspace redirecting unauthenticated requests to `/auth/sign-in`.

## 2. API Endpoints (`src/app/api/auth/`)
- `POST /api/auth/sign-in`
- `POST /api/auth/sign-up`
- `POST /api/auth/verify-email`
- `POST /api/auth/otp/send` & `POST /api/auth/otp/verify`
- `POST /api/auth/forgot-password` & `POST /api/auth/reset-password`
- `GET /api/auth/oauth/[provider]` (`google`, `github`, `microsoft`)
- `GET /api/auth/session` & `POST /api/auth/sign-out`

## 3. Infrastructure Gap Disclosure
- No external database (`prisma/`), SMTP/transactional email provider (`SMTP_HOST` / `RESEND_API_KEY`), or OAuth client credentials (`GOOGLE_CLIENT_ID`, `GITHUB_CLIENT_ID`, `MICROSOFT_CLIENT_ID`) are currently configured in the workspace.
- In-memory contract storage (`src/lib/auth/store.ts`) enforces real cryptographic hashing, expiry, and state transitions, while OAuth and OTP/Email routes honestly surface `503` / configuration notices when provider credentials are absent rather than faking production logins.
