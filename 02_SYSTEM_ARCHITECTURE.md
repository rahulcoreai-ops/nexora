# 02 — System Architecture

## Decision
Start with a modular monolith: one deployable application with clear domain boundaries. Split services only when measured scale, ownership or reliability requires it.

## High-level map

```mermaid
flowchart TB
  Visitor --> Web[Next.js Web App]
  User --> Web
  Admin --> AdminUI[Admin Console]
  Web --> API[Application API]
  AdminUI --> API
  API --> Auth[Identity & Sessions]
  API --> Ent[Entitlements & Quotas]
  API --> Workspace[Workspace Domain]
  API --> Academy[Academy Domain]
  API --> Billing[Billing Domain]
  API --> Trust[Trust & Abuse]
  Workspace --> Orchestrator[AI Orchestrator]
  Orchestrator --> Memory[Memory & Retrieval]
  Orchestrator --> Providers[AI Provider Adapters]
  Auth --> DB[(PostgreSQL)]
  Ent --> DB
  Workspace --> DB
  Academy --> DB
  Billing --> DB
  Trust --> DB
  Memory --> DB
  API --> Cache[(Redis, if justified)]
  API --> Storage[Object Storage]
  API --> Obs[Logs / Metrics / Traces]
  Billing --> Payment[Payment Provider]
```

## Domains
- **Identity:** signup, login, verification, sessions, recovery, permissions.
- **User & Project:** profiles, preferences, projects, membership, export/deletion.
- **AI Orchestrator:** task normalization, provider/model selection, policy, context assembly, token/cost budgets, timeout, retries, normalized results and usage records.
- **Requirement Discovery / Prompt Coach:** detect ambiguity, ask concise questions, build structured task specs, propose improved prompts and preserve original intent.
- **Memory & Retrieval:** scoped memory, provenance, freshness, relevance, user controls and strict isolation.
- **Subscription & Entitlements:** plans, versioned policy, subscription lifecycle, feature access, quotas, grace periods and server-side checks.
- **Credit Ledger:** append-only transactions, idempotency, refunds, expiry and reconciliation.
- **Academy:** courses, lessons, quizzes, progress, assignments and meaningful achievements.
- **Trust & Abuse:** rate limits, risk signals, challenges, restrictions, review and appeals.
- **Admin & Audit:** plan/course configuration, analytics, privileged action logs.

## Suggested structure (adapt to current repo)
```text
src/
  app/ (marketing, auth, workspace, admin, api)
  components/ (ui, marketing, workspace, academy)
  features/ (auth, users, projects, ai-workspace, prompt-coach,
             memory, subscriptions, credits, academy, trust, admin)
  lib/ (db, auth, ai, payments, rate-limit, observability, validation)
  styles/ (tokens, themes)
  types/
  tests/
```

## Core request flow
```mermaid
sequenceDiagram
  participant U as User
  participant A as API
  participant E as Entitlements
  participant R as Risk Engine
  participant M as Memory
  participant O as AI Orchestrator
  participant P as Provider
  U->>A: Submit task
  A->>E: Check plan, feature, quota
  E-->>A: Allow / deny
  A->>R: Risk and velocity check
  R-->>A: Allow / challenge / restrict
  A->>M: Retrieve authorized scoped context
  M-->>O: Relevant context
  A->>O: Task + policy + context
  O->>P: Provider request
  P-->>O: Model response
  O->>A: Result + usage metadata
  A-->>U: Result + remaining quota
```

## Data entities to evaluate
users, user_profiles, user_preferences, projects, project_members, conversations, messages, memory_records, memory_feedback_events, prompt_versions, ai_runs, ai_usage_events, plans, plan_versions, subscriptions, entitlement_policies, usage_counters, credit_accounts, credit_transactions, payment_orders, payment_events, courses, lessons, enrollments, lesson_progress, quiz_attempts, achievements, trust_signals, risk_assessments, account_relationships, moderation_actions, appeals, admin_audit_logs.

Design exact schema after auditing current DB and business rules. Use user scoping, foreign keys, unique constraints, indexes and retention/deletion policies.

## Security
Server-side authz on every protected operation. Validate inputs. Keep AI/payment secrets server-side. Use secure sessions, least privilege, encryption, short-lived file access, rate limits, verified/idempotent payment webhooks and audit logs. Never trust client-supplied plan, price, role, quota or credit balances. Avoid logging OTPs, secrets, tokens or unnecessary raw prompts.

For minors, perform legal/privacy review before launch.

## Reliability and cost
Bound tokens, output, timeouts and retries. Use idempotency for payments and credit consumption. Track provider/model/user/feature cost. Alert on spikes. Cache only safely scoped data. Keep quota accounting authoritative on the server.
