import React,{useState} from "react";
import {sendSupportMessage} from "./supportApi";
export default function SupportComposer({threadId}:{threadId:string}){
 const [body,setBody]=useState(""),[file,setFile]=useState<File|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function submit(e:React.FormEvent){e.preventDefault();if(!body.trim()&&!file)return;setBusy(true);setMessage("");try{const kind=file?.type.startsWith("image/")?"image":file?.type.startsWith("video/")?"video":"file";await sendSupportMessage(threadId,body,file?{file,kind}:undefined);setBody("");setFile(null);setMessage("Message sent.");}catch(err){setMessage(err instanceof Error?err.message:"Send failed")}finally{setBusy(false)}}
 return <form onSubmit={submit} style={{display:"grid",gap:10}}><textarea value={body} onChange={e=>setBody(e.target.value)} placeholder="Write a message to support…" rows={4}/><input type="file" accept="image/*,video/*" onChange={e=>setFile(e.target.files?.[0]||null)}/>{file&&<small>Attachment: {file.name} ({Math.round(file.size/1024)} KB)</small>}<button disabled={busy||(!body.trim()&&!file)}>Send message</button>{message&&<small>{message}</small>}</form>
}
