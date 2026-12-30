import bank from "./questions.json";
import type {DebugResult} from "../debugger-engine";
export type Question={id:string;track:string;title:string;difficulty:string;topic:string;lesson:string;prompt:string;solution:string;cases:{input:string[];expected:string}[]};
export const questions=bank as Question[];
export const tracks=[{id:"python",name:"Python technical interview",label:"Mixed Easy, Medium and Hard · original coding questions"},{id:"tcs",name:"TCS-style",label:"Number logic & arrays"},{id:"infosys",name:"Infosys-style",label:"Strings & problem solving"},{id:"wipro",name:"Wipro-style",label:"Arithmetic & collections"},{id:"accenture",name:"Accenture-style",label:"Applied coding logic"}] as const;
export type Check=DebugResult&{passed:number;total:number};
export type Submission={code:string;result:Check;time:number};
export type Session={id:string;track:string;ids:string[];started:number;deadline:number;position:number;drafts:Record<string,string>;submissions:Record<string,Submission>;finished?:number;reason?:"submitted"|"expired"};
export type Saved={session:Session|null;history:Session[];practice:Record<string,Submission>;drafts:Record<string,string>;practiceId?:string};
export const emptySaved:Saved={session:null,history:[],practice:{},drafts:{}};
export const lookup=(id:string)=>questions.find(q=>q.id===id);
export const mockMinutes=30;
export function startMock(track:string,variant:number,now=Date.now()):Session{
 if(track==="python"){const levels=["Easy","Medium","Hard"];const ids=levels.map((difficulty,i)=>{const pool=questions.filter(q=>q.difficulty.toLowerCase()===difficulty.toLowerCase());return pool[(variant+i*3)%pool.length].id});return {id:track+"-"+now,track,ids,started:now,deadline:now+mockMinutes*60000,position:0,drafts:{},submissions:{}}}
 const list=questions.filter(q=>q.track===track);
 if(list.length!==6)throw Error("Invalid track");
 return {id:track+"-"+now,track,ids:[list[variant%2].id,list[2+variant%2].id,list[4+variant%2].id],started:now,deadline:now+mockMinutes*60000,position:0,drafts:{},submissions:{}};
}
export function finishMock(s:Session,now=Date.now()):Session{return {...s,finished:Math.min(now,s.deadline),reason:now>=s.deadline?"expired":"submitted"}}
export function score(s:Session){const solved=s.ids.filter(id=>s.submissions[id]?.result.ok).length;return {solved,total:s.ids.length,percent:Math.round(100*solved/s.ids.length),attempted:s.ids.filter(id=>!!s.submissions[id]).length,seconds:Math.max(0,Math.round(((s.finished??Date.now())-s.started)/1000))}}
export function keepBest(old:Submission|undefined,next:Submission):Submission{return old&&(old.result.ok&&!next.result.ok||old.result.passed>next.result.passed)?old:next}
export function readSaved(key:string):Saved{
 try{const v=JSON.parse(localStorage.getItem(key)||"null") as Saved|null;if(v&&Array.isArray(v.history)&&v.practice&&v.drafts){const valid=(s:Session)=>s&&tracks.some(t=>t.id===s.track)&&Array.isArray(s.ids)&&s.ids.length===3&&s.ids.every(id=>s.track==="python"?!!lookup(id):lookup(id)?.track===s.track)&&Number.isFinite(s.started)&&Number.isFinite(s.deadline)&&s.deadline-s.started===mockMinutes*60000&&s.drafts&&s.submissions&&Number.isInteger(s.position)&&s.position>=0&&s.position<3;return {...v,session:v.session&&valid(v.session)&&!v.session.finished?v.session:null,history:v.history.filter(valid).filter(s=>s.finished).slice(0,20)}}}catch{}
 return {...emptySaved,history:[],practice:{},drafts:{}};
}
export function closeSession(saved:Saved,now=Date.now()):Saved{if(!saved.session)return saved;const report=finishMock(saved.session,now);return {...saved,session:null,history:[report,...saved.history.filter(s=>s.id!==report.id)].slice(0,20)}}
