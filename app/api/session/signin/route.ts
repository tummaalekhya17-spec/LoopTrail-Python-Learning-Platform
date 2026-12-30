import {env} from "cloudflare:workers";
import {randomToken} from "../../../chatgpt-auth";
import {safePost,err,establish,rateLimit,passwordHash,verifyPassword} from "../../../local-auth";
export const dynamic="force-dynamic";
export async function POST(req:Request){
 if(!safePost(req))return new Response("Invalid origin",{status:403});
 const type=req.headers.get("content-type")||"";if(!type.startsWith("application/x-www-form-urlencoded"))return new Response("Invalid form",{status:415});
 if(Number(req.headers.get("content-length")||0)>4096)return new Response("Form too large",{status:413});
 const f=await req.formData().catch(()=>null),mode=f?.get("mode")==="signup"?"signup":"signin",email=String(f?.get("email")||"").trim().toLowerCase(),password=String(f?.get("password")||"");
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||!password||password.length>128)return err(mode,"Enter a valid email and password.");
 try{
 const ip=req.headers.get("cf-connecting-ip")||"unknown";
 if(!await rateLimit("ip:"+ip,40)||!await rateLimit("email:"+email,8))return err(mode,"Too many attempts. Please wait 15 minutes.");
 const account=await env.DB!.prepare("SELECT id,salt,password_hash FROM lt_accounts WHERE email=?").bind(email).first<{id:string;salt:string;password_hash:string}>();
 if(mode==="signup"){
 const name=String(f?.get("name")||"").trim();
 if(name.length<2||name.length>120||password.length<12||password!==f?.get("confirm"))return err(mode,"Enter your name and matching passwords of at least 12 characters.");
 // A repeated signup with the exact existing credentials is a safe retry.
 // Do not overwrite the account, profile, password, or learning progress.
 if(account){
  if(!await verifyPassword(password,account.salt,account.password_hash))return err(mode,"This email already has an account. Use its original password to sign in.");
  return await establish(req,account.id,true);
 }
 const salt=randomToken(),digest=(await passwordHash(password,salt)).toString("hex"),id="lt_"+crypto.randomUUID();
 await env.DB!.prepare("INSERT INTO lt_accounts(id,email,display_name,salt,password_hash,created_at) VALUES(?,?,?,?,?,?)").bind(id,email,name,salt,digest,Date.now()).run();
 return await establish(req,id,true);
 }
 const valid=await verifyPassword(password,account?.salt||"0".repeat(64),account?.password_hash||"0".repeat(64));
 if(!account||!valid)return err(mode,"Email or password is incorrect. Use the same email and password you entered when creating your LoopTrail account.");
 return await establish(req,account.id,f?.get("remember")==="on");
 }catch(e){console.error("LoopTrail authentication operation failed",e instanceof Error?e.name:"unknown");return err(mode,"Could not complete account request. Please try again.");}
}
