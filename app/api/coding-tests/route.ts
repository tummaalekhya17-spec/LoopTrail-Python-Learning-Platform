import {safePost} from "../../local-auth";
import {env} from "cloudflare:workers";
import {getChatGPTUser} from "../../chatgpt-auth";
import {validKey,validState,type TestState} from "../../coding-tests";
export const dynamic="force-dynamic";
const reply=(v:unknown,status=200)=>Response.json(v,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(){
 const user=await getChatGPTUser();if(!user)return reply({},401);
 const rows=await env.DB!.prepare("SELECT key,data FROM coding_test_progress WHERE user=? AND key NOT LIKE ?").bind(user.userId,user.userId+":review:%").all<{key:string;data:string}>();
 const data:Record<string,TestState>={};for(const r of rows.results){const key=r.key.slice(user.userId.length+1);try{const s=JSON.parse(r.data);if(validKey(key)&&validState(s))data[key]=s}catch{}}
 return reply(data);
}
export async function POST(req:Request){
 if(!safePost(req))return new Response("Invalid origin",{status:403});
 const user=await getChatGPTUser();if(!user)return reply({},401);
 if(!req.headers.get("content-type")?.includes("application/json"))return reply({},400);
 let body:any;try{body=await req.json()}catch{return reply({},400)}
 if(!body||typeof body.key!=="string"||!validKey(body.key)||!validState(body.state))return reply({},400);
 const key=user.userId+":"+body.key, next:TestState=body.state;
 const old=await env.DB!.prepare("SELECT data,updated_at FROM coding_test_progress WHERE key=? AND user=?").bind(key,user.userId).first<{data:string;updated_at:number}>();
 if(old){const existing:TestState=JSON.parse(old.data);next.passed=[...new Set([...existing.passed,...next.passed])].sort((a,b)=>a-b)}
 const stamp=Math.max(Date.now(),(old?.updated_at??0)+1);
 const result=await env.DB!.prepare("INSERT INTO coding_test_progress(key,user,data,updated_at) VALUES(?,?,?,?) ON CONFLICT(key) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at WHERE coding_test_progress.updated_at=?").bind(key,user.userId,JSON.stringify(next),stamp,old?.updated_at??0).run();
 return result.meta.changes?reply(next):reply({message:"Progress changed in another tab. Retry saving."},409);
}
