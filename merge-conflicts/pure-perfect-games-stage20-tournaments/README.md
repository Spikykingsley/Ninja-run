# Stage 20 — Tournament system scaffold

Includes SQL tables for tournaments, entries and results; typed structures; admin create and finalize API helpers; and a React tournament admin form with game/time/prize inputs.

## Server work required
Implement and secure:
- `POST /api/admin/tournaments` (admin only, validates game, schedule, prize pool)
- `POST /api/admin/tournaments/finalize` (admin only, validates completed scores, calculates ranks, records winners, atomically awards prizes)
- player entry and score submission endpoints, with active-window enforcement and anti-cheat validation
- leaderboard/results endpoint for player UI

This stage is schema/UI groundwork. It does not include live backend endpoints or verified prize payouts.
