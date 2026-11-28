import { fail, method, objectBody, runRpc, send, userClient } from "../_lib/supabase.js";
export default async function handler(req,res){
 if(!method(req,res,["POST"]))return;
 try{const {client}=await userClient(req);const body=objectBody(req);if(typeof body.achievementId!=="string"||!body.achievementId.trim())throw new Error("achievementId is required");const result=await runRpc(client,"ppg_claim_achievement",{p_achievement:body.achievementId});send(res,200,result);}
 catch(e){fail(res,e);}
}
