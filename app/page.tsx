import Home from "./home";
import {getChatGPTUser,isGuest} from "./chatgpt-auth";
export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{explore?:string}>}){
 return <Home signedIn={!!await getChatGPTUser()||await isGuest()} hasPlan={false} explore={(await searchParams).explore==="1"}/>;
}
