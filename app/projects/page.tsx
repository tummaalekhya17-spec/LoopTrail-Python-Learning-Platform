import {requireLearningUser} from "../chatgpt-auth";
import ProjectView from "./view";
export const dynamic="force-dynamic";
export default async function Projects(){const user=await requireLearningUser("/projects");return <ProjectView name={user.displayName} accountId={user.userId}/>}
