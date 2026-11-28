# Pure Perfect Games — Stage 15 Final Integration & QA checklist

## Build / integration
- [ ] Merge stage source files into the actual application; check import paths and dependency versions.
- [ ] Install dependencies cleanly and run the production build.
- [ ] Run lint/typecheck and fix all errors.
- [ ] Confirm all routes work on mobile widths and keyboard/accessibility basics.

## Supabase
- [ ] Apply SQL migrations in order.
- [ ] Configure RLS policies and verify anon cannot write balances, scores, rewards, admin data.
- [ ] Confirm reward/score operations use server-side validation and atomic database functions.
- [ ] Verify ledger entries and admin audit trail are created for adjustments.
- [ ] Configure storage buckets and access policies.

## Admin
- [ ] Admin role is verified server-side; hidden tap entrance is only UI convenience.
- [ ] Test user list, referrals, scores, balance adjustment, announcements, support inbox.
- [ ] Verify admin changes are reflected after refresh and user sync.
- [ ] Check tournament settings, start/end, winners, prizes, and result display.

## Telegram
- [ ] Add official Telegram WebApp script to index head.
- [ ] Configure bot and Mini App URL in Telegram.
- [ ] Implement server endpoint to validate raw initData HMAC and freshness.
- [ ] Verify no auth or reward logic trusts initDataUnsafe.

## Ads
- [ ] Integrate each ad provider's official SDK.
- [ ] Test provider callbacks and reward verification.
- [ ] Disabled provider hides the ad button.
- [ ] Daily caps and reward settings enforced on server.
- [ ] Never credit rewards from a client-only callback.

## Gameplay
- [ ] Finish full gameplay loops and controls for each title.
- [ ] Add collision/game-over/reset and pause states.
- [ ] Test scoring and session durations.
- [ ] Validate submitted score against server-side rules and abuse detection.
- [ ] Confirm XP, coins, level and achievements persist.

## Release
- [ ] Configure environment secrets in deployment platform (not source code).
- [ ] Deploy staging first and test with test accounts.
- [ ] Check logs, error monitoring, mobile performance, and network failures.
- [ ] Do not advertise payouts/rewards until reward logic and payout operations have been tested.
