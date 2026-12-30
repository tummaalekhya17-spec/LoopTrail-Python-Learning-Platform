"use client";
import {CheckCircle2,XCircle} from "lucide-react";
export function QuizProgress({index,total,label,onExit}:{index:number;total:number;label:string;onExit:()=>void}){
 return <div className="quiz-progress-head"><div className="quiz-question-head"><div><span className="quiz-kicker">{label}</span><strong>Question {index+1} of {total}</strong></div><button className="student-secondary" onClick={onExit}>Choose quiz</button></div><div className="quiz-progress-track" role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index+1}><i style={{width:(index+1)/total*100+"%"}}/></div></div>
}
export function QuizOption({index,selected,checked,correct,onClick,children}:{index:number;selected:boolean;checked:boolean;correct:boolean;onClick:()=>void;children:React.ReactNode}){
 const state=checked&&correct?"correct":checked&&selected?"incorrect":selected?"selected":"";
 return <button className={"quiz-answer "+state} aria-pressed={selected} disabled={checked} onClick={onClick}><span className="quiz-letter">{String.fromCharCode(65+index)}</span><span className="quiz-answer-text">{children}</span>{checked&&correct?<CheckCircle2 size={21}/>:checked&&selected?<XCircle size={21}/>:<span className="quiz-radio" aria-hidden="true"/>}</button>
}
export function QuizFeedback({correct,children}:{correct:boolean;children:React.ReactNode}){
 return <div role="status" className={"quiz-feedback "+(correct?"correct":"incorrect")}><div>{correct?<CheckCircle2 size={21}/>:<XCircle size={21}/>}<strong>{correct?"Correct!":"Not quite right"}</strong></div>{children}</div>
}
