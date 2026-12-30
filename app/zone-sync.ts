"use client";
import {PREVIEW_ID} from "./preview-mode";
import {useRef,useState,useEffect} from "react";
// D1 account storage, with account-scoped offline draft and optimistic concurrency.
export function useZoneSync<T>(scope:string,key:string){
 const revision=useRef(0),loaded=useRef(false),pending=useRef<T|null>(null),chain=useRef(Promise.resolve()),timer=useRef<ReturnType<typeof setTimeout>|null>(null),blocked=useRef(false);
 const [status,setStatus]=useState("Loading account data…");
 const backupKey=key+":pending",preview=key.includes(PREVIEW_ID);
 async function load(local:T):Promise<T>{
  if(preview){loaded.current=true;try{const value=localStorage.getItem(backupKey);setStatus("Saved on this browser");return value?JSON.parse(value).value as T:local}catch{setStatus("Preview · this browser only");return local}}
  let backup:{revision:number,value:T}|null=null;try{backup=JSON.parse(localStorage.getItem(backupKey)||"null")}catch{}
  try{const r=await fetch("/api/zone-progress?scope="+encodeURIComponent(scope),{cache:"no-store"});if(!r.ok)throw Error();const remote=await r.json() as {revision:number;value:T|null};revision.current=remote.revision;loaded.current=true;
   const state=remote.value??backup?.value??local;
   if(backup&&backup.revision===remote.revision){save(backup.value);return backup.value}
   if(remote.value&&backup){try{localStorage.setItem(key+":conflict",JSON.stringify(backup.value));localStorage.removeItem(backupKey)}catch{}setStatus("Account data loaded; conflicting device draft retained separately");return state}
   if(!remote.value){save(state);return state}
   setStatus("Saved to account");return state
  }catch{setStatus("Account sync unavailable · device backup");return backup?.value??local}
 }
 function flush(){
  if(preview)return;
  if(timer.current)clearTimeout(timer.current);timer.current=null;
  if(!loaded.current||blocked.current||pending.current===null)return;
  chain.current=chain.current.then(async()=>{const v=pending.current;if(v===null||blocked.current)return;try{const r=await fetch("/api/zone-progress",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({scope,revision:revision.current,value:v}),keepalive:JSON.stringify(v).length<45000});if(!r.ok){if(r.status===409)blocked.current=true;throw Error(r.status===409?"Account changed elsewhere · reload; device draft retained":"Account sync unavailable · device backup")}
   revision.current=(await r.json() as {revision:number}).revision;if(pending.current!==v){try{localStorage.setItem(backupKey,JSON.stringify({revision:revision.current,value:pending.current}))}catch{}}if(pending.current===v){pending.current=null;try{localStorage.removeItem(backupKey)}catch{}setStatus("Saved to account")}
  }catch(e){setStatus(e instanceof Error?e.message:"Could not sync · device backup")}})
 }
 function save(v:T){if(preview){try{localStorage.setItem(backupKey,JSON.stringify({revision:0,value:v}));setStatus("Saved on this browser")}catch{setStatus("Device storage unavailable · session only")}return}pending.current=v;try{localStorage.setItem(backupKey,JSON.stringify({revision:revision.current,value:v}))}catch{}setStatus(loaded.current&&!blocked.current?"Saving to account…":"Account sync unavailable · device backup");if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(flush,350)}
 useEffect(()=>{const leave=()=>flush();window.addEventListener("pagehide",leave);return()=>{window.removeEventListener("pagehide",leave);flush()}},[scope,key]);
 return {load,save,status};
}
