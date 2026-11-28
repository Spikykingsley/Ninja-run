import type { ProfileBundle, ClaimResult } from './types';
import { apiFetch } from '../lib/apiFetch.js';
async function request<T>(url: string, init?: RequestInit): Promise<T> { const r = await apiFetch(url, init); if (!r.ok) throw new Error(await r.text() || `${r.status} ${r.statusText}`); return r.json(); }
export const getProfile = () => request<ProfileBundle>('/api/profile');
export const claimAchievement = (achievementId: string) => request<ClaimResult>('/api/achievements/claim', { method: 'POST', headers: {'content-type':'application/json'}, body: JSON.stringify({ achievementId }) });
