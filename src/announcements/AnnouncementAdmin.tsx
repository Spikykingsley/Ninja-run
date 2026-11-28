import React,{useState} from "react";
import {publishAnnouncement} from "./api";
export default function AnnouncementAdmin(){
 const [title,setTitle]=useState(""),[body,setBody]=useState(""),[media,setMedia]=useState<File|null>(null),[msg,setMsg]=useState(""),[busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMsg("");try{await publishAnnouncement({title,body,media:media||undefined});setMsg("Announcement published");setTitle("");setBody("");setMedia(null)}catch(e){setMsg(e instanceof Error?e.message:"Publish failed")}finally{setBusy(false)}}
 return <form onSubmit={submit} style={{background:"#21172f",color:"#fff",padding:16,borderRadius:14,display:"grid",gap:10}}><h2 style={{color:"#ffd45a"}}>Broadcast Announcement</h2><input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="Announcement title"/><textarea required rows={5} value={body} onChange={e=>setBody(e.target.value)} placeholder="Message to all players"/><input type="file" accept="image/*,video/*" onChange={e=>setMedia(e.target.files?.[0]||null)}/><button disabled={busy}>Publish</button>{msg&&<p>{msg}</p>}<small>Protected endpoint and storage validation required.</small></form>
}
