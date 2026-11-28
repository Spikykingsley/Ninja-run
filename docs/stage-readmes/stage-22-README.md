# Stage 22 — Support messaging scaffold

Provides support thread/message SQL, player-side read policy, client message send/read helpers, and composer for text plus image/video attachment selection.

Required server endpoints:
- `GET /api/support/messages?thread_id=...`
- `POST /api/support/messages` (multipart form)
- Admin support inbox and reply endpoints, protected by admin role checks

Storage must use a private bucket with controlled access and file-size/type checks. This is scaffold code; no realtime chat, admin inbox, or deployed endpoints included.
