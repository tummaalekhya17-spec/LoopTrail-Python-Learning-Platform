"use client";
import {useEffect} from "react";
export const appearanceKey="looptrail-appearance-v1";
export type Appearance="cinematic"|"dark"|"light";
export function getAppearance():Appearance{
 try{const s=localStorage.getItem(appearanceKey);if(s==="dark"||s==="light"||s==="cinematic")return s}catch{}
 return "cinematic";
}
export function setAppearance(value:Appearance){
 document.documentElement.dataset.theme=value;
 try{localStorage.setItem(appearanceKey,value)}catch{}
 window.dispatchEvent(new CustomEvent("looptrail-appearance",{detail:value}));
}
export default function ExperienceEffects(){
 useEffect(()=>{
  setAppearance("cinematic");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)"),fine=matchMedia("(hover:hover) and (pointer:fine)");
  const cardSelector=".test-topic,.test-level,.practice-topic,.dash-choice,.dash-primary,.lt-method article,.lt-node,.ds-module,.course-module";
  const revealSelector=".test-topic,.test-level,.practice-topic,.dash-choice,.dash-primary,.ds-module,.course-module,.ds-panel,.lt-method article,.lt-node";
  let active:HTMLElement|null=null,frame=0;
  function reset(){if(active){active.classList.remove("lt-tilting");active.style.removeProperty("--lt-rx");active.style.removeProperty("--lt-ry");active.style.removeProperty("--lt-mx");active.style.removeProperty("--lt-my");active=null}}
  function move(e:PointerEvent){
   if(reduced.matches||!fine.matches||e.pointerType==="touch"||document.querySelector(".student-shell")){reset();return}
   const target=e.target instanceof Element?e.target.closest<HTMLElement>(cardSelector):null;
   if(!target||target.contains(document.activeElement)&&document.activeElement?.matches("input,textarea,select")){reset();return}
   if(active!==target){reset();active=target;target.classList.add("lt-tilting")}
   const rect=target.getBoundingClientRect();if(!rect.width||!rect.height)return;
   const x=Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width)),y=Math.max(0,Math.min(1,(e.clientY-rect.top)/rect.height));
   target.style.setProperty("--lt-rx",((.5-y)*5)+"deg");target.style.setProperty("--lt-ry",((x-.5)*5)+"deg");target.style.setProperty("--lt-mx",x*100+"%");target.style.setProperty("--lt-my",y*100+"%");
  }
  const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){const el=e.target as HTMLElement;el.classList.remove("lt-scroll-pending");el.classList.add("lt-scroll-visible");observer.unobserve(el)}},{threshold:.10,rootMargin:"0px 0px 10px 0px"});
  const seen=new WeakSet<Element>();
  function discover(){frame=0;if(reduced.matches||document.querySelector(".student-shell"))return;document.querySelectorAll<HTMLElement>(revealSelector).forEach(el=>{if(seen.has(el))return;seen.add(el);const r=el.getBoundingClientRect();if(r.top>window.innerHeight+20){el.classList.add("lt-scroll-pending");observer.observe(el)}})}
  const mutations=new MutationObserver(()=>{if(!frame)frame=requestAnimationFrame(discover)});
  discover();mutations.observe(document.body,{childList:true,subtree:true});
  document.addEventListener("pointermove",move,{passive:true});document.documentElement.addEventListener("pointerleave",reset);window.addEventListener("blur",reset);
  return()=>{reset();if(frame)cancelAnimationFrame(frame);mutations.disconnect();observer.disconnect();document.removeEventListener("pointermove",move);document.documentElement.removeEventListener("pointerleave",reset);window.removeEventListener("blur",reset);document.querySelectorAll(".lt-scroll-pending").forEach(el=>el.classList.remove("lt-scroll-pending"))}
 },[]);
 return null;
}
