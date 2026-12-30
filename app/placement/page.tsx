import {requireLearningUser} from "../chatgpt-auth";
import Placement from "./view";
export const dynamic="force-dynamic";
export default async function PlacementPage(){const user=await requireLearningUser("/placement");return <Placement accountId={user.userId} name={user.displayName}/>}
