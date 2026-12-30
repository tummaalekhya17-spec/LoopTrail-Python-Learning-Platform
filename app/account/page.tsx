import {redirect} from "next/navigation";
import {getChatGPTUser,isGuest} from "../chatgpt-auth";
import {getPlan} from "../plan-server";
import WelcomeEntry from "./entry";
import AccountView from "./view";
export const dynamic="force-dynamic";
export default async function AccountPage({searchParams}:{searchParams:Promise<{from?:string;entry?:string;error?:string;mode?:string;authenticated?:string}>}){
 const p=await searchParams,u=await getChatGPTUser(),profile=u?{name:u.displayName,email:u.email}:null,plan=u?await getPlan(u.userId):null;
 if(p.authenticated==="1"){
  if(u)redirect("/learn");
  return <WelcomeEntry profile={null} plan={null} mode="signin" error="Your account request succeeded, but your browser did not retain the sign-in session. Open LoopTrail in a separate tab and sign in with the same email and password." sessionBlocked/>;
 }
 if(p.entry==="1"&&u)redirect("/learn");
 if(p.entry==="1"||!u)return <WelcomeEntry profile={profile} plan={plan} mode={p.mode} error={p.error} signedOut={p.from==="signout"} guest={!u&&await isGuest()}/>;
 return <AccountView profile={profile!} plan={plan}/>;
}
