import { fail, method, send, userClient } from "../_lib/supabase.js";
export default async function handler(req,res){
 if(!method(req,res,["GET"]))return;
 try{
  const {client,user}=await userClient(req);
  const {data,error}=await client.from("ppg_wallet_transactions").select("id,delta,transaction_type,description,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(100);
  if(error)throw error;
  send(res,200,{transactions:data||[]});
 }catch(e){fail(res,e);}
}
