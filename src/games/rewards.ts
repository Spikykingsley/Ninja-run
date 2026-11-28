import type { GameResult } from "./gameTypes";

/** Client-side preview only. Server must recalculate and validate before crediting. */
export function calculatePreviewReward(score: number, seconds: number, gameId: string): GameResult {
  const safeScore = Math.max(0, Math.floor(score));
  const durationSeconds = Math.max(0, Math.floor(seconds));
  const coins = Math.min(250, Math.floor(safeScore / 10));
  const xp = Math.min(100, Math.floor(safeScore / 5));
  return { score: safeScore, coins, xp, durationSeconds, gameId };
}
