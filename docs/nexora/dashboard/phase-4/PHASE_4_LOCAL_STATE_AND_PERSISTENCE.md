# PHASE 4 — LOCAL STATE AND PERSISTENCE

## 1. Frontend-Only Persistence Model
- Mutable demo state is stored in `localStorage` under `nexora.demo.state.v1` (`DEMO_LOCAL_STORAGE_KEY`) via `DemoUserProvider`.
- Changes are strictly client-side and do not write to a backend database.

## 2. Supported Frontend Interactions
- Create conversation (`createDemoConversation`)
- Send message (`sendDemoMessage`, increments local demo credit counter by `10`)
- Rename, pin/unpin, archive, and delete active user's conversations
- Mark notifications as read (`markNotificationRead`)
- Advance Academy lesson progress (`advanceCourseLesson`)
- Update local preferences (`updateDemoPreferences`) and profile bio/location (`updateDemoProfile`)
- Restore original JSON dataset (`resetDemoData`)

## 3. Corrupted Storage Recovery
`sanitizeLocalDemoStorage()` validates JSON structure, `version === "1.0.0"`, valid `activeUserId`, and per-user `userId` ownership on every restored conversation/notification, falling back cleanly to the JSON baseline on invalid/outdated data.
