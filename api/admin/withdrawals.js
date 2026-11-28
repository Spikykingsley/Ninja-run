import { adminClient, fail, method, objectBody, runRpc, send } from "../_lib/supabase.js";
export default async function handler(req,res){
 if(!method(req,res,["GET","PATCH"]))return;
 try{
  const {client}=await adminClient(req);
  if(req.method==="GET"){
   const {data,error}=await client.from("ppg_withdrawal_requests").select("id,user_id,amount,currency,payout_method,payout_details,status,admin_note,created_at,resolved_at").order("created_at",{ascending:false}).limit(200);
   if(error)throw error;send(res,200,{requests:data||[]});return;
  }
  const b=objectBody(req);
  if(typeof b.requestId!=="string"||!b.requestId.trim()||!["approved","paid","rejected"].includes(b.status))throw new Error("Invalid withdrawal resolution");
  if(b.status==="rejected"&&(typeof b.note!=="string"||b.note.trim().length<3))throw new Error("A rejection reason is required");
  if(b.status==="paid"&&(typeof b.paymentReference!=="string"||b.paymentReference.trim().length<5))throw new Error("A verified payment reference is required");
  send(res,200,await runRpc(client,"ppg_admin_resolve_withdrawal",{p_request:b.requestId,p_status:b.status,p_note:b.note||"",p_payment_reference:b.paymentReference||null}));
 }catch(e){fail(res,e);}
}
