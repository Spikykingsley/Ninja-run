# Stage 23 — Announcements / Broadcast scaffold

Includes announcements table, authenticated read policy for published messages, API helper to list announcements, and admin publish form with optional media upload.

Expected protected endpoints:
- `GET /api/announcements`
- `POST /api/admin/announcements` (admin only, multipart)

Implement media storage with private/public policy as appropriate, validate uploads and rate-limit admin publishing. The scaffold does not include an announcement feed UI or server API.
