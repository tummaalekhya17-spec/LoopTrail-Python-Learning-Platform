import {cookie,go,safePost} from "../../../local-auth";
import {getChatGPTUser,GUEST_COOKIES} from "../../../chatgpt-auth";
export const dynamic="force-dynamic";
export async function POST(req:Request){
 if(!safePost(req))return new Response("Invalid origin",{status:403});
 if(await getChatGPTUser())return go("/learn");
 return go("/learn",GUEST_COOKIES.map(name=>cookie(name,"1",365*86400)));
}
