# Stage 19 — Admin Console UI scaffold

Player overview metrics, searchable player list, and UI for requesting balance/score adjustments.

## Expected protected server endpoints
- `GET /api/admin/overview`
- `GET /api/admin/players`
- `POST /api/admin/player-adjustment`

These APIs are not implemented in this package. They must verify server-side admin authorization and write adjustment ledger/audit rows transactionally. Do not expose service-role credentials to the browser. UI prompts are prototype controls, not a finished admin experience.
