"use client";
import {useZoneSync} from "../zone-sync";
import {useEffect,useMemo,useState} from "react";
import {testTopics,levelNames,type CodingQuestion} from "../coding-tests";
import {QuizProgress,QuizOption,QuizFeedback} from "./quiz-ui";
function options(q:CodingQuestion){
 const correct=q.cases[0].expected;
 const variants=[correct.split("\n").reverse().join("\n"),correct.replace(/-?\d+(?:\.\d+)?/,v=>String(Number(v)+1)),correct==="True"?"False":correct==="False"?"True":correct.toUpperCase(),correct.split("\n")[0],"The program raises an error","","None","0"];
 // Keep displayed choices distinct, including empty-output aliases.
 const values=[correct,...new Set(variants.filter(v=>v!==correct&&(v||"(No output)")!==(correct||"(No output)")))].slice(0,4);
 const shift=Array.from(q.id).reduce((n,c)=>n+c.charCodeAt(0),0)%values.length;
 return values.slice(shift).concat(values.slice(0,shift));
}
function explain(answer:string,expected:string){
 if(answer===expected)return "Your prediction matches the verified output exactly.";
 if(answer==="The program raises an error")return "This example runs successfully for the sample input. Read each statement in order and compare the expected output below.";
 if(!answer)return "The program produces output. Follow the print statements in the order they execute.";
 const actualLines=answer.split("\n"),expectedLines=expected.split("\n");
 const diff=expectedLines.findIndex((line,i)=>line!==actualLines[i]);
 if(diff>=0)return "The first difference is at output line "+(diff+1)+". The expected line is shown below; trace the expression or loop iteration that produces it.";
 if(actualLines.length!==expectedLines.length)return "The number of printed lines is different. Trace how many times each print statement executes.";
 return "Compare the order, values and formatting with the verified output.";
}
export default function TopicQuiz({accountId}:{accountId:string}){
 const [topic,setTopic]=useState(testTopics[0].id),[level,setLevel]=useState(0),[started,setStarted]=useState(false),[index,setIndex]=useState(0),[answers,setAnswers]=useState<Record<number,string>>({}),[checked,setChecked]=useState(false),[finished,setFinished]=useState(false),[query,setQuery]=useState("");
 const t=testTopics.find(t=>t.id===topic)!,qs=t.levels[level],q=qs[index],score=qs.filter((q,i)=>answers[i]===q.cases[0].expected).length;
 const opts=useMemo(()=>options(q),[q]);
 type History={history:{title:string;score:number;total:number;time:number}[]};
 const [history,setHistory]=useState<History>({history:[]}),[historyReady,setHistoryReady]=useState(false);
 const sync=useZoneSync<History>("quiz:topic","lt-quiz-topic:"+accountId);
 useEffect(()=>{sync.load({history:[]}).then(v=>{setHistory(v);setHistoryReady(true)})},[accountId]);
 function saveResult(){const next={history:[{title:t.title+" · "+levelNames[level],score,total:qs.length,time:Date.now()},...history.history].slice(0,50)};setHistory(next);sync.save(next)}
 function start(){setIndex(0);setAnswers({});setChecked(false);setFinished(false);setStarted(true)}
 function next(){if(index===qs.length-1){setFinished(true);saveResult()}else{setIndex(index+1);setChecked(false)}}
 return <section className="student-card topic-quiz quiz-surface"><p className="student-muted">{historyReady?sync.status:"Loading quiz history…"}{history.history[0]&&" · Last score "+history.history[0].score+"/"+history.history[0].total}</p>
 {!started?<><h2>Topic quizzes</h2><p>Predict the output of Python programs, one question at a time.</p><label className="student-label">Choose a topic</label><div className="test-filters"><input aria-label="Find quiz topic" placeholder="Search topics…" value={query} onChange={e=>setQuery(e.target.value)}/><select value={topic} onChange={e=>setTopic(e.target.value)} aria-label="Quiz topic">{testTopics.filter(x=>x.id===topic||x.title.toLowerCase().includes(query.toLowerCase())).map(x=><option value={x.id} key={x.id}>Part {x.part} · {x.title}</option>)}</select></div><div className="test-levels">{levelNames.map((name,i)=><button key={name} aria-pressed={i===level} className={"student-secondary "+(i===level?"quiz-selected":"")} onClick={()=>setLevel(i)}>{name} · 10 questions</button>)}</div><button className="student-button" onClick={start}>Start quiz</button></>:finished?<><h2>Quiz complete</h2><p>{t.title} · {levelNames[level]}</p><div className="test-result-count">{score}/{qs.length} correct</div><h3>Review your answers</h3>{qs.map((item,i)=><details className="quiz-review" key={item.id}><summary><span className={answers[i]===item.cases[0].expected?"quiz-review-correct":"quiz-review-incorrect"}>{answers[i]===item.cases[0].expected?"Correct":"Review"}</span> Question {i+1}</summary><pre className="quiz-code">{item.solution}</pre><p>{explain(answers[i],item.cases[0].expected)}</p><h4>Correct output</h4><pre className="test-expected">{item.cases[0].expected||"(No output)"}</pre><h4>Your answer</h4><pre className="quiz-code">{answers[i]||"(No output)"}</pre></details>)}<div className="quiz-actions"><button className="student-button" onClick={()=>setStarted(false)}>Choose another quiz</button><a className="student-secondary" href={"/learn?lesson="+encodeURIComponent(t.learn)}>Review lesson</a></div></>:<><QuizProgress index={index} total={qs.length} label={t.title+" · "+levelNames[level]} onExit={()=>setStarted(false)}/><h2 className="quiz-prompt">What will this program print?</h2><pre className="quiz-code">{q.solution}</pre>{q.cases[0].input.length>0&&<><h3 className="quiz-label">Sample input</h3><pre className="quiz-code">{q.cases[0].input.join("\n")}</pre></>}<h3 className="quiz-label">Select one answer</h3><div className="quiz-options">{opts.map((v,i)=><QuizOption key={v} index={i} selected={answers[index]===v} checked={checked} correct={v===q.cases[0].expected} onClick={()=>setAnswers(a=>({...a,[index]:v}))}><span className="quiz-output-choice">{v||"(No output)"}</span></QuizOption>)}</div>{checked&&<QuizFeedback correct={answers[index]===q.cases[0].expected}><p>{explain(answers[index],q.cases[0].expected)}</p><h4>Verified output</h4><pre className="test-expected">{q.cases[0].expected||"(No output)"}</pre></QuizFeedback>}<button className="student-button quiz-next" disabled={answers[index]===undefined} onClick={()=>checked?next():setChecked(true)}>{checked?(index===qs.length-1?"See results":"Next question"):"Check answer"}</button></>}
 </section>
}
