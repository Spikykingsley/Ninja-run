import React,{useEffect,useState} from "react";
import {loadLeaderboard} from "./api";
import type {LeaderboardKind,LeaderboardRow} from "./types";
export default function LeaderboardPanel(){
 const [kind,setKind]=useState<LeaderboardKind>("balance"),[rows,setRows]=useState<LeaderboardRow[]>([]),[loading,setLoading]=useState(false),[error,setError]=useState("");
 useEffect(()=>{setLoading(true);setError("");loadLeaderboard(kind).then(setRows).catch(e=>setError(e instanceof Error?e.message:"Loading error")).finally(()=>setLoading(false))},[kind]);
 const metric=(r:LeaderboardRow)=>kind==="balance"?r.balance?.toLocaleString():kind==="score"?r.total_score?.toLocaleString():r.referrals?.toLocaleString();
 return <section style={{background:"#21172f",color:"#fff",padding:16,borderRadius:14}}><h2 style={{color:"#ffd45a"}}>Leaderboard</h2><div style={{display:"flex",gap:6,flexWrap:"wrap"}}>{(["balance","score","referrals"] as LeaderboardKind[]).map(k=><button key={k} onClick={()=>setKind(k)} style={{fontWeight:k===kind?"bold":"normal"}}>{k==="balance"?"Balance":k==="score"?"Score":"Referrals"}</button>)}</div>{loading&&<p>Loading rankings…</p>}{error&&<p>{error}</p>}<ol>{rows.map(r=><li key={r.user_id} style={{padding:"8px 0",borderBottom:"1px solid #49325f"}}><strong>{r.display_name}</strong><span style={{float:"right"}}>{metric(r)}</span></li>)}</ol><small>Rankings rely on protected server/database queries; do not expose private profile fields.</small></section>
}
