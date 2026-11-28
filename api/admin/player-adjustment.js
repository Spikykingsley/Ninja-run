import { adminClient, fail, method, objectBody, runRpc, send } from "../_lib/supabase.js";
export default async function handler(req,res){
 if(!method(req,res,["POST"]))return;
 try{
  const {client}=await adminClient(req);const b=objectBody(req);
  if(typeof b.playerId!=="string"||!b.playerId.trim()||!Number.isSafeInteger(b.coins)||!Number.isSafeInteger(b.xp)||typeof b.reason!=="string"||b.reason.trim().length<3||b.reason.length>500)throw new Error("Invalid adjustment details");
  send(res,200,await runRpc(client,"ppg_admin_adjust",{p_target:b.playerId,p_coins:b.coins,p_xp:b.xp,p_reason:b.reason.trim()}));
 }catch(e){fail(res,e);}
}
