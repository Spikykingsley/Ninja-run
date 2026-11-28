import { fail, method, send, userClient } from "../_lib/supabase.js";
import { readMissions } from "../../src/server/missions-query.ts";
export default async function handler(req,res){
 if(!method(req,res,["GET"]))return;
 try{const {client,user}=await userClient(req);send(res,200,await readMissions(client,user.id));}
 catch(e){fail(res,e);}
}
