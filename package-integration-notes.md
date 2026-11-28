# Integration notes

This package intentionally avoids assuming a particular framework or dependency version. The Telegram provider uses React; ensure React is already installed in the target app.

- If your target app uses different module aliases, update imports.
- `localStorage` progress is local-device-only and is not authoritative.
- Reward helpers are preview math, not a safe payment/crediting mechanism.
- Never trust `initDataUnsafe` for authorization; validate raw initData server-side.
- The Telegram WebApp loader snippet is under `src/telegram/telegram-webapp-loader.html`.
