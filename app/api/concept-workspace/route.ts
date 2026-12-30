import {safePost} from "../../local-auth";
import {env} from "cloudflare:workers";
import {getChatGPTUser} from "../../chatgpt-auth";
import {initialConcept,lessons} from "../../concepts";
import {fromLegacy,type WorkspaceProgress,type LessonState} from "../../concept-workspace";
export const dynamic="force-dynamic";
const reply=(v:unknown,status=200)=>Response.json(v,{status,headers:{"Cache-Control":"private, no-store"}});
async function read(user:string):Promise<WorkspaceProgress>{
 const row=await env.DB!.prepare("SELECT data,revision FROM concept_workspace WHERE user=?").bind(user).first<{data:string;revision:number}>();
 if(row)return {...JSON.parse(row.data),revision:row.revision};
 const old=await env.DB!.prepare("SELECT completed,understood,draft,revision FROM concept_progress WHERE user=?").bind(user).first<{completed:number;understood:number;draft:string;revision:number}>();
 return fromLegacy(old?{...old,understood:!!old.understood}:initialConcept);
}
export async function GET(){const user=await getChatGPTUser();return user?reply(await read(user.userId)):reply({},401)}
export async function POST(request:Request){
 if(!safePost(request))return new Response("Invalid origin",{status:403});
 const user=await getChatGPTUser();if(!user)return reply({},401);
 if(!request.headers.get("content-type")?.includes("application/json"))return reply({},400);
 let p:any;try{p=await request.json()}catch{return reply({},400)}
 if(!p||!Number.isInteger(p.revision)||!Number.isInteger(p.active)||p.active<0||p.active>=lessons.length||!p.states||typeof p.states!=="object"||Array.isArray(p.states)||Object.keys(p.states).length>lessons.length)return reply({},400);
 const states:Record<string,LessonState>={};
 for(const [id,v] of Object.entries(p.states)){const s=v as LessonState;if(!lessons.some(l=>l.id===id)||!s||typeof s.draft!=="string"||s.draft.length>8000||typeof s.completed!=="boolean"||typeof s.started!=="boolean")return reply({},400);states[id]=s}
 const old=await read(user.userId);if(p.revision!==old.revision)return reply(old,409);
 for(const [id,s] of Object.entries(old.states)){if(s.completed&&!states[id]?.completed)return reply({},400)}
 const next={active:p.active,states,revision:old.revision+1};
 const res=await env.DB!.prepare("INSERT INTO concept_workspace(user,data,revision) VALUES(?,?,?) ON CONFLICT(user) DO UPDATE SET data=excluded.data,revision=excluded.revision WHERE concept_workspace.revision=?").bind(user.userId,JSON.stringify({active:next.active,states}),next.revision,old.revision).run();
 return res.meta.changes?reply(next):reply(await read(user.userId),409);
}
