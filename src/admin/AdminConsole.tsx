import React, { useEffect, useState } from "react";
import "./admin.css";
type AdminPlayer = { id: string; display_name: string; balance: number; total_score: number; games_played: number; referrals: number };
type AdminOverview = { players: number; games_today: number; total_balance: number; pending_support: number };
const getJSON = async (url:string) => { const r=await fetch(url); const j=await r.json().catch(()=>({})); if(!r.ok) throw new Error(j.error||"Request failed"); return j; };
export default function AdminConsole(){
 const [overview,setOverview]=useState<AdminOverview|null>(null),[players,setPlayers]=useState<AdminPlayer[]>([]),[search,setSearch]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 async function refresh(){setError("");try{const [o,p]=await Promise.all([getJSON("/api/admin/overview"),getJSON("/api/admin/players")]);setOverview(o);setPlayers(p.players||[])}catch(e){setError(e instanceof Error?e.message:"Unable to load admin data")}}
 useEffect(()=>{refresh()},[]);
 const filtered=players.filter(p=>(p.display_name+" "+p.id).toLowerCase().includes(search.toLowerCase()));
 async function adjust(player:AdminPlayer,field:"balance_delta"|"score_delta"){const raw=prompt(`Enter ${field==="balance_delta"?"balance":"score"} adjustment for ${player.display_name} (use negative to subtract):`);if(raw===null)return;const amount=Number(raw);if(!Number.isFinite(amount)||!Number.isInteger(amount)){alert("Enter a valid whole number.");return}const reason=prompt("Reason for audit log:");if(!reason?.trim())return;setBusy(true);try{const r=await fetch("/api/admin/player-adjustment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({target_user_id:player.id,[field]:amount,reason})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Adjustment failed");await refresh();alert("Adjustment saved.");}catch(e){alert(e instanceof Error?e.message:"Adjustment failed")}finally{setBusy(false)}}
 return <main className="ppg-admin"><header><div><h1>Pure Perfect Games</h1><p>Admin control panel</p></div><button onClick={refresh} disabled={busy}>Refresh</button></header>
 {error&&<div className="ppg-error">{error}<button onClick={refresh}>Retry</button></div>}
 {overview&&<section className="ppg-metrics">{[["Players",overview.players],["Games today",overview.games_today],["Total player balance",overview.total_balance],["Support pending",overview.pending_support]].map(([label,value])=><article key={label}><small>{label}</small><strong>{Number(value).toLocaleString()}</strong></article>)}</section>}
 <section className="ppg-card"><h2>Player management</h2><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search players by name or ID"/>
 <div className="ppg-table-wrap"><table><thead><tr><th>Player</th><th>Balance</th><th>Score</th><th>Games</th><th>Referrals</th><th>Actions</th></tr></thead><tbody>{filtered.map(p=><tr key={p.id}><td>{p.display_name}<small>{p.id}</small></td><td>{p.balance.toLocaleString()}</td><td>{p.total_score.toLocaleString()}</td><td>{p.games_played}</td><td>{p.referrals}</td><td><button disabled={busy} onClick={()=>adjust(p,"balance_delta")}>Balance ±</button><button disabled={busy} onClick={()=>adjust(p,"score_delta")}>Score ±</button></td></tr>)}</tbody></table></div>
 {players.length===0&&!error&&<p>No player data returned yet.</p>}
 </section>
 <section className="ppg-card"><h2>Integration API requirements</h2><p>This panel requires protected server endpoints. Enforce administrator authorization on the server; never rely on this UI or a hidden entry gesture for security.</p><code>/api/admin/overview · /api/admin/players · /api/admin/player-adjustment</code></section>
 </main>
}
