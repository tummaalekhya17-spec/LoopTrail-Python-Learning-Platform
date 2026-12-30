import {requireChatGPTUser} from "../chatgpt-auth";
import {getPlan} from "../plan-server";
import Onboarding from "./view";
export const dynamic="force-dynamic";
export default async function OnboardingPage(){
 const user=await requireChatGPTUser("/onboarding");
 return <Onboarding existing={await getPlan(user.userId)} name={user.displayName.split(/\s|@/)[0]}/>;
}
