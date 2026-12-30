"use client";
import {PREVIEW_ID} from "./preview-mode";
import {lessons} from "./concepts";
import {validKey,validState,type TestState} from "./coding-tests";
import type {WorkspaceProgress} from "./concept-workspace";
// Explicit consent; server endpoints enforce account identity and optimistic revisions.
// Preserve existing account drafts and the guest copy; never overwrite account completion.
export async function offerGuestTransfer(accountId:string,remote:WorkspaceProgress):Promise<WorkspaceProgress>{
 if(accountId===PREVIEW_ID)return remote;
 const mark="lt-guest-import:"+accountId;
 try{
  if(localStorage.getItem(mark))return remote;
  const guest=JSON.parse(localStorage.getItem("looptrail-unlocked-draft:"+PREVIEW_ID)||"null") as WorkspaceProgress|null;
  const tests=JSON.parse(localStorage.getItem("looptrail-coding-tests:"+PREVIEW_ID)||"{}") as Record<string,TestState>;
  const entries=Object.entries(tests).filter(([k,v])=>validKey(k)&&validState(v));
  const states=Object.entries(guest?.states||{}).filter(([id,s])=>lessons.some(l=>l.id===id)&&s&&typeof s.draft==="string"&&s.draft.length<=8000&&typeof s.started==="boolean"&&typeof s.completed==="boolean");
  if(!states.length&&!entries.length)return remote;
  if(!window.confirm("Import guest lesson and coding progress from this browser into your LoopTrail account? Existing account progress will be preserved.")){localStorage.setItem(mark,"declined");return remote;}
  if(states.length){
   const merged={...remote.states};for(const [id,g] of states){const a=merged[id];merged[id]={draft:a?.draft||g.draft,started:!!a?.started||g.started,completed:!!a?.completed||g.completed};}
   const active=Object.keys(remote.states).length?remote.active:guest&&Number.isInteger(guest.active)&&guest.active>=0&&guest.active<lessons.length?guest.active:remote.active;
   const r=await fetch("/api/concept-workspace",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...remote,active,states:merged})});
   if(!r.ok)throw Error();remote=await r.json();
  }
  if(entries.length){
   const r=await fetch("/api/coding-tests",{cache:"no-store"});if(!r.ok)throw Error();
   const existing:Record<string,TestState>=await r.json();
   for(const [key,g] of entries){const old=existing[key];const state=old?{...old,passed:[...new Set([...old.passed,...g.passed])].sort((a,b)=>a-b)}:g;
    const saved=await fetch("/api/coding-tests",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({key,state})});if(!saved.ok)throw Error();
   }
  }
  localStorage.setItem(mark,"imported");
 }catch{window.alert("Guest progress could not be fully imported. Your browser copy is retained; you can retry when you reopen lessons.")}
 return remote;
}
