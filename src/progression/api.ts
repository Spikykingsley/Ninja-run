export type Unlock = { id: string; type: 'game'|'skin'|'feature'|'rank'; key: string; unlocked: boolean; unlockedAt: string|null; requiredLevel: number; requiredXp: number };
export async function getUnlocks(): Promise<Unlock[]> { const r=await fetch('/api/progression/unlocks',{credentials:'include'}); if(!r.ok) throw new Error('Unlocks fetch failed'); return r.json(); }
