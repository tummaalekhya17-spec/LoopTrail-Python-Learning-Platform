import {safePost} from "../../local-auth";
import {env} from "cloudflare:workers";
import {getChatGPTUser} from "../../chatgpt-auth";
import dsa from "../../dsa/content.json";
import {questions as placement,tracks} from "../../placement/model";
export const dynamic="force-dynamic";
const response=(x:unknown,status=200)=>Response.json(x,{status,headers:{"Cache-Control":"private, no-store"}});
const scopes=/^(dsa|placement|notebook:[a-zA-Z0-9_-]{1,100}|projects|resume|quiz:topic|quiz:quick)$/;
const record=(v:any)=>v&&typeof v==="object"&&!Array.isArray(v);
const drafts=(v:any,ids:string[])=>record(v)&&Object.entries(v).every(([k,x])=>ids.includes(k)&&typeof x==="string"&&x.length<=8000);
const subs=(v:any,ids:string[])=>record(v)&&Object.entries(v).every(([k,x]:[string,any])=>ids.includes(k)&&record(x)&&typeof x.code==="string"&&x.code.length<=8000&&Number.isFinite(x.time)&&record(x.result)&&typeof x.result.ok==="boolean"&&typeof x.result.message==="string"&&typeof x.result.output==="string"&&Number.isInteger(x.result.passed)&&Number.isInteger(x.result.total)&&x.result.passed>=0&&x.result.passed<=x.result.total&&x.result.total<=4);
function valid(scope:string,v:any){
 if(!record(v))return false;
 if(scope.startsWith("notebook:"))return typeof v.note==="string"&&v.note.length<=10000&&typeof v.marked==="boolean"&&typeof v.title==="string"&&v.title.length<=5000;
 if(scope.startsWith("quiz:"))return Array.isArray(v.history)&&v.history.length<=50&&v.history.every((r:any)=>record(r)&&typeof r.title==="string"&&r.title.length<=200&&Number.isInteger(r.score)&&Number.isInteger(r.total)&&r.score>=0&&r.score<=r.total&&r.total<=100&&Number.isFinite(r.time));
 if(scope==="resume")return typeof v.topic==="string"&&v.topic.length<=80&&Number.isInteger(v.level)&&v.level>=0&&v.level<=2;
 if(scope==="projects")return record(v.done)&&Object.values(v.done).every(x=>typeof x==="boolean")&&Object.keys(v.done).length<=100;
 if(scope==="dsa"){const ids=dsa.questions.map(q=>q.id),topics=dsa.lessons.map(l=>l.id);return drafts(v.drafts,ids)&&subs(v.results,ids)&&Array.isArray(v.read)&&v.read.length<=topics.length&&v.read.every((x:any)=>topics.includes(x))&&topics.includes(v.topic)&&(!v.question||ids.includes(v.question))}
 const ids=placement.map(q=>q.id);
 const session=(s:any)=>record(s)&&typeof s.id==="string"&&tracks.some(t=>t.id===s.track)&&Array.isArray(s.ids)&&s.ids.length===3&&new Set(s.ids).size===3&&s.ids.every((id:any)=>placement.some(q=>q.id===id&&(s.track==="python"||q.track===s.track)))&&Number.isFinite(s.started)&&s.deadline-s.started===1800000&&Number.isInteger(s.position)&&s.position>=0&&s.position<3&&drafts(s.drafts,s.ids)&&subs(s.submissions,s.ids);
 return drafts(v.drafts,ids)&&subs(v.practice,ids)&&Array.isArray(v.history)&&v.history.length<=20&&v.history.every((s:any)=>session(s)&&Number.isFinite(s.finished))&&(v.session===null||session(v.session))&&(!v.practiceId||ids.includes(v.practiceId));
}
export async function GET(req:Request){
 const user=await getChatGPTUser();if(!user)return response({},401);
 const scope=new URL(req.url).searchParams.get("scope")||"";
 if(scope==="notebook:list"){
  const prefix=user.userId+":zone:notebook:";
  const rows=await env.DB!.prepare("SELECT key,data FROM coding_test_progress WHERE user=? AND substr(key,1,?)=?").bind(user.userId,prefix.length,prefix).all<{key:string;data:string}>();
  const items:Record<string,{title:string;note:string;marked:boolean}>={};
  for(const row of rows.results){const id=row.key.slice(prefix.length);try{const value=JSON.parse(row.data);if(/^[a-zA-Z0-9_-]{1,100}$/.test(id)&&valid("notebook:"+id,value))items[id]=value}catch{}}
  return response({items});
 }
 if(!scopes.test(scope))return response({},400);
 const row=await env.DB!.prepare("SELECT data,updated_at FROM coding_test_progress WHERE key=? AND user=?").bind(user.userId+":zone:"+scope,user.userId).first<{data:string;updated_at:number}>();
 return response({revision:row?.updated_at??0,value:row?JSON.parse(row.data):null});
}
export async function POST(req:Request){
 if(!safePost(req))return new Response("Invalid origin",{status:403});
 const user=await getChatGPTUser();if(!user)return response({},401);
 if(req.headers.get("sec-fetch-site")==="cross-site"||!req.headers.get("content-type")?.includes("application/json"))return response({},403);
 let p:any;try{const raw=await req.text();if(raw.length>900000)return response({},413);p=JSON.parse(raw)}catch{return response({},400)}
 if(!p||typeof p.scope!=="string"||!scopes.test(p.scope)||!Number.isSafeInteger(p.revision)||p.revision<0||!valid(p.scope,p.value))return response({},400);
 const key=user.userId+":zone:"+p.scope,stamp=Math.max(Date.now(),p.revision+1);
 const r=await env.DB!.prepare("INSERT INTO coding_test_progress(key,user,data,updated_at) VALUES(?,?,?,?) ON CONFLICT(key) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at WHERE coding_test_progress.user=excluded.user AND coding_test_progress.updated_at=?").bind(key,user.userId,JSON.stringify(p.value),stamp,p.revision).run();
 return r.meta.changes?response({revision:stamp}):response({message:"Account data changed; reload before editing."},409);
}
