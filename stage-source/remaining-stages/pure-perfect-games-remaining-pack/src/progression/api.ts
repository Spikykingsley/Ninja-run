export async function getUnlocks() {
  const r = await fetch('/api/progression/unlocks', { credentials: 'include' });
  if (!r.ok) throw new Error('Unlocks fetch failed');
  return r.json();
}
