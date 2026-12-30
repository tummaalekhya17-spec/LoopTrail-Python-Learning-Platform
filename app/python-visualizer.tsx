"use client";
import {useEffect,useRef,useState,useId} from "react";
import {Activity,ChevronLeft,ChevronRight,Play,Pause,RotateCcw,X,Terminal,AlertCircle} from "lucide-react";
type Value={value:string;type:string};
type Frame={line:number;variables:Record<string,Value>;output:string;scope:string;frameId:number;stack:string[];event:"line"|"return"|"exception";detail:string};
type Trace={ok:boolean;message:string;output:string;frames:Frame[];truncated?:boolean};
export default function PythonVisualizer({code,input=[],disabled=false,label="Visualize code"}:{code:string;input?:string[];disabled?:boolean;label?:string}){
 const inputId=useId();
 const dialog=useRef<HTMLDialogElement>(null),worker=useRef<Worker|null>(null),timeout=useRef<ReturnType<typeof setTimeout>|null>(null),activeLine=useRef<HTMLDivElement>(null);
 const [trace,setTrace]=useState<Trace|null>(null),[source,setSource]=useState(""),[sample,setSample]=useState(""),[step,setStep]=useState(0),[busy,setBusy]=useState(false),[playing,setPlaying]=useState(false),[speed,setSpeed]=useState(1);
 const frames=trace?.frames||[],frame=frames[step],previous=frame?frames.slice(0,step).reverse().find(f=>f.frameId===frame.frameId):undefined;
 const vars=Object.entries(frame?.variables||{}),removed=Object.keys(previous?.variables||{}).filter(k=>!(k in (frame?.variables||{})));
 const end=frames.length-1;
 function stop(){worker.current?.terminate();worker.current=null;if(timeout.current)clearTimeout(timeout.current);timeout.current=null}
 function reset(){stop();setBusy(false);setPlaying(false);setTrace(null);setStep(0)}
 useEffect(()=>()=>{stop()},[]);
 useEffect(()=>{const line=activeLine.current;const pane=line?.parentElement;if(!line||!pane)return;const a=line.getBoundingClientRect(),b=pane.getBoundingClientRect();if(a.top<b.top)pane.scrollTop-=b.top-a.top;else if(a.bottom>b.bottom)pane.scrollTop+=a.bottom-b.bottom},[step,trace]);
 useEffect(()=>{if(!playing)return;if(step>=end){setPlaying(false);return}const id=setTimeout(()=>setStep(s=>Math.min(s+1,end)),900/speed);return()=>clearTimeout(id)},[playing,step,end,speed]);
 function run(src:string,stdin:string,values?:string[]){stop();setBusy(true);setPlaying(false);setStep(0);setTrace(null);
  const w=new Worker("/concept-runner.js");worker.current=w;
  const finish=(r:Trace)=>{if(worker.current!==w)return;stop();setBusy(false);setTrace({...r,frames:r.frames||[]})};
  const fail=(message:string)=>finish({ok:false,message,output:"",frames:[]});
  timeout.current=setTimeout(()=>fail("Execution took too long. Check for an infinite loop or use a smaller example."),35000);
  w.onerror=()=>fail("Python runtime could not start. Try again.");
  w.onmessage=e=>e.data.error?fail("Python runtime could not start. Try again."):finish(e.data);
  w.postMessage({code:src,input:values??(stdin?stdin.split("\n"):[]),expected:null,part:30,level:29,require:[],trace:true});
 }
 function open(){reset();setSource(code);const s=input.join("\n");setSample(s);dialog.current?.showModal();run(code,s,input)}
 function jump(n:number){setPlaying(false);setStep(Math.max(0,Math.min(n,end)))}
 const description=frame?.event==="line"?"Before this line runs":frame?.event==="exception"?"Exception raised on this line":frame?.scope==="<module>"?(trace?.ok?"Program finished executing":"Program stopped with an error"):"Function returning";
 return <><button type="button" className="lt-viz-trigger student-secondary" disabled={disabled||!code.trim()} onClick={open}><Activity size={17}/>{label}</button>
 <dialog className="lt-viz-dialog" ref={dialog} aria-label="Python execution visualizer" onClose={reset} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
 <div className="lt-viz-inner"><header className="lt-viz-header"><div><h2><Activity size={23}/> Python Visualizer</h2><p>Watch your actual Python code execute, one step at a time.</p></div><button className="lt-viz-icon" aria-label="Close visualizer" onClick={()=>dialog.current?.close()}><X size={22}/></button></header>
 <div className="lt-viz-input"><label htmlFor={inputId}>Program input <span>(one line per input() call)</span></label><textarea id={inputId} rows={2} value={sample} placeholder="No input required" onChange={e=>setSample(e.target.value)} maxLength={3000} disabled={busy}/><button className="lt-viz-button" disabled={busy} onClick={()=>run(source,sample)}><RotateCcw size={16}/> {busy?"Tracing…":"Trace again"}</button></div>
 {busy?<div className="lt-viz-loading" role="status"><span className="lt-viz-spinner"/> Recording Python execution… <button className="lt-viz-button" onClick={reset}>Cancel</button></div>:!trace?<p className="lt-viz-note">Select Trace again to start.</p>:<>
 {!trace.ok&&<div className="lt-viz-warning" role="alert"><AlertCircle size={18}/><span>{trace.message}</span></div>}
 {trace.truncated&&<p className="lt-viz-note">First 300 execution events recorded. Final output is available at the end; the remaining steps are not shown.</p>}
 {frame&&<><div className="lt-viz-meta"><div><strong>{description}</strong><span>Line {frame.line} · {frame.scope==="<module>"?"Main program":frame.scope+"()"}</span></div><div className="lt-viz-step">Step {step+1} / {frames.length}</div></div>
 <div className="lt-viz-grid"><section><h3>Source code</h3><div className="lt-viz-source" tabIndex={0} aria-label="Source code with active line">{source.split("\n").map((line,i)=><div key={i} ref={frame.line===i+1?activeLine:undefined} className={"lt-viz-line "+(frame.line===i+1?"active":"")} aria-current={frame.line===i+1?"step":undefined}><span>{i+1}</span><code>{line||" "}</code></div>)}</div></section><section><h3>Variables <small>Current scope</small></h3><div className="lt-viz-vars"><table><thead><tr><th>Name</th><th>Value</th><th>Type</th></tr></thead><tbody>{vars.map(([name,v])=>{const before=previous?.variables[name],changed=!before||before.value!==v.value||before.type!==v.type;return <tr key={name} className={changed?"changed":""}><td>{name}</td><td><code>{v.value}</code>{changed&&<small>{before?"Updated":"New"}</small>}</td><td>{v.type}</td></tr>})}{removed.map(name=><tr key={name} className="removed"><td>{name}</td><td colSpan={2}>Removed</td></tr>)}{!vars.length&&!removed.length&&<tr><td colSpan={3}>No variables yet.</td></tr>}</tbody></table></div><p className="lt-viz-note">Highlighted values changed since the preceding event in this scope. Large values are shortened.</p><div className="lt-viz-stack"><strong>Call stack</strong><div>{frame.stack.map((name,index)=><span key={index}>{name==="<module>"?"Main":name} {index===frame.stack.length-1?"(current)":""}</span>)}</div></div>{frame.detail&&<p className="lt-viz-note">{frame.detail}</p>}</section></div>
 <section className="lt-viz-output"><h3><Terminal size={17}/> Console output so far</h3><pre>{frame.output||"(No output yet)"}</pre></section>
 <div className="lt-viz-controls"><input aria-label="Execution step" type="range" min={0} max={Math.max(0,end)} value={step} onChange={e=>jump(Number(e.target.value))}/><div><button className="lt-viz-button" onClick={()=>jump(0)} disabled={step===0}><RotateCcw size={16}/> Reset</button><button className="lt-viz-button" onClick={()=>jump(step-1)} disabled={step===0}><ChevronLeft size={17}/> Previous</button><button className="lt-viz-play" onClick={()=>{if(step===end)setStep(0);setPlaying(!playing)}} disabled={end<1}>{playing?<Pause size={17}/>:<Play size={17}/>} {playing?"Pause":"Play"}</button><button className="lt-viz-button" onClick={()=>jump(step+1)} disabled={step===end}>Next step <ChevronRight size={17}/></button><select aria-label="Playback speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={0.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option></select></div></div></>}
 {(!frame||(step===end&&(trace.truncated||trace.output.replace(/\n$/,"")!==frame.output.replace(/\n$/,""))))&&<section className="lt-viz-final"><h3>{trace.ok?"Final output":"Output before error"}</h3><pre>{trace.output||"(No output)"}</pre></section>}
 </>}
 <p className="lt-viz-note lt-viz-footer">Runs locally using the supported browser Python environment. Visualization does not submit answers or change your progress.</p></div></dialog></>
}
