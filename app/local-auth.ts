import {env} from "cloudflare:workers";
import {scrypt,timingSafeEqual} from "node:crypto";
import {Buffer} from "node:buffer";
import {hashToken,randomToken,SESSION_COOKIE,EMBED_SESSION_COOKIE,SESSION_COOKIES,GUEST_COOKIES} from "./chatgpt-auth";
export function safePost(req:Request){const origin=req.headers.get("origin"),site=req.headers.get("sec-fetch-site");return !!origin&&origin===new URL(req.url).origin&&site!=="cross-site";}
export function cookie(name:string,value:string,age:number,remember=true){return name+"="+value+"; Path=/; HttpOnly; Secure; SameSite=None"+(name.startsWith("__Host-")?"; Partitioned":"")+(remember?"; Max-Age="+age:"");}
export function go(path:string,values:string[]=[]){const headers=new Headers({Location:path,"Cache-Control":"no-store"});for(const value of values)headers.append("Set-Cookie",value);return new Response(null,{status:303,headers});}
export function err(mode:string,error:string){return go("/account?entry=1&mode="+mode+"&error="+encodeURIComponent(error));}
export function readCookie(req:Request,name:string){return (req.headers.get("cookie")||"").split(";").map(c=>c.trim()).find(c=>c.startsWith(name+"="))?.slice(name.length+1);}
export function passwordHash(password:string,salt:string):Promise<Buffer>{return new Promise((resolve,reject)=>scrypt(password,Buffer.from(salt,"hex"),32,{N:32768,r:8,p:3,maxmem:64*1024*1024},(error,key)=>error?reject(error):resolve(key)));}
export async function verifyPassword(password:string,salt:string,digest:string){const actual=await passwordHash(password,salt),expected=Buffer.from(digest,"hex");return actual.length===expected.length&&timingSafeEqual(actual,expected);}
export async function rateLimit(key:string,limit:number){
 const now=Date.now(),window=15*60*1000,hash=await hashToken(key);
 const row=await env.DB!.prepare("INSERT INTO lt_auth_limits(key,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN expires_at<=? THEN 1 ELSE attempts+1 END,expires_at=CASE WHEN expires_at<=? THEN excluded.expires_at ELSE expires_at END RETURNING attempts").bind(hash,now+window,now,now).first<{attempts:number}>();
 return !!row&&row.attempts<=limit;
}
export async function revokeSessions(req:Request){
 const tokens=new Set(SESSION_COOKIES.map(name=>readCookie(req,name)).filter((t):t is string=>!!t&&/^[a-f0-9]{64}$/.test(t)));
 for(const token of tokens)await env.DB!.prepare("DELETE FROM lt_sessions WHERE token_hash=?").bind(await hashToken(token)).run();
}
export async function establish(req:Request,userId:string,remember:boolean){
 const token=randomToken(),lifetime=remember?30*86400:86400;
 await revokeSessions(req);
 await env.DB!.prepare("INSERT INTO lt_sessions(token_hash,user_id,expires_at) VALUES(?,?,?)").bind(await hashToken(token),userId,Date.now()+lifetime*1000).run();
 return go("/account?entry=1&authenticated=1",[cookie(SESSION_COOKIE,token,lifetime,remember),cookie(EMBED_SESSION_COOKIE,token,lifetime,remember),...GUEST_COOKIES.map(name=>cookie(name,"",0))]);
}
export function clearSessionCookies(){return [...SESSION_COOKIES,...GUEST_COOKIES].map(name=>cookie(name,"",0));}
