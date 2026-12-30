"use client";
import {useEffect,useState} from "react";
import {BookOpen,Code2,ClipboardList,MessageCircle,Layers,FolderCode,Briefcase,Settings} from "lucide-react";
import {AccountAnalytics} from "./review-studio";
import StudentShell from "./student-shell";
import {PREVIEW_ID,PREVIEW_NAME} from "./preview-mode";
import {lessons} from "./concepts";
import {countCompleted,type WorkspaceProgress} from "./concept-workspace";
import {testTopics,validState} from "./coding-tests";
import {readAttempts} from "./adaptive-learning";
const options=[
 [BookOpen,"Python lessons","Explore the 30-part curriculum and worked examples.","/learn"],
 [Code2,"Coding practice","Write and run Python in the browser.","/practice"],
 [ClipboardList,"Quizzes & tests","Choose a topic and difficulty.","/quiz"],
 [MessageCircle,"Python Tutor","Ask course-based doubts and debug your code.","/tutor"],
 [Layers,"DSA & problem solving","Study algorithms and solve problems.","/dsa"],
 [FolderCode,"Python projects","Explore guided project activities.","/projects"],
 [Briefcase,"Placement preparation","Try original interview-style coding tests.","/placement"],
 [Settings,"Learning preferences","Choose your experience, language and goals.","/onboarding"],
] as const;
export default function PreviewDashboard({progress=false}:{progress?:boolean}){
 const [state,setState]=useState<WorkspaceProgress|null>(null),[solved,setSolved]=useState(0),[attempts,setAttempts]=useState(0);
 useEffect(()=>{try{setState(JSON.parse(localStorage.getItem("looptrail-unlocked-draft:"+PREVIEW_ID)||"null"));const states=JSON.parse(localStorage.getItem("looptrail-coding-tests:"+PREVIEW_ID)||"{}");setSolved(Object.values(states).filter(validState).reduce((n,v)=>n+v.passed.length,0));setAttempts(Object.keys(readAttempts(PREVIEW_ID)).length)}catch{}},[]);
 const count=countCompleted(state),active=lessons[state?.active??0]??lessons[0];
 return <StudentShell active={progress?"progress":"dashboard"} title={progress?"My Progress":"Dashboard"} name={PREVIEW_NAME} status="Browser only"><main className="student-main clean-dashboard"><div className="student-heading"><h1>{progress?"Your preview progress":"Your Python workspace"}</h1><p>Explore LoopTrail without creating an account. Drafts and completion records are stored only in this browser; existing account data is untouched.</p></div><section className="dash-primary student-card"><div><div className="student-label"><BookOpen size={17}/> {count?"CONTINUE LEARNING":"START LEARNING"}</div><h2>{active.title}</h2><p>{count} of {lessons.length} published lessons completed</p><div className="student-progress"><i style={{width:count/lessons.length*100+"%"}}/></div><div className="dash-actions"><a className="student-button" href="/learn?resume=1">{count?"Resume learning":"Start learning"}</a><a className="student-secondary" href="/learn">Browse syllabus</a></div></div><div className="dash-symbol" aria-hidden="true"><Code2 size={65}/></div></section><div className="dash-summary student-card preview-metrics"><div><strong>{count}/{lessons.length}</strong><small>Lessons completed</small></div><div><strong>{solved}/{testTopics.reduce((n,t)=>n+t.levels.reduce((a,l)=>a+l.length,0),0)}</strong><small>Coding questions solved</small></div><div><strong>{attempts}</strong><small>Questions attempted</small></div></div><h2>{progress?"Keep practicing":"Explore LoopTrail"}</h2><div className="dash-secondary-grid preview-grid">{options.map(([Icon,title,description,href])=><a className="student-card dash-choice preview-tile" href={href} key={href}><div className="dash-icon"><Icon size={23}/></div><h3>{title}</h3><p>{description}</p></a>)}</div>{progress&&<AccountAnalytics accountId={PREVIEW_ID}/>}</main></StudentShell>
}
