/** Admin routes must independently validate authenticated admin role. */
export async function saveGameSetting(key: string, value: unknown) {
  const r = await fetch('/api/admin/settings', { method: 'PUT', credentials: 'include',
    headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key, value }) });
  if (!r.ok) throw new Error('Setting update failed');
  return r.json();
}
export async function createMission(mission: Record<string, unknown>) {
  const r = await fetch('/api/admin/missions', { method: 'POST', credentials: 'include',
    headers: { 'content-type': 'application/json' }, body: JSON.stringify(mission) });
  if (!r.ok) throw new Error('Mission create failed');
  return r.json();
}
