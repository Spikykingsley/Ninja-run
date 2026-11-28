import { adminClient, fail, method, objectBody, runRpc, send } from "../_lib/supabase.js";
const text=(v,max)=>typeof v==="string"&&v.trim().length>0&&v.length<=max;
const integer=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0;
export default async function handler(req,res){
 if(!method(req,res,["POST"]))return;
 try{
  const {client}=await adminClient(req);const b=objectBody(req);
  if(!text(b.id,80)||!text(b.title,120)||!text(b.description,1000)||!text(b.metric,40)||!integer(b.target)||Number(b.target)<1||!integer(b.rewardCoins??0)||!integer(b.rewardXp??0))throw new Error("Invalid mission fields");
  if(!["games_played","score","coins_earned","referrals_qualified"].includes(b.metric))throw new Error("Unsupported mission metric");
  const result=await runRpc(client,"ppg_admin_create_mission",{p_id:b.id,p_title:b.title,p_description:b.description,p_metric:b.metric,p_target:Number(b.target),p_coins:Number(b.rewardCoins??0),p_xp:Number(b.rewardXp??0),p_start:b.startsAt||null,p_end:b.endsAt||null});
  send(res,200,result);
 }catch(e){fail(res,e);}
}
