import { getTelegramInitData } from "./telegram";

/** Sends Telegram's raw initData to a trusted server endpoint for validation. */
export async function authenticateTelegram(endpoint = "/api/telegram/auth") {
  const initData = getTelegramInitData();
  if (!initData) throw new Error("Open Pure Perfect Games from its Telegram bot.");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ initData })
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload?.error || "Telegram authentication failed.");
  }
  return response.json();
}
