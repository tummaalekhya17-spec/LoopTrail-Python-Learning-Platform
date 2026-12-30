import type {Data} from "../store";
import {topics} from "../material";
export const done=(data:Data,id:string)=>Math.min(topics[id]?.total??0,Math.max(0,(data.tracks[id]?.pos??0)+Number(!!data.tracks[id]?.result?.ok)));
export function metrics(data:Data){
 const all=Object.keys(topics),completed=all.filter(k=>done(data,k)>=topics[k].total).length;
 const solved=new Set(data.history.filter(a=>a.ok).map(a=>a.id+":"+a.q)).size;
 return {completed,total:all.length,solved,attempts:data.history.length,correct:data.history.filter(a=>a.ok).length,accuracy:data.history.length?Math.round(100*data.history.filter(a=>a.ok).length/data.history.length):null};
}
export function dayKey(d:number|Date){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(d));}
export function weekly(data:Data,now=Date.now()){
 return Array.from({length:7},(_,i)=>{const at=now-(6-i)*86400000,key=dayKey(at);return {key,label:new Intl.DateTimeFormat("en-IN",{weekday:"short",timeZone:"Asia/Kolkata"}).format(at),attempts:data.history.filter(a=>dayKey(a.time)===key).length,correct:data.history.filter(a=>a.ok&&dayKey(a.time)===key).length}});
}
export function streak(data:Data,studyDays:string[],now=Date.now()){
 const days=new Set([...data.history.map(a=>dayKey(a.time)),...studyDays]);let offset=days.has(dayKey(now))?0:1,n=0;
 while(days.has(dayKey(now-offset*86400000))){n++;offset++}return n;
}
