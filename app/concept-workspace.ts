import {lessons,type ConceptProgress} from "./concepts";
export type LessonState={draft:string;completed:boolean;started:boolean};
export type WorkspaceProgress={active:number;states:Record<string,LessonState>;revision:number};
export const emptyLesson:LessonState={draft:"",completed:false,started:false};
export function fromLegacy(p:ConceptProgress):WorkspaceProgress{
 const states:Record<string,LessonState>={};
 const completed=Math.max(0,Math.min(p.completed,lessons.length));
 for(let i=0;i<completed;i++)states[lessons[i].id]={draft:"",completed:true,started:true};
 if(completed<lessons.length&&(p.understood||p.draft))states[lessons[completed].id]={draft:p.draft,completed:false,started:true};
 const initial=lessons.findIndex(l=>l.part===1);
 return {active:completed===0&&!p.understood&&!p.draft&&initial>=0?initial:Math.min(completed,lessons.length-1),states,revision:0};
}
export const lessonState=(p:WorkspaceProgress,i:number)=>p.states[lessons[i]?.id]??emptyLesson;
export const countCompleted=(p:WorkspaceProgress|null)=>p?lessons.filter(l=>p.states[l.id]?.completed).length:0;
export const firstRemaining=(p:WorkspaceProgress)=>{const i=lessons.findIndex(l=>!p.states[l.id]?.completed);return i<0?lessons.length-1:i};
