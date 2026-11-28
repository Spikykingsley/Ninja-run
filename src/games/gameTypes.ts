export type GameResult = { score: number; coins: number; xp: number; durationSeconds: number; gameId: string };
export type GameProgress = { bestScore: number; gamesPlayed: number; level: number; xp: number };
export const GAME_IDS = ["coin-rush", "tap-bird", "puzzle-blast"] as const;
export type GameId = typeof GAME_IDS[number];
