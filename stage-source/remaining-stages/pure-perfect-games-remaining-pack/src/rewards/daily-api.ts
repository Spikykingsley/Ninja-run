export type DailyRewardClaimResult = { streak: number; coins: number; xp: number; claimedDate: string };
export async function claimDailyReward(): Promise<DailyRewardClaimResult> {
  const r = await fetch('/api/rewards/daily/claim', { method: 'POST', credentials: 'include' });
  if (!r.ok) throw new Error((await r.text()) || 'Daily reward claim failed');
  return r.json();
}
export async function getDailyRewardStatus() {
  const r = await fetch('/api/rewards/daily/status', { credentials: 'include' });
  if (!r.ok) throw new Error('Daily reward status failed');
  return r.json();
}
