export type GameId = "coin-rush" | "tap-bird" | "puzzle-blast";
export type PlayerProfile = {
  id: string; display_name: string; telegram_id: number | null; referral_code: string | null; referred_by: string | null;
};
export type PlayerStats = {
  user_id: string; balance: number; total_score: number; xp: number; level: number; games_played: number;
};
export type ScoreSubmission = { game_id: GameId; score: number; duration_seconds: number; client_session_nonce?: string };
export type AdminAdjustmentRequest = { target_user_id: string; balance_delta?: number; score_delta?: number; reason: string };
