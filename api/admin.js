import { adminClient, fail, method, objectBody, runRpc, send } from "./_lib/supabase.js";

const text=(v,max)=>typeof v==="string"&&v.trim().length>0&&v.length<=max;
const integer=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0;

export default async function handler(req,res){
 const route=String(req.query?.route||"settings");
 const allowed=route==="settings"?["GET","PUT"]:["POST"];
 if(!method(req,res,allowed))return;
 try{
  const {client}=await adminClient(req);
  if(route==="settings"){
   if(req.method==="GET"){
    const {data,error}=await client.from("ppg_game_settings").select("key,value,updated_at");
    if(error)throw error;
    send(res,200,Object.fromEntries((data||[]).map(x=>[x.key,x.value])));
    return;
   }
   const body=objectBody(req);
   if(typeof body.key!=="string"||!body.key.trim()||body.key.length>100||!("value" in body))throw new Error("A valid key and value are required");
   send(res,200,await runRpc(client,"ppg_admin_set_setting",{p_key:body.key,p_value:body.value}));
   return;
  }
  if(route==="missions"){
   const b=objectBody(req);
   if(!text(b.id,80)||!text(b.title,120)||!text(b.description,1000)||!text(b.metric,40)||!integer(b.target)||Number(b.target)<1||!integer(b.rewardCoins??0)||!integer(b.rewardXp??0))throw new Error("Invalid mission fields");
   if(!["games_played","score","coins_earned","referrals_qualified"].includes(b.metric))throw new Error("Unsupported mission metric");
   const result=await runRpc(client,"ppg_admin_create_mission",{p_id:b.id,p_title:b.title,p_description:b.description,p_metric:b.metric,p_target:Number(b.target),p_coins:Number(b.rewardCoins??0),p_xp:Number(b.rewardXp??0),p_start:b.startsAt||null,p_end:b.endsAt||null});
   send(res,200,result);return;
  }
  if(route==="player-adjustment"){
   const b=objectBody(req);
   if(typeof b.playerId!=="string"||!b.playerId.trim()||!Number.isSafeInteger(b.coins)||!Number.isSafeInteger(b.xp)||typeof b.reason!=="string"||b.reason.trim().length<3||b.reason.length>500)throw new Error("Invalid adjustment details");
   send(res,200,await runRpc(client,"ppg_admin_adjust",{p_target:b.playerId,p_coins:b.coins,p_xp:b.xp,p_reason:b.reason.trim()}));return;
  }
  send(res,404,{error:"Unknown admin API route"});
 }catch(e){fail(res,e);}
}
