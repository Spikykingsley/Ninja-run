import { fail, method, objectBody, runRpc, send, userClient } from "../_lib/supabase.js";
export default async function handler(req,res){
 if(!method(req,res,["GET","POST"]))return;
 try{
  const {client,user}=await userClient(req);
  if(req.method==="GET"){
   const {data,error}=await client.from("ppg_withdrawal_requests").select("id,amount,currency,payout_method,payout_details,status,created_at,admin_note").eq("user_id",user.id).order("created_at",{ascending:false}).limit(50);
   if(error)throw error;
   send(res,200,{requests:data||[]});return;
  }
  const b=objectBody(req);
  if(!Number.isSafeInteger(b.amount)||b.amount<1||b.amount>100000000)throw new Error("Invalid withdrawal amount");
  if(!["ton","bank","other"].includes(b.payout_method))throw new Error("Invalid payout method");
  if(!b.payout_details||typeof b.payout_details!=="object"||Array.isArray(b.payout_details))throw new Error("Payout details are required");
  const result=await runRpc(client,"ppg_request_withdrawal",{p_amount:b.amount,p_method:b.payout_method,p_details:b.payout_details});
  const id=result?.request_id;
  if(!id)throw new Error("Withdrawal reservation was not confirmed");
  const {data,error}=await client.from("ppg_withdrawal_requests").select("id,amount,currency,payout_method,payout_details,status,created_at,admin_note").eq("id",id).single();
  if(error)throw error;
  send(res,201,{request:data});
 }catch(e){fail(res,e);}
}
