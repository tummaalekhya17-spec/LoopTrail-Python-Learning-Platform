"use client";
import {useEffect,useRef,useState} from "react";
export default function IntroOverlay({enabled,onFinished}:{enabled:boolean;onFinished:()=>void}){
 const [visible,setVisible]=useState(enabled),frame=useRef<HTMLIFrameElement>(null),finished=useRef(false),callback=useRef(onFinished);
 callback.current=onFinished;
 useEffect(()=>{
  if(!enabled)return
  // The opening plays on entry or refresh, not when navigating back from an internal page.
  let show=true;try{const n=performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming|undefined;if(n?.type==="back_forward")show=false;else if(document.referrer&&new URL(document.referrer).origin===location.origin&&n?.type!=="reload")show=false}catch{}
  const done=()=>{if(finished.current)return;finished.current=true;setVisible(false);callback.current()};
  if(!show||matchMedia("(prefers-reduced-motion: reduce)").matches){done();return}

  const listen=(e:MessageEvent)=>{if(e.origin===location.origin&&e.source===frame.current?.contentWindow&&e.data?.type==="looptrail:intro-complete")done()};
  const escape=(e:KeyboardEvent)=>{if(e.key==="Escape")done()};
  window.addEventListener("message",listen);window.addEventListener("keydown",escape);
  const fallback=setTimeout(done,3000);
  return()=>{window.removeEventListener("message",listen);window.removeEventListener("keydown",escape);clearTimeout(fallback)};
 },[enabled]);

 if(!visible)return null;
 return <div className="lt-opening-overlay" aria-label="LoopTrail introduction"><iframe ref={frame} src="/looptrail-intro.html" title="LoopTrail 3-second cinematic LoopTrail introduction" tabIndex={0}/></div>;
}
