import type { Tournament, TournamentGame, PrizePlace } from "./types";
export async function createTournament(input:{title:string;game_id:TournamentGame;starts_at:string;ends_at:string;prize_pool:PrizePlace[]},endpoint="/api/admin/tournaments"){
 const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)});
 const data=await res.json().catch(()=>({}));
 if(!res.ok)throw new Error(data.error||"Could not create tournament");
 return data as {tournament:Tournament};
}
export async function finalizeTournament(id:string,endpoint="/api/admin/tournaments/finalize"){
 const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({tournament_id:id})});
 const data=await res.json().catch(()=>({}));
 if(!res.ok)throw new Error(data.error||"Could not finalize tournament");
 return data;
}
