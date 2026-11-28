import { fail, method, send, userClient } from "../../_lib/supabase.js";
import { readDailyRewardStatus } from "../../../src/server/daily-status-query.ts";
export default async function handler(req,res){
 if(!method(req,res,["GET"]))return;
 try{const {client,user}=await userClient(req);send(res,200,await readDailyRewardStatus(client,user.id));}
 catch(e){fail(res,e);}
}
