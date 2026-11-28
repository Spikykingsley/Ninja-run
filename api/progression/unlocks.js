import { fail, method, runRpc, send, userClient } from "../_lib/supabase.js";
export default async function handler(req,res){
 if(!method(req,res,["GET"]))return;
 try{
  const {client,user}=await userClient(req);
  await runRpc(client,"ppg_sync_unlocks");
  const [rules,unlocks]=await Promise.all([
   client.from("ppg_unlock_rules").select("id,unlock_type,unlock_key,required_level,required_xp,enabled").eq("enabled",true),
   client.from("ppg_player_unlocks").select("rule_id,unlocked_at").eq("player_id",user.id)
  ]);
  if(rules.error)throw rules.error;if(unlocks.error)throw unlocks.error;
  const byId=new Map((unlocks.data||[]).map(x=>[x.rule_id,x]));
  send(res,200,(rules.data||[]).map(r=>{const u=byId.get(r.id);return{id:r.id,type:r.unlock_type,key:r.unlock_key,unlocked:Boolean(u),unlockedAt:u?.unlocked_at||null,requiredLevel:r.required_level,requiredXp:r.required_xp};}));
 }catch(e){fail(res,e);}
}
