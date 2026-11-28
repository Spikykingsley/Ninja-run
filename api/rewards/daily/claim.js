import { fail, method, runRpc, send, userClient } from "../../_lib/supabase.js";
export default async function handler(req,res){
 if(!method(req,res,["POST"]))return;
 try{const {client}=await userClient(req);send(res,200,await runRpc(client,"ppg_claim_daily_reward"));}
 catch(e){fail(res,e);}
}
