export type DailyRewardStatus = { streak: number; lastClaimDate: string | null; claimedToday: boolean; nextDay: number; reward: { coins: number; xp: number } };
export type DailyRewardClaimResult = { streak: number; coins: number; xp: number; claimedDate: string };
import { apiFetch } from '../lib/apiFetch.js';
async function request<T>(url: string, init?: RequestInit): Promise<T> { const r = await apiFetch(url, init); if (!r.ok) throw new Error(await r.text() || 'Request failed'); return r.json(); }
export const getDailyRewardStatus = () => request<DailyRewardStatus>('/api/rewards/daily/status');
export const claimDailyReward = () => request<DailyRewardClaimResult>('/api/rewards/daily/claim', { method: 'POST' });
