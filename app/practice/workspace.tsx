"use client"
import IntelligentDebugger from "../intelligent-debugger";
import PythonVisualizer from "../python-visualizer";
import {useState,useRef,useEffect} from "react"
import StudentShell from "../student-shell";
import TutorPanel from "../tutor-panel";
import {useStudyClock} from "../study-clock";
import {topics, type Task} from "../material"
import {label,levels,goals,times,languages,type Plan} from "../learning-plan";
import {useProgress,type Attempt,type Result,type Track} from "../store"
import {LayoutGrid,CodeXml,History,CloudCheck,CloudOff,Play,ChevronDown,ChevronRight,Check,BookOpen,Flag,LockKeyhole,CheckCircle2,Repeat2,RefreshCw,Pause,FastForward,CornerDownRight,Braces,Layers3,Workflow,WrapText,Star,Hash,Calculator,Terminal,X,RotateCcw,AlertCircle,Copy,Cloud,CalendarDays,Square} from 'lucide-react'
const pictos:any={for:Repeat2,while:RefreshCw,break:Square,continue:FastForward,pass:CornerDownRight,mastery:Braces,nf:Layers3,nw:Layers3,mixed:Workflow,end:WrapText,star:Star,number:Hash,counter:Calculator}
const colors:Record<string,string>={for:'purple',while:'blue',break:'rose',continue:'orange',pass:'teal',mastery:'purple',nf:'blue',nw:'teal',mixed:'purple',end:'blue',star:'orange',number:'purple',counter:'gray'}
function Icon({id}:{id:string}){const I=pictos[id];return <span className={'topicIcon '+colors[id]}><I size={19} strokeWidth={2.3} fill={id==="break"?"currentColor":"none"}/></span>}
function Snippet({value,label="Expected output"}:{value:string,label?:string}){
 return <div className="snippet"><h4>{label}</h4><pre>{value||"No output"}</pre></div>
}
function Code({value}:{value:string}){
 const [copied,set]=useState(false)
 return <div className="sample"><pre>{value}</pre><button className="copy" title="Copy code" aria-label="Copy code" onClick={async()=>{try{await navigator.clipboard.writeText(value);set(true);setTimeout(()=>set(false),1600)}catch{}}}>{copied?<Check size={17}/>:<Copy size={17}/>}</button></div>
}
function Feedback({result,task}:{result:Result,task:Task}){
 return <div className={"review "+(result.ok?"success":"error")} aria-live="polite">
 <h3>{result.ok?<CheckCircle2/>:<AlertCircle/>}{result.ok?"Correct!":"Try again"}</h3><p>{result.message}</p>
 {!result.ok&&<><div className="outputs"><Snippet label="Your output" value={result.output}/><Snippet value={task.expected}/></div>
 <details><summary>Show verified correction</summary><p>{task.explain}</p><Code value={task.ref}/></details></>}
 {result.ok&&<Snippet label="Verified output" value={task.expected}/>}
 </div>
}
function statusLine(value:string){return <span className={"badge "+value.split(" ")[0]}>{value==="Completed"?<Check size={14} strokeWidth={3}/>:value==="Locked"?<LockKeyhole size={13}/>:value==="Paused"?<Pause size={12} fill="currentColor"/>:<Play size={11} fill="currentColor"/>}{value}</span>}
function level(id:string,p:number){return id==="nw"&&p>=10?3:topics[id].level}
function readable(t:number){return new Date(t).toLocaleString('en-IN',{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}
const imported=[
 ["star","Star patterns completed","12/12 · 8 independently, 4 with guidance","24 Dec 2026"],
 ["end","Learned the end parameter","Lesson completed","24 Dec 2026"],
 ["mixed","Mixed nested loops completed","Level 3 · 15/15 questions","24 Dec 2026"],
 ["nw","Nested while loops paused","Level 2 · Last answer at Q7","23 Dec 2026"],
 ["nf","Nested for loops paused","Level 3 · Last answer at Q12","23 Dec 2026"],
 ["mastery","Loop control mastery paused","Level 2 · 6/10 questions","23 Dec 2026"],
 ["break","Break, continue and pass","Advanced mixed set · 10/10","23 Dec 2026"],
 ["while","While loops completed","3 levels · 30/30 questions","Earlier practice"],
 ["for","For loops completed","3 levels · 30/30 questions","Earlier practice"]
]
type Popup={id:string,attempt?:Attempt}
export default function Workspace({accountId,displayName,plan,requestedView}:{accountId:string,displayName:string,plan:Plan|null,requestedView?:string}){
 const {data,update,message,ready,reload}=useProgress(accountId)
 const [view,setView]=useState(requestedView==="history"||requestedView==="mistakes"?"History":requestedView==="resume"?"Practice":"Overview"),[filter,setFilter]=useState("All topics"),[modal,show]=useState<Popup|null>(null),[working,run]=useState(false),[issue,warn]=useState(""),[historyFilter,setHF]=useState(requestedView==="mistakes"?"Try again":"All activity")
 useStudyClock(accountId,ready&&view==="Practice");
 const requested=useRef(false);
 const dialog=useRef<HTMLDialogElement>(null),editor=useRef<HTMLTextAreaElement>(null),feedback=useRef<HTMLDivElement>(null)
 const id=data.active,t=topics[id],track=data.tracks[id],q=track.pos+1,task=t.tasks[track.pos-t.start],lesson=task?.lesson&&!track.taught?task.lesson:null
 const ids=Object.keys(topics)
 function done(key:string){let v=data.tracks[key];return v.pos+Number(!!v.result?.ok)}
 function status(key:string){
  if(done(key)===topics[key].total)return "Completed"

  if(key===id||done(key)>0)return "In progress"
  return "Not started"
 }
 const complete=ids.filter(k=>status(k)==="Completed").length
 const total=ids.length
 function go(name:string){if(name==="Practice"&&!task){let next=ids.find(k=>done(k)<topics[k].total&&topics[k].tasks[data.tracks[k].pos-topics[k].start]);if(next){update({...data,active:next})}else name="History"}setView(name);show(null);warn("");window.scrollTo(0,0)}
 function open(key:string){if(working)return;update({...data,active:key});setView("Practice");show(null);warn("");window.scrollTo(0,0)}
 function patch(fields:Partial<Track>,attempt?:Attempt){
  update({...data,tracks:{...data.tracks,[id]:{...track,...fields}},history:attempt?[attempt,...data.history]:data.history})
 }
 function advance(){
  if(!track.result?.ok)return
  if(q<t.total){patch({pos:q,taught:false,code:"",result:undefined});go("Practice")}
  else{
   const next=["number","counter","mastery","nf","nw"].find(k=>done(k)<topics[k].total)
   if(next)open(next);else go("Overview")
  }
 }
 const finished=complete===total
 const cta=finished?"Review history":"Continue from where I left off"
 const action=()=>go(finished?"History":"Practice")
 useEffect(()=>{if(modal)dialog.current?.showModal();else dialog.current?.close()},[modal])
 useEffect(()=>{if(!ready||requested.current)return;requested.current=true;if(requestedView==="resume")go(finished?"History":"Practice");if(requestedView==="history")go("History");if(requestedView==="mistakes"){setHF("Try again");go("History")}},[ready])
 function submit(){
  if(working||!track.code.trim()||!task||lesson||track.result?.ok)return
  run(true);warn("")
  const worker=new Worker('/runner.js')
  const timer=setTimeout(()=>finish(),35000)
  function finish(result?:Result){
   clearTimeout(timer);worker.terminate();run(false)
   if(!result){warn("Python could not start or took too long. Check your connection and your loop, then submit again.");return}
   patch({result},{...result,code:track.code,time:Date.now(),id,q,level:level(id,track.pos)})

  }
  worker.onerror=()=>finish()
  worker.onmessage=e=>finish(e.data.error?undefined:e.data)
  worker.postMessage({code:track.code,rule:task.rule,expected:task.expected,ref:task.ref})
 }
 function events(short=false){
  const list:({item:Popup,title:string,detail:string,date:string,pass:boolean})[]=data.history.filter(a=>short||historyFilter==="All activity"||historyFilter===(a.ok?"Correct":"Try again")).map(a=>({item:{id:a.id,attempt:a},title:topics[a.id].name+" · Q"+a.q,detail:"Level "+a.level+" · "+(a.ok?"Correct":"Try again"),date:readable(a.time),pass:a.ok}))
  if(short||historyFilter==="All activity")list.push(...imported.map(([k,title,detail,date])=>({item:{id:k},title,detail,date,pass:true})))
  return <div className={short?"recent":"allEvents"}>{list.length===0&&<p>No submissions match this filter yet.</p>}{list.slice(0,short?3:list.length).map(({item,title,detail,date,pass},i)=><button key={i} className="event" onClick={()=>show(item)}>
   {short?<span className={"mini "+(pass?'':'retry')}>{pass?<Check size={13} strokeWidth={3}/>:<RotateCcw size={14}/>}</span>:<Icon id={item.id}/>}
   <span className="eventText"><strong>{title}</strong><small>{detail}</small>{short&&<time>{date}</time>}</span>{!short&&<><time>{date}</time><ChevronRight size={17}/></>}
  </button>)}</div>
 }
 function topicModal({id:k,attempt:a}:Popup){
  const topic=topics[k],pos=data.tracks[k].pos,locked=false
  if(a){const old=topic.tasks[a.q-1-topic.start];return <><div className="sub">{topic.name} · Level {a.level} · Question {a.q}</div><h2>{old.title}</h2><p>{old.ask}</p><h4>Your submission</h4><Code value={a.code}/><Feedback result={a} task={old}/></>}
  return <><Icon id={k}/><h2>{topic.name}</h2>{statusLine(status(k))}
  {locked?<p>This topic includes a worked example and practice.</p>:<>
   <p>Level {level(k,pos)} · {done(k)} of {topic.total} {k==="end"?"lessons":"questions"}</p>
   <p>{topic.info}</p><Code value={topic.example}/><Snippet label="Example output" value={topic.out}/>
   {status(k)!=="Completed"&&<button className="primary" disabled={!ready||working} onClick={()=>open(k)}><Play size={16} fill="currentColor"/>Resume question {pos+1}</button>}
   {["break","continue","pass"].includes(k)&&status("mastery")!=="Completed"&&<button className="primary" disabled={!ready||working} onClick={()=>open("mastery")}>Resume mastery · Q{data.tracks.mastery.pos+1}</button>}
   {status(k)==="Completed"&&data.tracks[k].result?.ok&&<button className="secondary" onClick={()=>go("History")}>View submissions</button>}
  </>}</>
 }
 const currentLevel=level(id,track.pos)
 return <StudentShell active={view==="History"?"progress":"practice"} title={view==="History"?(historyFilter==="Try again"?"Incorrect submissions":"Practice history"):"Coding Practice"} name={displayName} status={message} codingMode={view==="Practice"&&!!task&&!lesson}><main className={"student-main practice-v2 "+(view==="Practice"?"practice-focused":"")}> {message==="Sync conflict"&&<div className="notice">A newer session is saved. Copy any unsaved code before loading that session. <button onClick={reload}>Load saved session</button></div>}
 {message==="On device"&&<div className="notice">Progress is saved on this device. Sync will retry when connected.</div>}
 {message==="Offline"&&<div className="notice">Couldn’t load your progress. <button onClick={()=>location.reload()}>Retry</button></div>}
 {view==="Overview"&&<>
 <div className="student-heading"><h1>Coding Practice</h1><p>Choose a topic, solve one question, and verify your output.</p></div>
 <section className="practice-resume student-card"><div><span className="student-label">YOUR SAVED QUESTION</span><h2>{finished?"Practice complete":t.name}</h2><p>{finished?"Review your previous answers.":"Level "+currentLevel+" · Question "+q+" of "+t.total}</p><div className="student-progress"><i style={{width:done(id)/t.total*100+"%"}}/></div><small>{done(id)}/{t.total} questions completed</small></div><button disabled={!ready||working} onClick={action} className="student-button">{cta}</button></section>
 <div className="practice-title-row"><h2>Practice topics</h2><label className="select"><select aria-label="Filter topics" value={filter} onChange={e=>setFilter(e.target.value)}>{["All topics","Completed","In progress","Not started"].map(k=><option key={k}>{k}</option>)}</select><ChevronDown size={15}/></label></div>
 <div className="practice-topic-grid">{ids.filter(k=>filter==="All topics"||status(k)===filter).map(k=>{const l=topics[k],s=status(k),v=done(k),lv=level(k,data.tracks[k].pos);return <button className="practice-topic" disabled={!ready} key={k} onClick={()=>show({id:k})}><div><Icon id={k}/><span className={"practice-state "+(s==="Completed"?"complete":"")}>{s}</span></div><h3>{l.name}</h3><p>Level {lv} · {v}/{l.total}</p><div className="student-progress"><i style={{width:v/l.total*100+"%"}}/></div></button>})}</div>
 {!ids.some(k=>filter==="All topics"||status(k)===filter)&&<p>No topics in this group.</p>}
 <div className="practice-bottom-links"><a className="student-secondary" href="/guest">Guest practice</a><a className="student-secondary" href="/practice?view=history">Practice history</a><a className="student-secondary" href="/learn">Learn concepts</a></div></>}
 {view==="History"&&<>
 <div className="greeting"><h1>{historyFilter==="Try again"?"Incorrect submissions":"Practice history"}</h1><button className="primary" onClick={()=>go("Practice")}><Play size={15} fill="currentColor"/>Continue practice</button></div>
 <section className="panel"><div className="panelHead"><h2>Saved activity</h2><label className="select"><select aria-label="Filter history" value={historyFilter} onChange={e=>setHF(e.target.value)}>{["All activity","Correct","Try again"].map(s=><option key={s}>{s}</option>)}</select><ChevronDown size={15}/></label></div>
 <p className="muted">Open a submission to view your code and feedback. Earlier chat activity is saved as milestones.</p>{events()}</section></>}
 {view==="Practice"&&task&&<>
 <div className="practice-title-row"><button className="student-secondary" onClick={()=>go("Overview")} disabled={working}>All topics</button><h1>{t.name}</h1><span className="qmeta">Level {currentLevel} · Question {q} of {t.total}</span></div>
 <div className="steps">{Array.from({length:t.total},(_,i)=><i key={i} className={i<done(id)?"done":i===track.pos?"current":""}/>)}</div>
 {lesson?<section className="panel lesson"><div className="eyebrow"><BookOpen size={18}/>Learn first</div><h2>{task.title}</h2><p>{lesson.text}</p><div className="demo"><div><h4>Example</h4><Code value={lesson.example}/></div><Snippet label="Example output" value={lesson.out}/></div>
 <button disabled={!ready} className="primary" onClick={()=>{patch({taught:true});window.scrollTo(0,0)}}><Check size={18}/>I understand, start question {q}</button></section>:
 <div className="practiceGrid">
 <section className="panel problem"><div className="eyebrow"><Flag size={15}/>Question {q}</div><h2>{task.title}</h2><p>{task.ask}</p><Snippet value={task.expected}/>
 <details><summary><BookOpen size={17}/>Review lesson</summary><p>{task.lesson?.text||t.info}</p><Code value={task.lesson?.example||t.example}/><Snippet label="Example output" value={task.lesson?.out||t.out}/></details>
 </section>
 <section className="panel workspace"><TutorPanel context={{topic:t.name,question:task?.ask,code:track.code,expected:task?.expected,output:track.result?.output,diagnostic:track.result?.message}}/><div className="panelHead"><h2><Terminal size={20}/>Your code</h2><span className="sub">Python 3</span></div>
 <div className="editor"><pre aria-hidden="true">{track.code.split("\n").map((_,i)=>i+1).join("\n")}</pre>
 <textarea aria-label="Python code" disabled={working||!!track.result?.ok} maxLength={5000} ref={editor} placeholder="# Write your Python code here" autoCapitalize="off" autoComplete="off" spellCheck="false" autoCorrect="off" wrap="off" value={track.code}
 onScroll={e=>{(e.currentTarget.previousElementSibling as HTMLElement).scrollTop=e.currentTarget.scrollTop}}
 onChange={e=>{patch({code:e.target.value,result:undefined});warn("")}} onKeyDown={e=>{
 if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();submit();return}
 if((e.key==="Tab"&&!e.shiftKey)||e.key==="Enter"){
 e.preventDefault();const el=e.currentTarget,prev=el.value.slice(0,el.selectionStart).split("\n").pop()||""
 const insert=e.key==="Tab"?"    ":"\n"+(prev.match(/^ */)?.[0]||"")+(prev.trimEnd().endsWith(":")?"    ":"")
 el.setRangeText(insert,el.selectionStart,el.selectionEnd,"end");patch({code:el.value,result:undefined})
 }
 }}/>
 </div>
 {!track.result?.ok&&<div className="controls"><button className="secondary" disabled={working} onClick={()=>{const el=editor.current!;el.focus();el.setRangeText("    ",el.selectionStart,el.selectionEnd,"end");patch({code:el.value,result:undefined})}}>Indent</button>
 <button className="primary" onClick={submit} disabled={!ready||working||!track.code.trim()}><Play size={15} fill="currentColor"/>{working?"Checking…":"Submit code"}</button></div>}
 <PythonVisualizer key={id+":"+q} code={track.code} disabled={working}/>{issue&&<p className="notice">{issue}</p>}
 <div className={"practice-console "+(track.result?.ok?"lt-answer-success":"")} role="status"><div className="practice-console-head"><strong>Actual output</strong>{track.result&&<span className={track.result.ok?"good":"bad"}>{track.result.ok?"Correct":"Try again"}</span>}</div><pre>{working?"Running Python…":track.result?.output||(track.result?"(No output)":"Run your code to see output.")}</pre>{track.result&&<p>{track.result.message}</p>}{track.result&&!track.result.ok&&<details><summary>Review correction</summary><p>{task.explain}</p><Code value={task.ref}/></details>}</div>
 <IntelligentDebugger code={track.code} result={track.result} expected={task.expected}/>{track.result?.ok&&<div className="controls"><button className="primary" onClick={advance}>{finished?"Finish practice":q<t.total?"Next question":"Continue learning"}</button></div>}
 </section></div>}
 </>}
 </main>
 <dialog ref={dialog} aria-label="Practice details" onClose={()=>show(null)} onClick={e=>{if(e.target===dialog.current)show(null)}}><div className="dialogInner"><button aria-label="Close" className="close" onClick={()=>show(null)}><X/></button>{modal&&topicModal(modal)}</div></dialog>
 </StudentShell>
}
