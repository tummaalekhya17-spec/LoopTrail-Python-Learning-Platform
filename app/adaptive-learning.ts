import {testTopics,testKey,levelNames,type TestState} from "./coding-tests";
export type AttemptStat={attempts:number;correct:number;lastOk:boolean;streak:number;time:number};
export type AttemptStats=Record<string,AttemptStat>;
const storageKey=(id:string)=>"lt-adaptive:v1:"+id;
export function readAttempts(id:string):AttemptStats{try{const raw=JSON.parse(localStorage.getItem(storageKey(id))||"{}");return Object.fromEntries(Object.entries(raw).filter(([,v])=>{const a=v as AttemptStat;return a&&Number.isInteger(a.attempts)&&a.attempts>0&&Number.isInteger(a.correct)&&a.correct>=0&&a.correct<=a.attempts&&typeof a.lastOk==="boolean"&&Number.isFinite(a.streak)&&Number.isFinite(a.time)})) as AttemptStats}catch{return {}}}
export function recordAttempt(id:string,questionId:string,ok:boolean):AttemptStats{
 const all=readAttempts(id),old=all[questionId];all[questionId]={attempts:(old?.attempts??0)+1,correct:(old?.correct??0)+(ok?1:0),lastOk:ok,streak:ok?0:(old?.streak??0)+1,time:Date.now()};
 try{localStorage.setItem(storageKey(id),JSON.stringify(all))}catch{}return all;
}
export type Recommendation={topic:string;title:string;level:number;position:number;reason:string;action:"Review mistake"|"Continue practice"|"Start practice"|"Review topic";solved:number;attempts:number;accuracy:number|null};
export function recommend(states:Record<string,TestState>,stats:AttemptStats,onlyTopic?:string):Recommendation[]{
 const items=testTopics.filter(t=>!onlyTopic||t.id===onlyTopic).map((t,order)=>{
 const levels=t.levels.map((questions,l)=>{const passed=new Set(states[testKey(t.id,l)]?.passed||[]);return {questions,l,passed}});
 const rows=levels.flatMap(({questions,l,passed})=>questions.map((q,i)=>({q,l,i,passed:passed.has(i),stat:stats[q.id]})));
 const solved=rows.filter(r=>r.passed).length,attempts=rows.reduce((n,r)=>n+(r.stat?.attempts||0),0),correct=rows.reduce((n,r)=>n+(r.stat?.correct||0),0);
 const pending=rows.filter(r=>!r.passed&&r.stat&&!r.stat.lastOk).sort((a,b)=>b.stat!.streak-a.stat!.streak||b.stat!.time-a.stat!.time);
 const incomplete=levels.find(l=>l.passed.size<l.questions.length);
 const saved=incomplete?states[testKey(t.id,incomplete.l)]?.position:undefined;
 const next=incomplete?(saved!==undefined&&!incomplete.passed.has(saved)&&saved<incomplete.questions.length?saved:incomplete.questions.findIndex((_,i)=>!incomplete.passed.has(i))):0;
 const failed=pending[0];
 const level=failed?.l??incomplete?.l??2,position=failed?.i??Math.max(0,next);
 const action=failed?"Review mistake":solved===rows.length?"Review topic":attempts||solved?"Continue practice":"Start practice";
 const reason=failed?(failed.stat!.streak>=2?"Repeated incorrect submissions. Review the concept, then retry this question.":"Your last submission for this unsolved question was incorrect. Retry with debugger feedback."):solved===rows.length?"All questions in this topic are solved. Optional revision.":incomplete&&incomplete.l>0?"Previous difficulty levels are complete. Try "+levelNames[level]+".":solved||attempts?"Continue with an unsolved question at your earliest incomplete difficulty.":"No submissions yet. Begin with Easy and review the related lesson first.";
 return {topic:t.id,title:t.title,level,position,reason,action,solved,attempts,accuracy:attempts?Math.round(100*correct/attempts):null,rank:failed?0:solved===rows.length?3:attempts||solved?1:2,streak:failed?.stat?.streak??0,time:failed?.stat?.time??0,order} as Recommendation&{rank:number;streak:number;time:number;order:number};
 });
 return items.sort((a,b)=>a.rank-b.rank||b.streak-a.streak||b.time-a.time||a.order-b.order);
}
