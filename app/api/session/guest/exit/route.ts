import {cookie,go,safePost} from "../../../../local-auth";
import {GUEST_COOKIES} from "../../../../chatgpt-auth";
export const dynamic="force-dynamic";
export async function POST(req:Request){
 if(!safePost(req))return new Response("Invalid origin",{status:403});
 return go("/?explore=1",GUEST_COOKIES.map(name=>cookie(name,"",0)));
}
