import {redirect} from "next/navigation";
import {requireLearningUser} from "../chatgpt-auth";
import {getPlan} from "../plan-server";
import ConceptView from "./view";
export const dynamic="force-dynamic";
export default async function LearnPage({searchParams}:{searchParams:Promise<{resume?:string;lesson?:string}>}){
 const user=await requireLearningUser("/learn");
 const guest=user.userId==="looptrail-guest-preview-v1";const plan=guest?null:await getPlan(user.userId);
 const params=await searchParams;

 return <ConceptView accountId={user.userId} name={user.displayName} resume={params.resume==="1"} initialLesson={params.lesson} language={plan?.preferences.language??"english"}/>;
}
