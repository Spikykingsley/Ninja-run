export type Unlock = { id: string; type: 'game'|'skin'|'feature'|'rank'; key: string; unlocked: boolean; unlockedAt: string|null; requiredLevel: number; requiredXp: number };
import { apiFetch } from '../lib/apiFetch.js';
export async function getUnlocks(): Promise<Unlock[]> { const r=await apiFetch('/api/progression/unlocks'); if(!r.ok) throw new Error('Unlocks fetch failed'); return r.json(); }
