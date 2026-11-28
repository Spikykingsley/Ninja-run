export async function readMissions(client: any, userId: string) {
  const [catalog, progress] = await Promise.all([
    client
      .from('ppg_missions')
      .select('*')
      .eq('enabled', true)
      .or(`starts_at.is.null,starts_at.lte.${new Date().toISOString()}`)
      .or(`ends_at.is.null,ends_at.gt.${new Date().toISOString()}`),
    client
      .from('ppg_player_missions')
      .select('mission_id,progress,completed_at,claimed_at')
      .eq('player_id', userId),
  ]);

  if (catalog.error) throw new Error(catalog.error.message);
  if (progress.error) throw new Error(progress.error.message);

  type PlayerMissionProgress = {
    mission_id: string;
    progress?: number | null;
    completed_at?: string | null;
    claimed_at?: string | null;
  };

  const rows = (progress.data ?? []) as PlayerMissionProgress[];
  const byId = new Map<string, PlayerMissionProgress>(
    rows.map((p) => [p.mission_id, p]),
  );

  return (catalog.data ?? []).map((m: any) => {
    const p: PlayerMissionProgress = byId.get(m.id) ?? { mission_id: m.id };
    return {
      id: m.id,
      title: m.title,
      description: m.description,
      target: m.target,
      progress: p.progress ?? 0,
      rewardCoins: m.reward_coins,
      rewardXp: m.reward_xp,
      completedAt: p.completed_at ?? null,
      claimedAt: p.claimed_at ?? null,
    };
  });
}
