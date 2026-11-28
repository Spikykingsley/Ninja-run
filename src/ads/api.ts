import type {AdRewardConfig,AdRewardClaim} from "./types";
import { apiFetch } from "../lib/apiFetch.js";
async function req<T>(url:string,init?:RequestInit):Promise<T>{const r=await apiFetch(url,init);const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Ad request failed");return d as T}
export const getAdRewardConfig=()=>req<{config:AdRewardConfig}>("/api/ads/config");
export const updateAdRewardConfig=(config:AdRewardConfig)=>req("/api/admin/ads/config",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(config)});
export const claimAdReward=(claim:AdRewardClaim)=>req<{rewarded:boolean;amount:number}>("/api/ads/claim",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(claim)});
