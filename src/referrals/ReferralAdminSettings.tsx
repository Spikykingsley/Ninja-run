import React,{useEffect,useState} from "react";
import {getReferralSettings,updateReferralSettings} from "./referralApi";
import type {ReferralSettings} from "./types";
export default function ReferralAdminSettings(){
 const [value,setValue]=useState<ReferralSettings>({enabled:true,reward_amount:0,qualification_games:1}),[busy,setBusy]=useState(false),[msg,setMsg]=useState("");
 useEffect(()=>{getReferralSettings().then(setValue).catch(e=>setMsg(e instanceof Error?e.message:"Load failed"))},[]);
 async function save(){setBusy(true);setMsg("");try{await updateReferralSettings(value);setMsg("Settings saved")}catch(e){setMsg(e instanceof Error?e.message:"Save failed")}finally{setBusy(false)}}
 return <section style={{background:"#21172f",color:"#fff",padding:16,borderRadius:14}}><h2>Referral Settings</h2><label><input type="checkbox" checked={value.enabled} onChange={e=>setValue({...value,enabled:e.target.checked})}/> Enable referrals</label><p>Reward amount per qualified referral</p><input type="number" min="0" value={value.reward_amount} onChange={e=>setValue({...value,reward_amount:Math.max(0,Number(e.target.value))})}/><p>Games required to qualify</p><input type="number" min="0" value={value.qualification_games} onChange={e=>setValue({...value,qualification_games:Math.max(0,Number(e.target.value))})}/><button disabled={busy} onClick={save}>Save</button>{msg&&<p>{msg}</p>}<small>Protected admin API must enforce settings and referral reward rules.</small></section>
}
