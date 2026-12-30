import {safePost} from "../../../local-auth";
import {env} from "cloudflare:workers";
import {getChatGPTUser} from "../../../chatgpt-auth";
export const dynamic="force-dynamic";
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(req:Request){
 if(!safePost(req))return new Response("Invalid origin",{status:403});
 if(!await getChatGPTUser())return reply({error:"Sign in first."},401);
 const origin=req.headers.get("origin"),site=req.headers.get("sec-fetch-site");
 if(site==="cross-site"||(origin&&origin!==new URL(req.url).origin&&site!=="same-origin"))return reply({error:"Invalid origin."},403);
 const key=(env as unknown as {OPENAI_API_KEY?:string}).OPENAI_API_KEY;
 if(!key)return reply({error:"Direct AI is not connected."},503);
 try{const form=await req.formData(),file=form.get("audio");if(!(file instanceof File)||file.size>8*1024*1024||!/^audio\/(webm|ogg|mp4|mpeg|wav|x-m4a)/.test(file.type))return reply({error:"Invalid voice recording."},400);
 const input=new FormData();input.append("file",file);input.append("model","gpt-4o-mini-transcribe");
 const result=await fetch("https://api.openai.com/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+key},body:input,signal:AbortSignal.timeout(35000)});
 if(!result.ok)return reply({error:"Voice transcription failed. Your recording is retained."},502);
 const data=await result.json() as {text?:string};return data.text?.trim()?reply({text:data.text.trim()}):reply({error:"No speech detected. Try recording again."},422);
 }catch{return reply({error:"Voice transcription failed. Try again."},502)}
}
