# Stage 25 — Ad rewards configuration scaffold

Includes SQL settings row, typed config/claim contracts, player Watch Ads visibility component and admin provider settings form.

## Protected API routes required
- `GET /api/ads/config`
- `POST /api/ads/claim`
- `GET /api/admin/ads/config`
- `PUT /api/admin/ads/config`

Provider integration still needed. Configure official provider SDKs and verify callbacks/server evidence. Enforce daily limits and reward amounts server-side. `must_click` should only be enforced if provider supports reliable inside-ad click verification; X/close events must not count as ad clicks. This scaffold currently does not open an ad or grant a reward.
