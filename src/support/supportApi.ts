export type SupportAttachment={file:File;kind:"image"|"video"|"file"};
export async function sendSupportMessage(threadId:string,body:string,attachment?:SupportAttachment,endpoint="/api/support/messages"){
 const fd=new FormData();fd.append("thread_id",threadId);fd.append("body",body);
 if(attachment)fd.append("attachment",attachment.file);
 const res=await fetch(endpoint,{method:"POST",body:fd});const data=await res.json().catch(()=>({}));
 if(!res.ok)throw new Error(data.error||"Message could not be sent");return data;
}
export async function loadSupportMessages(threadId:string,endpoint="/api/support/messages"){
 const res=await fetch(`${endpoint}?thread_id=${encodeURIComponent(threadId)}`);const data=await res.json().catch(()=>({}));
 if(!res.ok)throw new Error(data.error||"Could not load messages");return data.messages||[];
}
