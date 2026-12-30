import {env} from "cloudflare:workers";
import type {Plan} from "./learning-plan";
export async function getPlan(userId:string):Promise<Plan|null>{
 const row=await env.DB!.prepare("SELECT data FROM learning_preferences WHERE user=?").bind(userId).first<{data:string}>();
 if(!row)return null;
 try{return JSON.parse(row.data) as Plan}catch{return null}
}
