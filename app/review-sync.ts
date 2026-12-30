"use client";
import {PREVIEW_ID} from "./preview-mode";
import {mergeEvents,positions,validEvent,type PracticeEvent} from "./review-model";
const key=(id:string)=>"lt-review-events:"+id, pendingKey=(id:string)=>key(id)+":pending";
const read=(k:string):PracticeEvent[]=>{try{const v=JSON.parse(localStorage.getItem(k)||"[]");return Array.isArray(v)?v.filter(validEvent):[]}catch{return []}};
const write=(k:string,v:PracticeEvent[])=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
export const localReview=(id:string)=>read(key(id));
function importLegacy(id:string){
 try{const mark=key(id)+":imported";if(localStorage.getItem(mark))return;const old=JSON.parse(localStorage.getItem("lt-mistakes:"+id)||"{}"),stats=JSON.parse(localStorage.getItem("lt-adaptive:v1:"+id)||"{}");const migrated:PracticeEvent[]=[];for(const [qid,value] of Object.entries(old)){const m=value as any;if(!positions.has(qid)||!m||typeof m.code!=="string")continue;const time=Number(stats[qid]?.time)||Date.now();migrated.push({id:"legacy-"+crypto.randomUUID(),questionId:qid,time,ok:false,category:"Earlier mistake",code:m.code.slice(0,8000),output:String(m.output||"").slice(0,4000),error:String(m.error||"").slice(0,1000),legacy:true})}write(key(id),mergeEvents(read(key(id)),migrated));if(id!==PREVIEW_ID)write(pendingKey(id),mergeEvents(read(pendingKey(id)),migrated));localStorage.setItem(mark,"1")}catch{}
}
export function addReview(id:string,e:PracticeEvent){write(key(id),mergeEvents(read(key(id)),[e]));if(id!==PREVIEW_ID)write(pendingKey(id),mergeEvents(read(pendingKey(id)),[e]));}
export async function syncReview(id:string):Promise<{events:PracticeEvent[];synced:boolean}>{
 importLegacy(id);if(id===PREVIEW_ID)return {events:read(key(id)),synced:true};
 try{const pending=read(pendingKey(id));for(let i=0;i<pending.length;i+=20){const batch=pending.slice(i,i+20);const r=await fetch("/api/practice-review",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({events:batch})});if(!r.ok)throw Error();const ids=new Set(batch.map(e=>e.id));write(pendingKey(id),read(pendingKey(id)).filter(e=>!ids.has(e.id)))}
 const r=await fetch("/api/practice-review",{cache:"no-store"});if(!r.ok)throw Error();const remote=await r.json() as {events:PracticeEvent[]};const events=mergeEvents(read(key(id)),remote.events);write(key(id),events);return {events,synced:true}}catch{return {events:read(key(id)),synced:false}}
}
