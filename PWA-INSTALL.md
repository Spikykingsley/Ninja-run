# Installable app shell

Pure Perfect Games now includes a Progressive Web App manifest, app icon, standalone display settings, and a service worker for the static app shell. On supported Android browsers, users can install it from the browser's **Install app** / **Add to Home screen** action.

The service worker deliberately does not cache `/api/` requests or user data. Live gameplay rewards, accounts, admin operations, ads, and payouts still require the protected backend integrations listed in `INTEGRATION-STATUS.md` and `docs/INTEGRATION.md`.
