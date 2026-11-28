# Release QA — Pure Perfect Games

## Passed in this packaging pass
- [x] Incoming ZIP archive integrity check.
- [x] Duplicate audit against previous master.
- [x] Added Stages 18–19 source files and retained Stage 17/20 materials.
- [x] Removed hard-coded admin passcode from active entrypoint; admin gate checks Supabase `is_admin`.
- [x] Added security-hardening migration removing direct client profile update and score insert policies.
- [x] Active Vite entrypoint confirmed: `index.html` loads `src/main.jsx`.

## Must still be completed before production
- [ ] Install dependencies and run `npm run build` and TypeScript checks.
- [ ] Apply migrations 202611270001–202611270005 to a staging Supabase project and verify ordering/compatibility.
- [ ] Implement and secure every API route listed in stage READMEs and `docs/INTEGRATION.md`.
- [ ] Replace remaining demo balance, leaderboard, player and admin placeholder data with server-backed data.
- [ ] Test RLS with at least two player accounts and one admin account.
- [ ] Verify transactional ledger updates, reward claims, tournament payouts and withdrawal processing.
- [ ] Integrate real ad provider SDKs and provider-side reward verification; do not treat closing an ad as a click.
- [ ] Implement server-validated game sessions and anti-cheat checks before crediting rewards.
- [ ] Configure Telegram Mini App origin, bot/webhook, auth validation and production environment variables.
- [ ] Run mobile browser testing, error-state testing and production deployment smoke tests.

A valid ZIP and a source-level correction pass do not establish that the application is production-ready.
