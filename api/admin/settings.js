import { adminClient, fail, method, objectBody, runRpc, send } from "../_lib/supabase.js";
export default async function handler(req,res){
 if(!method(req,res,["GET","PUT"]))return;
 try{
  const {client}=await adminClient(req);
  if(req.method==="GET"){
   const {data,error}=await client.from("ppg_game_settings").select("key,value,updated_at");
   if(error)throw error;
   send(res,200,Object.fromEntries((data||[]).map(x=>[x.key,x.value])));
   return;
  }
  const body=objectBody(req);
  if(typeof body.key!=="string"||!body.key.trim()||body.key.length>100||!("value" in body))throw new Error("A valid key and value are required");
  send(res,200,await runRpc(client,"ppg_admin_set_setting",{p_key:body.key,p_value:body.value}));
 }catch(e){fail(res,e);}
}
