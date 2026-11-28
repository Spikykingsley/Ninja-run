import React,{useEffect,useState} from "react";
import {getReferralSummary} from "./referralApi";
import type {ReferralSummary} from "./types";
export default function ReferralPanel(){
 const [data,setData]=useState<ReferralSummary|null>(null),[error,setError]=useState("");
 useEffect(()=>{getReferralSummary().then(setData).catch(e=>setError(e instanceof Error?e.message:"Error"))},[]);
 if(error)return <section><p>{error}</p></section>;
 if(!data)return <section>Loading referral stats…</section>;
 const link=`https://t.me/your_bot_name?start=${encodeURIComponent(data.referral_code)}`;
 return <section style={{padding:16,background:"#21172f",color:"#fff",borderRadius:14}}>
 <h2 style={{color:"#ffd45a"}}>Invite Friends</h2><p>Invited: {data.invited_count} · Qualified: {data.qualified_count} · Rewarded: {data.rewarded_count}</p><p>Referral rewards earned: {data.reward_total.toLocaleString()}</p>
 <input readOnly value={link} style={{width:"100%",padding:10}}/><button onClick={()=>navigator.clipboard?.writeText(link)}>Copy invite link</button>
 </section>
}
