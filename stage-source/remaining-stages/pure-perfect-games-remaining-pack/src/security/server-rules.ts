/** Security rules to apply in trusted server routes (not client-side game code). */
export const SERVER_VALIDATION_RULES = [
  'Authenticate every player request and derive player id from session, never request body.',
  'Admin routes verify server-side role/allowlist on every request.',
  'Use database transactions for score/reward/claim operations and ledger writes.',
  'Daily reward claims: enforce unique player + server-local claim date.',
  'Mission/achievement claims: verify completed state and claimed_at is null, then mark claimed atomically.',
  'Scores: validate session duration, game identifier, score bounds, and replay/idempotency token.',
  'Never accept client-submitted balances, XP, level, referrals, reward amounts, or unlock flags as authority.',
  'Rate-limit claims, score submissions, referral actions, support sends, and admin mutations.',
  'Log admin mutations to an append-only audit trail.',
] as const;
