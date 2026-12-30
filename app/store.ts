"use client"
import {useEffect,useState,useRef} from "react"
import {topics} from "./material"
export type Result={ok:boolean,message:string,output:string,debug?:import("./debugger-engine").DebugInfo|null}
export type Attempt=Result&{id:string,q:number,code:string,time:number,level:number}
export type Track={pos:number,code:string,taught:boolean,result?:Result}
export type Data={active:string,tracks:Record<string,Track>,history:Attempt[]}
export const initial:Data={active:Object.keys(topics)[0],tracks:Object.fromEntries(Object.entries(topics).map(([k,t])=>[k,{pos:0,code:"",taught:false}])),history:[]}
const path="/api/progress"
export function useProgress(accountId:string){
 const key="pytrail-v2:"+accountId
 const [data,render]=useState(initial),[message,set]=useState("Loading"),[ready,enable]=useState(false)
 const latest=useRef(initial),version=useRef(0),dirty=useRef(false),busy=useRef(false),conflict=useRef(false),timer=useRef<any>(0)
 function cache(){try{localStorage.setItem(key,JSON.stringify({data:latest.current,version:version.current,dirty:dirty.current}))}catch{}}
 async function sync(){
  if(!dirty.current||busy.current||conflict.current)return
  busy.current=true
  const snapshot=latest.current
  try{
   const res=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({data:JSON.stringify(snapshot),version:version.current})})
   if(res.status===409){
    const remote:any=await fetch(path,{cache:"no-store"}).then(r=>r.json())
    if(remote.data!==JSON.stringify(snapshot)){
     conflict.current=true;set("Sync conflict");return
    }
    version.current=remote.version
   }else if(!res.ok)throw Error()
   else version.current=(await res.json() as {version:number}).version
   dirty.current=snapshot!==latest.current;cache()
   if(!dirty.current)set("Saved")
   else timer.current=setTimeout(sync,20)
  }catch{set("On device");timer.current=setTimeout(sync,6000)}
  finally{busy.current=false}
 }
 function update(d:Data){
  latest.current=d;render(d);dirty.current=true;cache()
  if(!conflict.current)set("Saving")
  clearTimeout(timer.current);timer.current=setTimeout(sync,320)
 }
 useEffect(()=>{
  let stopped=false
  async function load(){
   let local
   try{local=JSON.parse(localStorage.getItem(key)||'null')}catch{}
   try{
    const response=await fetch(path,{cache:"no-store"})
    if(!response.ok)throw Error()
    const remote:any=await response.json()
    if(stopped)return
    if(local?.dirty){
     latest.current=local.data;version.current=local.version;dirty.current=true;set("Saving");sync()
    }else{
     latest.current=remote.data?JSON.parse(remote.data):initial;version.current=remote.version;set("Saved");cache()
    }
   }catch{
    if(stopped)return
    if(!local){set("Offline");return}
    latest.current=local.data;version.current=local.version;dirty.current=local.dirty;set("On device")
    if(dirty.current)sync()
   }
   render(latest.current);enable(true)
  }
  load()
  window.addEventListener('online',sync)
  return ()=>{stopped=true;clearTimeout(timer.current);window.removeEventListener('online',sync)}
 },[])
 function reload(){localStorage.removeItem(key);location.reload()}
 return {data,update,message,ready,reload}
}
