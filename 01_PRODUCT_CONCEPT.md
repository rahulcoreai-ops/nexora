# 01 — Product Concept & Requirements

## Product definition
NEXORA is an Adaptive AI Workspace integrated with a Prompt Engineering Academy. It helps users express goals, clarify missing requirements, work with AI, improve prompts and build practical AI skills.

**Positioning:** An AI workspace that adapts to confirmed working preferences while teaching people to work more effectively with AI.

## Principles
- Understand intent before complex execution.
- Ask only useful clarifying questions.
- Keep conversation context, project memory, user preferences and learning profile separate.
- Memory must be consented, inspectable, editable and deletable.
- A one-time correction must not silently become a permanent preference.
- Free users must receive real value while expensive AI use remains bounded.
- Never claim an unimplemented capability is live.

## Audience
Primary: 18–24 (students, creators, early-career builders).
Secondary: 12–17 and 25–30. For minors, use age-appropriate UX, privacy safeguards and legally required guardian/payment controls; conduct legal review before launch.

## Core modules
### Adaptive AI Workspace
Chat/task interaction, requirement discovery, prompt construction, project context, revisions, feedback and server-side model routing.

### Memory Engine
Scopes: conversation, project, user preferences and learning profile. Store provenance and timestamps. Support review, correction, deletion, retention and project isolation. Avoid secrets and unnecessary sensitive data.

### Prompt Coach
Explain missing context, suggest improvements with reasons, create revised prompts and compare original/improved versions.

### Prompt Engineering Academy
- Beginner: prompt basics, context, output definition.
- Intermediate: task framing, constraints, examples, iteration.
- Advanced: context engineering, decomposition, chaining, evaluation.
- Pro: reusable prompt systems, tool use, workflow design.
- Master: AI system design, robust context architecture, capstones.

Lessons, quizzes and practical tasks; XP and badges tied to meaningful learning, not usage time.

### Prompt Playground
Compare prompt variants using controlled inputs, show outputs side-by-side, evaluate against task-specific criteria, explain trade-offs and save reusable prompts.

### Project Workspace
Organize conversations, tasks, files and project-scoped context.

## Subscription model
Launch:
- **Free Explorer:** limited AI usage, basic Prompt Coach, Beginner Academy, limited Playground and basic projects.
- **AI Plus:** higher configurable limits, advanced Prompt Coach, broader Academy, more Playground usage and advanced project/memory capabilities.

Prices, quotas and entitlements must not be hardcoded in frontend components. Later options: Learning Pass, specialist courses, credit packs, campus and team plans.

Credit packs require an auditable ledger: grant, purchase, reserve, consume, release, refund and expiry. Separate purchased and promotional credits.

## Anti-abuse
Layered controls: email verification, conditional phone OTP, disposable-email risk, rate limits, CAPTCHA escalation, bot signals, privacy-conscious device/session signals, IP reputation, account relationship checks and usage anomaly detection. Never ban solely on shared IP/device. Use proportionate challenges, temporary restrictions, human review and appeals.

## Success metrics
Activation: signup-to-first-successful-task, time-to-value.
Retention: D1/D7/D30, repeat project use.
Learning: lesson completion, skill improvement, practical task success.
Business: conversion, churn, AI cost per active user/task, gross margin.
Trust: false-positive restrictions, appeal overturns, abuse loss, deletion completion.

## MVP
Build marketing landing page, auth/profile, entitlement foundation, adaptive workspace, Prompt Coach, basic memory controls, Beginner Academy, basic Playground, quotas, audit events and admin usage/cost/abuse visibility.

Defer native apps, complex multi-agent orchestration, marketplace, campus billing, leaderboards, fine-tuning and microservices until validated.
