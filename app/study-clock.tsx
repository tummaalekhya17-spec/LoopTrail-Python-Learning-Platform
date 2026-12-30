"use client";
import {useEffect} from "react";
export const studyKey=(accountId:string)=>"looptrail-study-v1:"+accountId;
export function readStudy(accountId:string):number[]{
 try{const raw=JSON.parse(localStorage.getItem(studyKey(accountId))||"[]");return Array.isArray(raw)?raw.filter((v:unknown)=>typeof v==="number"&&Number.isFinite(v)):[]}catch{return []}
}
export function useStudyClock(accountId:string,enabled=true){
 useEffect(()=>{if(!enabled)return;let last=Date.now();const activity=()=>{last=Date.now()};const events=["pointerdown","keydown","scroll"];events.forEach(x=>window.addEventListener(x,activity,{passive:true}));
 const timer=setInterval(()=>{if(document.visibilityState!=="visible"||!document.hasFocus()||Date.now()-last>90000)return;try{const bucket=Math.floor(Date.now()/15000)*15000;const prior=readStudy(accountId).filter(t=>t>Date.now()-35*86400000);if(!prior.includes(bucket))localStorage.setItem(studyKey(accountId),JSON.stringify([...prior,bucket]))}catch{}},15000);
 return()=>{clearInterval(timer);events.forEach(x=>window.removeEventListener(x,activity))}},[accountId,enabled]);
}
