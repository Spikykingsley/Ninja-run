/** Query shape for the GET profile route. Use an authenticated session client, not a service key in the browser. */
export async function readProfileBundle(client: any, userId: string) {
  const [progress, wallet, achievementCatalog, achievementProgress] = await Promise.all([
    client
      .from('ppg_player_progress')
      .select('player_id,xp,level,games_played,total_score,coins_earned')
      .eq('player_id', userId)
      .maybeSingle(),
    client
      .from('ppg_wallets')
      .select('coins')
      .eq('player_id', userId)
      .maybeSingle(),
    client
      .from('ppg_achievements')
      .select('id,title,description,icon,goal,reward_coins,reward_xp')
      .eq('enabled', true),
    client
      .from('ppg_player_achievements')
      .select('achievement_id,progress,completed_at,claimed_at')
      .eq('player_id', userId),
  ]);

  for (const result of [progress, wallet, achievementCatalog, achievementProgress]) {
    if (result.error) throw new Error(result.error.message);
  }

  type PlayerAchievementProgress = {
    achievement_id: string;
    progress?: number | null;
    completed_at?: string | null;
    claimed_at?: string | null;
  };

  const achievementRows = (achievementProgress.data ?? []) as PlayerAchievementProgress[];
  const map = new Map<string, PlayerAchievementProgress>(
    achievementRows.map((x) => [x.achievement_id, x]),
  );
  const p = progress.data ?? {};

  return {
    profile: {
      playerId: userId,
      xp: p.xp ?? 0,
      level: p.level ?? 1,
      gamesPlayed: p.games_played ?? 0,
      totalScore: p.total_score ?? 0,
      coinsEarned: p.coins_earned ?? 0,
      walletCoins: wallet.data?.coins ?? 0,
    },
    achievements: (achievementCatalog.data ?? []).map((a: any) => {
      const v: PlayerAchievementProgress = map.get(a.id) ?? { achievement_id: a.id };
      return {
        id: a.id,
        title: a.title,
        description: a.description,
        icon: a.icon,
        goal: a.goal,
        rewardCoins: a.reward_coins,
        rewardXp: a.reward_xp,
        progress: v.progress ?? 0,
        completedAt: v.completed_at ?? null,
        claimedAt: v.claimed_at ?? null,
      };
    }),
  };
}
