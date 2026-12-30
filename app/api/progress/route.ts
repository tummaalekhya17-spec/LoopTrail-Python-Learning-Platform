import {safePost} from "../../local-auth";
import {env} from "cloudflare:workers";
import {getChatGPTUser} from "../../chatgpt-auth";
export const dynamic="force-dynamic";
async function id(){return (await getChatGPTUser())?.userId}
const respond=(value:unknown,status=200)=>Response.json(value,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(){
 const user=await id();
 if(!user)return respond({},401);
 const record=await env.DB!.prepare("SELECT version,data FROM progress WHERE user=?").bind(user).first();
 return respond(record??{version:0,data:null});
}
export async function POST(request:Request){
 if(!safePost(request))return new Response("Invalid origin",{status:403});
 const user=await id();
 if(!user)return respond({},401);
 if(!request.headers.get("content-type")?.includes("application/json"))return respond({},400);
 let payload: {version:number,data:string};
 try{payload=await request.json() as {version:number,data:string}}catch{return respond({},400)}
 if(!payload||typeof payload!=="object")return respond({},400);
 const {version,data}=payload;
 if(!Number.isSafeInteger(version)||typeof data!=="string"||data.length>1400000)return respond({},400);
 let state;try{state=JSON.parse(data)}catch{return respond({},400)}
 if(!state||typeof state!=="object")return respond({},400);
 if(!Array.isArray(state.history)||!state.tracks)return respond({},400);
 const db=env.DB!;
 const result=version===0?await db.prepare("INSERT OR IGNORE INTO progress(user,version,data) VALUES(?,1,?)").bind(user,data).run():
 await db.prepare("UPDATE progress SET version=version+1,data=? WHERE user=? AND version=?").bind(data,user,version).run();
 return result.meta.changes===1?respond({version:version+1}):respond({},409);
}
