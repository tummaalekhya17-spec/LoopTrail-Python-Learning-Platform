import {requireLearningUser} from "../chatgpt-auth";
import CodingTests from "../quiz/coding";
export const dynamic="force-dynamic";
export default async function PracticePage({searchParams}:{searchParams:Promise<{view?:string;topic?:string;mode?:string}>}){
 const user=await requireLearningUser("/practice");const p=await searchParams;
 return <CodingTests name={user.displayName} accountId={user.userId} initialTopic={p.topic} initialMode={p.view==="mistakes"||p.view==="history"?"notebook":p.mode} practiceMode/>;
}
