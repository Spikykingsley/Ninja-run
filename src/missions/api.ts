export type Mission = { id: string; title: string; description: string; target: number; progress: number; rewardCoins: number; rewardXp: number; completedAt: string | null; claimedAt: string | null };
async function request<T>(url: string, init?: RequestInit): Promise<T> { const r = await fetch(url, { credentials: 'include', ...init }); if (!r.ok) throw new Error(await r.text() || 'Request failed'); return r.json(); }
export const getMissions = () => request<Mission[]>('/api/missions');
export const claimMission = (missionId: string) => request('/api/missions/claim', { method: 'POST', headers: {'content-type':'application/json'}, body: JSON.stringify({missionId}) });
