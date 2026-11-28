# Stage 21 — Referral system groundwork

Includes referral settings schema, typed API contracts, player referral summary panel/link copy, and admin settings controls for enabled state, reward amount, and qualifying game count.

Required protected server endpoints:
- `GET /api/referrals/summary`
- `GET /api/admin/referrals/settings`
- `PUT /api/admin/referrals/settings`

Server must validate Telegram/Supabase user identity, prevent self-referrals and duplicate referral rewards, apply qualification rules, and award rewards with a transaction ledger entry. Replace placeholder bot username in `ReferralPanel.tsx`. This is a scaffold and not live reward processing.
