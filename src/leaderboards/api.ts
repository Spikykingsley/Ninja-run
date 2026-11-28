import type {LeaderboardKind,LeaderboardRow} from "./types";
export async function loadLeaderboard(kind:LeaderboardKind,endpoint="/api/leaderboards"){
 const r=await fetch(`${endpoint}?kind=${encodeURIComponent(kind)}`);
 const d=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(d.error||"Leaderboard failed to load");
 return (d.rows||[]) as LeaderboardRow[];
}
