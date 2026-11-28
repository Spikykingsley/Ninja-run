export type ProfileProgress = {
  playerId: string; xp: number; level: number; gamesPlayed: number; totalScore: number;
};
export type Achievement = {
  id: string; title: string; description: string; icon: string; goal: number;
  rewardCoins: number; progress: number; completedAt?: string | null; claimedAt?: string | null;
};
export type ProfileResponse = { profile: ProfileProgress; achievements: Achievement[] };
