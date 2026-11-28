export type TournamentGame = "coin-rush" | "tap-bird" | "puzzle-blast";
export type TournamentStatus = "scheduled" | "active" | "completed" | "cancelled";
export type PrizePlace = { rank: number; amount: number; label?: string };
export type Tournament = { id: string; title: string; game_id: TournamentGame; starts_at: string; ends_at: string; status: TournamentStatus; prize_pool: PrizePlace[] };
export type TournamentLeaderboardRow = { user_id: string; display_name: string; best_score: number; rank: number; prize_amount?: number };
