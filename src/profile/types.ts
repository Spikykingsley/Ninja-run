export type PlayerProgress = { playerId: string; xp: number; level: number; gamesPlayed: number; totalScore: number; coinsEarned: number; walletCoins: number };
export type Achievement = { id: string; title: string; description: string; icon: string; goal: number; rewardCoins: number; rewardXp: number; progress: number; completedAt: string | null; claimedAt: string | null };
export type ProfileBundle = { profile: PlayerProgress; achievements: Achievement[] };
export type ClaimResult = { coins: number; xp: number; claimed: true };
