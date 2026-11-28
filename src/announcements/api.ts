export type AnnouncementInput={title:string;body:string;media?:File};
export async function listAnnouncements(endpoint="/api/announcements"){
 const r=await fetch(endpoint);const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Announcements unavailable");return d.items||[];
}
export async function publishAnnouncement(input:AnnouncementInput,endpoint="/api/admin/announcements"){
 const form=new FormData();form.append("title",input.title);form.append("body",input.body);if(input.media)form.append("media",input.media);
 const r=await fetch(endpoint,{method:"POST",body:form});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Announcement failed");return d;
}
