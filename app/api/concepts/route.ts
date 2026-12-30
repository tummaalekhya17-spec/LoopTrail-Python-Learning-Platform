import {safePost} from "../../local-auth";
import {env} from "cloudflare:workers";
import {getChatGPTUser} from "../../chatgpt-auth";
import {initialConcept,lessons} from "../../concepts";
export const dynamic="force-dynamic";
const reply=(v:unknown,status=200)=>Response.json(v,{status,headers:{"Cache-Control":"private, no-store"}});
async function read(user:string){
 const row=await env.DB!.prepare("SELECT completed,understood,draft,revision FROM concept_progress WHERE user=?").bind(user).first<{completed:number;understood:number;draft:string;revision:number}>();
 return row?{...row,understood:!!row.understood}:initialConcept;
}
export async function GET(){const user=await getChatGPTUser();return user?reply(await read(user.userId)):reply({},401)}
export async function POST(request:Request){
 if(!safePost(request))return new Response("Invalid origin",{status:403});
 const user=await getChatGPTUser();if(!user)return reply({},401);
 if(!request.headers.get("content-type")?.includes("application/json"))return reply({},400);
 let p:any;try{p=await request.json()}catch{return reply({},400)}
 if(!p||typeof p!=="object"||!Number.isInteger(p.revision)||typeof p.draft!=="string"||p.draft.length>8000||typeof p.understood!=="boolean"||!Number.isInteger(p.completed))return reply({},400);
 const old=await read(user.userId);
 if(p.revision!==old.revision)return reply(old,409);
 if(p.completed<old.completed||p.completed>Math.min(old.completed+1,lessons.length)||p.completed===old.completed&&old.understood&&!p.understood||p.completed>old.completed&&(!old.understood||p.understood||p.draft!==""))return reply({},400);
 const next={completed:p.completed,understood:p.understood,draft:p.draft,revision:old.revision+1};
 const res=await env.DB!.prepare("INSERT INTO concept_progress (user,completed,understood,draft,revision) VALUES (?,?,?,?,?) ON CONFLICT(user) DO UPDATE SET completed=excluded.completed,understood=excluded.understood,draft=excluded.draft,revision=excluded.revision WHERE concept_progress.revision=?").bind(user.userId,next.completed,Number(next.understood),next.draft,next.revision,old.revision).run();
 if(!res.meta.changes)return reply(await read(user.userId),409);
 return reply(next);
}
