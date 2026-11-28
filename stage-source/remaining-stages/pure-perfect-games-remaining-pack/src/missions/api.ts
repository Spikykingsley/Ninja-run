export async function getMissions() {
  const r = await fetch('/api/missions', { credentials: 'include' });
  if (!r.ok) throw new Error('Missions fetch failed');
  return r.json();
}
export async function claimMission(missionId: string) {
  const r = await fetch('/api/missions/claim', { method: 'POST', credentials: 'include',
    headers: { 'content-type': 'application/json' }, body: JSON.stringify({ missionId }) });
  if (!r.ok) throw new Error('Mission claim failed');
  return r.json();
}
