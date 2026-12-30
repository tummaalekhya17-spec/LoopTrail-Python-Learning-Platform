// Compatibility module for existing learning routes. No ChatGPT identity is used.
import {env} from "cloudflare:workers";
import {cookies} from "next/headers";
import {redirect} from "next/navigation";
export type ChatGPTUser={userId:string;displayName:string;email:string;fullName:string|null};
export const SESSION_COOKIE="lt_session";
export const EMBED_SESSION_COOKIE="__Host-lt_session_embed";
export const SESSION_COOKIES=[EMBED_SESSION_COOKIE,SESSION_COOKIE] as const;
export function randomToken(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,"0")).join("");}
export async function hashToken(token:string){return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token))),v=>v.toString(16).padStart(2,"0")).join("");}
export async function getChatGPTUser():Promise<ChatGPTUser|null>{
 const jar=await cookies();
 // CHIPS supports embedded Sites even when ordinary third-party cookies are blocked.
 // Accept the previous cookie too so existing valid sessions keep working.
 for(const name of SESSION_COOKIES){
  const token=jar.get(name)?.value;
  if(!token||!/^[a-f0-9]{64}$/.test(token))continue;
  const row=await env.DB!.prepare("SELECT a.id AS user_id,a.email,a.display_name FROM lt_sessions s JOIN lt_accounts a ON a.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?").bind(await hashToken(token),Date.now()).first<{user_id:string;email:string;display_name:string}>();
  if(row)return {userId:row.user_id,email:row.email,displayName:row.display_name,fullName:row.display_name};
 }
 return null;
}
export const GUEST_COOKIES=["__Host-lt_guest_embed","lt_guest"] as const;
export async function isGuest(){const jar=await cookies();return GUEST_COOKIES.some(n=>jar.get(n)?.value==="1");}
export async function requireLearningUser(returnTo:string):Promise<ChatGPTUser>{
 const user=await getChatGPTUser();if(user)return user;
 if(await isGuest())return {userId:"looptrail-guest-preview-v1",displayName:"Guest learner",email:"",fullName:null};
 redirect("/account?entry=1");
}
export async function requireChatGPTUser(returnTo:string){const user=await getChatGPTUser();if(user)return user;redirect("/guest?restricted="+encodeURIComponent(returnTo));}
export function chatGPTSignInPath(_returnTo:string){return "/account?entry=1";}
