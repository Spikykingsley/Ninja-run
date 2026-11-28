# Pure Perfect Games — Stage 12: Advertising Settings

## Included
- Admin settings panel to enable/disable the Watch Ads feature.
- Adsgram toggle and block ID.
- Monetag toggle and placement/zone ID.
- Additional network toggle, provider name and placement.
- Reward amount and per-user daily cap settings.
- Watch Ads button that hides unless ads are globally enabled and at least one enabled provider has an ID.
- Supabase SQL schema and a public settings projection.

## Add to your app
1. Copy `src/features/ads` into your project's `src/features/ads`.
2. Ensure your Supabase client exists at `src/lib/supabase.ts` and exports `supabase`. Adjust the import path if needed.
3. Run `supabase/ad-settings.sql` in the Supabase SQL editor.
4. Add `<AdSettingsPanel />` to your admin advertising tab.
5. Add `<WatchAdsButton />` to the rewards screen.

## Important
This stage is configuration/UI groundwork, not a live provider SDK integration. The button intentionally does not issue rewards. Integrate the official provider SDK and a server-side verification flow before crediting coins. Monetag/Adsgram placement IDs are not proof that an ad was viewed or clicked. Replace the SQL admin claim predicate with the actual secure admin-role mechanism used by your app.
