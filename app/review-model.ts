import {testTopics,testKey,type TestState} from "./coding-tests";
import {lessons} from "./concepts";
import type {WorkspaceProgress} from "./concept-workspace";
export type PracticeEvent={id:string;questionId:string;time:number;ok:boolean;category:string;code:string;output:string;error:string;legacy?:boolean};
export const positions=new Map(testTopics.flatMap(t=>t.levels.flatMap((qs,level)=>qs.map((q,position)=>[q.id,{topic:t.id,title:t.title,lesson:t.learn,level,position,q}] as const))));
export function validEvent(v:any):v is PracticeEvent{return !!v&&typeof v.id==="string"&&/^[a-zA-Z0-9_-]{1,120}$/.test(v.id)&&positions.has(v.questionId)&&Number.isSafeInteger(v.time)&&v.time>0&&v.time<=Date.now()+300000&&typeof v.ok==="boolean"&&typeof v.category==="string"&&v.category.length<=80&&typeof v.code==="string"&&v.code.length<=8000&&typeof v.output==="string"&&v.output.length<=4000&&typeof v.error==="string"&&v.error.length<=1000&&(v.legacy===undefined||v.legacy===true)}
export const mergeEvents=(...lists:PracticeEvent[][])=>Array.from(new Map(lists.flat().filter(validEvent).map(e=>[e.id,e])).values()).sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id));
export function reviewSchedule(events:PracticeEvent[]){
 const queue=new Map<string,{questionId:string;stage:number;due:number;last:PracticeEvent}>();
 for(const e of mergeEvents(events)){const old=queue.get(e.questionId);if(!e.ok)queue.set(e.questionId,{questionId:e.questionId,stage:0,due:e.time+86400000,last:e});else if(old&&e.time>=old.due){const stage=old.stage+1;if(stage>=3)queue.delete(e.questionId);else queue.set(e.questionId,{questionId:e.questionId,stage,due:e.time+[1,3,7][stage]*86400000,last:e})}}
 return [...queue.values()].sort((a,b)=>a.due-b.due);
}
export function eventStats(events:PracticeEvent[]){
 const data:Record<string,{attempts:number;correct:number;lastOk:boolean;streak:number;time:number}>={};
 for(const e of mergeEvents(events)){if(e.legacy)continue;const old=data[e.questionId];data[e.questionId]={attempts:(old?.attempts||0)+1,correct:(old?.correct||0)+Number(e.ok),lastOk:e.ok,streak:e.ok?0:(old?.streak||0)+1,time:e.time}}return data
}
export function topicAnalytics(events:PracticeEvent[],states:Record<string,TestState>){
 const stats=eventStats(events),categories:Record<string,number>={};for(const e of events)if(!e.ok&&!e.legacy)categories[e.category]=(categories[e.category]||0)+1;
 const rows=testTopics.map(t=>{const ids=t.levels.flat().map(q=>q.id),attempts=ids.reduce((n,id)=>n+(stats[id]?.attempts||0),0),correct=ids.reduce((n,id)=>n+(stats[id]?.correct||0),0),solved=t.levels.reduce((n,_,i)=>n+(states[testKey(t.id,i)]?.passed.length||0),0);return {id:t.id,title:t.title,attempts,correct,solved,accuracy:attempts?Math.round(correct/attempts*100):null};});
 return {rows,categories:Object.entries(categories).sort((a,b)=>b[1]-a[1]),attempts:rows.reduce((n,r)=>n+r.attempts,0),correct:rows.reduce((n,r)=>n+r.correct,0)}
}
// Conservative prerequisite rule: only consecutive fully completed curriculum parts.
export function learnedTopics(p:WorkspaceProgress|null){let through=0;for(let part=1;part<=30;part++){const items=lessons.filter(l=>l.part===part);if(!items.length||!items.every(l=>p?.states[l.id]?.completed))break;through=part}return testTopics.filter(t=>t.part<=through)}
export function mixedQuestions(p:WorkspaceProgress|null,states:Record<string,TestState>,level=0){return learnedTopics(p).map(t=>{const passed=states[testKey(t.id,level)]?.passed||[],position=t.levels[level].findIndex((_,i)=>!passed.includes(i));return {topic:t.id,level,position:position<0?0:position}}).slice(0,10)}
