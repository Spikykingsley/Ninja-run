import React,{useEffect,useState} from "react";
import {getAdRewardConfig,claimAdReward} from "./api";
import type {AdRewardConfig} from "./types";
export default function WatchAdsButton(){
 const [config,setConfig]=useState<AdRewardConfig|null>(null),[busy,setBusy]=useState(false),[msg,setMsg]=useState("");
 useEffect(()=>{getAdRewardConfig().then(v=>setConfig(v.config)).catch(e=>setMsg(e instanceof Error?e.message:"Ad settings unavailable"))},[]);
 if(!config||!config.ads_enabled||(!config.adsgram_enabled&&!config.monetag_enabled&&!config.other_enabled))return null;
 async function onWatch(){setBusy(true);setMsg("");try{setMsg("Ad provider SDK must be integrated and completion verified before claiming.");}finally{setBusy(false)}}
 return <div><button disabled={busy} onClick={onWatch}>🎬 Watch Ads</button>{msg&&<small>{msg}</small>}</div>
}
