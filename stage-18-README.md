# Stage 18 — Backend integration scaffold

## Included
- SQL migration for profiles, stats, game sessions, ledger, referrals, admin audit, roles
- RLS with client read-self policies and no client-side write policies for authoritative data
- Typed data contracts
- Client endpoint helpers for score submissions and admin adjustments

## Required before production
This is a schema and API-contract scaffold, not a deployed backend. Create server routes for `/api/games/submit-score` and `/api/admin/player-adjustment`. Server-side code must authenticate users, authorize admin roles, validate score/session limits, calculate awards, and commit records atomically. Configure service-role secrets only on server. Apply migration to your Supabase project and verify RLS with test accounts.
