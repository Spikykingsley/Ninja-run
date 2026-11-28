import { apiFetch } from '../lib/apiFetch.js';
async function request<T>(url: string, init?: RequestInit): Promise<T> { const r=await apiFetch(url,init); if(!r.ok) throw new Error(await r.text()||'Admin request failed'); return r.json(); }
export const getAdminSettings=()=>request<Record<string,unknown>>('/api/admin/settings');
export const saveAdminSetting=(key:string,value:unknown)=>request('/api/admin/settings',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({key,value})});
export const createMission=(mission:Record<string,unknown>)=>request('/api/admin/missions',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(mission)});
export const adjustPlayer=(playerId:string,coins:number,xp:number,reason:string)=>request('/api/admin/player-adjustment',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({playerId,coins,xp,reason})});
