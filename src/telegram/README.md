# Pure Perfect Games — Stage 13 Telegram Mini App groundwork

## Included
- Telegram WebApp helper (ready/expand, haptics, display-only user)
- React provider/context
- Client helper that submits raw Telegram `initData` to a trusted endpoint
- Loader snippet and authentication-validation notes

## Integrate
1. Add `telegram-webapp-loader.html` script to your application's `index.html` head.
2. Copy `src/telegram` into the app source.
3. Wrap the React root/app with `<TelegramProvider>`.
4. Use `useTelegram()` for Telegram container detection and display-only profile fields.
5. Implement `/api/telegram/auth` on the server, validate `initData` using Telegram's documented HMAC method, reject stale data, and create/link the authenticated profile.

## Security
`initDataUnsafe` is display-only. Never accept it for login, balance, score, referral, payout, or admin authorization. Validate raw `initData` on the server. Keep the Telegram bot token in server environment secrets only.

This is integration groundwork, not a complete deployed Telegram bot or verified login backend.
