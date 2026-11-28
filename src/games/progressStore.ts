import type { GameId, GameProgress } from "./gameTypes";
const key = (id: GameId) => `ppg-progress-${id}`;
const empty: GameProgress = { bestScore: 0, gamesPlayed: 0, level: 1, xp: 0 };

export function readProgress(id: GameId): GameProgress {
  try {
    const raw = localStorage.getItem(key(id));
    if (!raw) return { ...empty };
    const p = JSON.parse(raw) as Partial<GameProgress>;
    return { bestScore: Math.max(0, p.bestScore || 0), gamesPlayed: Math.max(0, p.gamesPlayed || 0), level: Math.max(1, p.level || 1), xp: Math.max(0, p.xp || 0) };
  } catch { return { ...empty }; }
}
export function saveProgress(id: GameId, score: number, xpEarned: number): GameProgress {
  const previous = readProgress(id);
  const xp = previous.xp + Math.max(0, xpEarned);
  const level = Math.floor(xp / 500) + 1;
  const next = { bestScore: Math.max(previous.bestScore, score), gamesPlayed: previous.gamesPlayed + 1, level, xp };
  try { localStorage.setItem(key(id), JSON.stringify(next)); } catch {}
  return next;
}
