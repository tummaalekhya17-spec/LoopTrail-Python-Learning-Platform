import {clearSessionCookies,go,revokeSessions,safePost} from "../../../local-auth";
export const dynamic="force-dynamic";
export async function POST(req:Request){
 if(!safePost(req))return new Response("Invalid origin",{status:403});
 await revokeSessions(req);
 return go("/?explore=1",clearSessionCookies());
}
