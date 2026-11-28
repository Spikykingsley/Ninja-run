# Stage 26 — Leaderboards

Includes SQL ranking views for balance, total scores and qualified referrals; types; fetch helper; and a tabbed leaderboard UI.

Required API endpoint:
- `GET /api/leaderboards?kind=balance|score|referrals`

Server should limit result sizes, use privacy-safe display names, and ensure ranking fields are authoritative. Confirm Supabase view security behavior (including security-invoker settings for your version) and grant access only to intended roles before production. The package is scaffolding and has no API server.
