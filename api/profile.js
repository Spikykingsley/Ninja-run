import { fail, method, send, userClient } from "./_lib/supabase.js";
import { readProfileBundle } from "../src/server/profile-query.ts";
export default async function handler(req,res){
  if(!method(req,res,["GET"]))return;
  try{const {client,user}=await userClient(req);const result=await readProfileBundle(client,user.id);send(res,200,result);}
  catch(e){fail(res,e);}
}
