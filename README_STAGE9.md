# Stage 9 — Server-side tournament/referral actions

This stage adds Supabase RPCs:
- `submit_tournament_score(tournament_id, score)`: requires authentication and an active tournament window; stores a player's best score per tournament.
- `accept_referral_code(code)`: validates a referral code, rejects self-referrals, and sets the referral only once.

## Apply
1. Apply migrations 001, 002, 003 in numeric order.
2. Apply `202611270004_tournament_referral_functions.sql` last in Supabase SQL Editor.
3. Client must call the RPCs; don't submit tournament entries directly from the browser.

## Important security limitation
This migration is groundwork, not complete production anti-cheat. Tournament scores are still client-submitted and require game-specific server validation, rate limiting, and audit review before real prizes are paid. Review column-level profile update permissions before deployment; the existing project policies are not yet hardened enough for monetary rewards. Do not deploy the demo admin passcode.
