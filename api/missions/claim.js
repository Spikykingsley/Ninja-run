import { fail, method, objectBody, runRpc, send, userClient } from "../_lib/supabase.js";
export default async function handler(req,res){
 if(!method(req,res,["POST"]))return;
 try{const {client}=await userClient(req);const body=objectBody(req);if(typeof body.missionId!=="string"||!body.missionId.trim())throw new Error("missionId is required");send(res,200,await runRpc(client,"ppg_claim_mission",{p_mission:body.missionId}));}
 catch(e){fail(res,e);}
}
