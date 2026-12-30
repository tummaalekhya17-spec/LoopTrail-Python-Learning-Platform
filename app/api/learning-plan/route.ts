import {safePost} from "../../local-auth";
import {env} from "cloudflare:workers";
import {getChatGPTUser} from "../../chatgpt-auth";
import {getPlan} from "../../plan-server";
import {validatePreferences,diagnosticFor,buildPlan,type Answers} from "../../learning-plan";
export const dynamic="force-dynamic";
const response=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(){const user=await getChatGPTUser();if(!user)return response({},401);return response({plan:await getPlan(user.userId)});}
export async function POST(request:Request){
 if(!safePost(request))return new Response("Invalid origin",{status:403});
 const user=await getChatGPTUser();if(!user)return response({},401);
 let body: {preferences?:unknown;answers?:Record<string,unknown>};try{body=await request.json() as typeof body}catch{return response({error:"Invalid request"},400)}
 if(!body||typeof body!=="object"||!validatePreferences(body.preferences)||typeof body.answers!=="object"||!body.answers)return response({error:"Choose valid preferences."},400);
 const quiz=diagnosticFor(body.preferences.level),answers:Answers={};
 for(const q of quiz){const a=body.answers[q.id];if(typeof a!=="number"||!Number.isInteger(a)||a< -1||a>=q.options.length)return response({error:"Complete every diagnostic question."},400);answers[q.id]=a;}
 const plan=buildPlan(body.preferences,answers);
 await env.DB!.prepare("INSERT INTO learning_preferences(user,data,updated_at) VALUES(?,?,?) ON CONFLICT(user) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at").bind(user.userId,JSON.stringify(plan),plan.updatedAt).run();
 return response({plan});
}
