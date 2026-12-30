import PreviewDashboard from "../preview-dashboard";
import {requireLearningUser} from "../chatgpt-auth";
import {getPlan} from "../plan-server";
import Dashboard from "../dashboard/view";
export const dynamic="force-dynamic";
export default async function RoadmapPage(){const user=await requireLearningUser("/roadmap");if(user.userId==="looptrail-guest-preview-v1")return <PreviewDashboard progress={false}/>;return <Dashboard accountId={user.userId} name={user.displayName} plan={await getPlan(user.userId)} initialView="roadmap"/>}
