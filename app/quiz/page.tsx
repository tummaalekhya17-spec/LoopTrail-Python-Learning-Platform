import {requireLearningUser} from "../chatgpt-auth";
import CodingTests from "./coding";
export const dynamic="force-dynamic";
export default async function QuizPage({searchParams}:{searchParams:Promise<{topic?:string;mode?:string}>}){const user=await requireLearningUser("/quiz");const p=await searchParams;return <CodingTests name={user.displayName} accountId={user.userId} initialTopic={p.topic} initialMode={p.mode}/>}
