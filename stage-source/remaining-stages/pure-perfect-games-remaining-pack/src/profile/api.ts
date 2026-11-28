export async function getProfile(): Promise<unknown> {
  const r = await fetch('/api/profile', { credentials: 'include' });
  if (!r.ok) throw new Error('Profile fetch failed');
  return r.json();
}
export async function claimAchievement(id: string): Promise<unknown> {
  const r = await fetch('/api/achievements/claim', {
    method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ achievementId: id }),
  });
  if (!r.ok) throw new Error('Achievement claim failed');
  return r.json();
}
