import type {ReferralSettings,ReferralSummary} from "./types";
export async function getReferralSummary(endpoint="/api/referrals/summary"){
 const r=await fetch(endpoint);const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Referral summary unavailable");return j as ReferralSummary;
}
export async function getReferralSettings(endpoint="/api/admin/referrals/settings"){
 const r=await fetch(endpoint);const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Referral settings unavailable");return j as ReferralSettings;
}
export async function updateReferralSettings(value:ReferralSettings,endpoint="/api/admin/referrals/settings"){
 const r=await fetch(endpoint,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(value)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Could not update referral settings");return j;
}
