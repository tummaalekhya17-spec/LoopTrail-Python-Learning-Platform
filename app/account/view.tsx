"use client";
import {ShieldCheck,LogOut,BookOpen,UserRound} from "lucide-react";
import StudentShell from "../student-shell";
import type {Plan} from "../learning-plan";
type Profile={name:string;email:string};
export default function AccountView({profile,plan}:{profile:Profile;plan:Plan|null}){
 return <StudentShell active="account" title="Account" name={profile.name}><main className="student-main account-v2"><div className="student-heading"><h1>Your account</h1><p>Manage your learning workspace.</p></div><section className="student-card account-panel"><div className="account-profile-row"><span className="student-avatar"><UserRound size={22}/></span><div><h2>{profile.name}</h2><p>{profile.email}</p></div><ShieldCheck size={22}/></div><div className="account-actions"><a className="student-button" href={plan?"/learn":"/onboarding"}><BookOpen size={17}/>{plan?"Browse Python lessons":"Set up learning plan"}</a>{plan&&<a className="student-secondary" href="/learn?resume=1">Resume learning</a>}<a className="student-secondary" href="/onboarding">Learning preferences</a></div><div className="account-signout"><h2>Sign out</h2><p>Sign out of this device. Saved learning progress stays safe.</p><form method="post" action="/api/session/signout"><button className="student-secondary" type="submit"><LogOut size={17}/> Sign out of LoopTrail</button></form></div></section></main></StudentShell>
}
