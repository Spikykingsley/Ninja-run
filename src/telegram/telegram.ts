/**
 * Telegram Mini App helpers for Pure Perfect Games.
 * Includes safe client-side initialization and Telegram user-data forwarding.
 * Server MUST validate initData using Telegram's HMAC procedure before trusting user identity.
 */
export type TelegramWebApp = {
  initData?: string;
  initDataUnsafe?: { user?: { id?: number; first_name?: string; username?: string; photo_url?: string } };
  ready?: () => void;
  expand?: () => void;
  close?: () => void;
  BackButton?: { show?: () => void; hide?: () => void; onClick?: (fn: () => void) => void; offClick?: (fn: () => void) => void };
  MainButton?: { text?: string; show?: () => void; hide?: () => void; setText?: (text: string) => void; onClick?: (fn: () => void) => void; offClick?: (fn: () => void) => void };
  HapticFeedback?: { impactOccurred?: (style: string) => void; notificationOccurred?: (type: string) => void; selectionChanged?: () => void };
  colorScheme?: "light" | "dark";
  themeParams?: Record<string, string>;
};
declare global { interface Window { Telegram?: { WebApp?: TelegramWebApp }; } }

export function getTelegramWebApp(): TelegramWebApp | undefined {
  if (typeof window === "undefined") return undefined;
  return window.Telegram?.WebApp;
}
export function initTelegramMiniApp() {
  const tg = getTelegramWebApp();
  tg?.ready?.();
  tg?.expand?.();
  return tg;
}
export function getTelegramInitData(): string {
  return getTelegramWebApp()?.initData ?? "";
}
export function getTelegramUserUnsafe() {
  // For display only. Do not use this object for authorization or reward attribution.
  return getTelegramWebApp()?.initDataUnsafe?.user ?? null;
}
export function haptic(style = "light") {
  getTelegramWebApp()?.HapticFeedback?.impactOccurred?.(style);
}
