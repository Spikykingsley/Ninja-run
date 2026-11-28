# Stage 24 — Wallet & withdrawal scaffold

Includes withdrawal-request and wallet transaction schemas, client API contracts, and a wallet panel with withdrawal submission, history, and request status display.

Required protected APIs:
- `GET /api/wallet/transactions`
- `GET /api/wallet/withdrawals`
- `POST /api/wallet/withdrawals`

Secure backend requirements: validate balance, limits, eligibility and payout details; reserve/debit balance atomically; ledger every operation; prevent duplicate submissions; admin authorize approval/rejection; release funds when rejected; mark paid only after payment confirmation. This stage is not a working payout service.
