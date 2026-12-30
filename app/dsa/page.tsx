import {requireLearningUser} from "../chatgpt-auth";
import DsaView from "./view";
export const dynamic="force-dynamic";
export default async function DsaPage(){const user=await requireLearningUser("/dsa");return <DsaView accountId={user.userId} name={user.displayName}/>}
