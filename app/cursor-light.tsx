"use client";
import {useEffect,useRef} from "react";
export default function CursorLight(){
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{const c=canvas.current,ctx=c?.getContext("2d");if(!c||!ctx)return;
 const media=matchMedia("(prefers-reduced-motion: reduce)");let w=0,h=0,d=1,raf=0,on=false,paused=false,x=0,y=0,lx=0,ly=0,opacity=0,flash=0;const trail:{x:number;y:number;time:number}[]=[];
 const resize=()=>{w=innerWidth;h=innerHeight;d=Math.min(devicePixelRatio,1.5);c.width=w*d;c.height=h*d;ctx.setTransform(d,0,0,d,0,0)};
 const move=(e:PointerEvent)=>{if(e.pointerType==="touch"||paused||media.matches)return;if(!on){lx=e.clientX;ly=e.clientY}x=e.clientX;y=e.clientY;on=true;trail.push({x,y,time:performance.now()});if(trail.length>26)trail.shift()};
 const leave=()=>{on=false};const down=()=>{flash=1};const motion=(e:Event)=>{paused=!!(e as CustomEvent).detail;on=false;trail.length=0};
 const frame=(t:number)=>{ctx.clearRect(0,0,w,h);opacity+=(Number(on&&!paused&&!media.matches)-opacity)*.15;lx+=(x-lx)*.27;ly+=(y-ly)*.27;flash*=.91;
 if(opacity>.012){const pulse=.88+.12*Math.sin(t/420),radius=75+20*flash;const g=ctx.createRadialGradient(lx,ly,0,lx,ly,radius);g.addColorStop(0,`rgba(255,222,166,${.28*opacity*pulse})`);g.addColorStop(.25,`rgba(255,186,136,${.18*opacity})`);g.addColorStop(.66,`rgba(185,128,240,${.12*opacity})`);g.addColorStop(1,"rgba(142,85,220,0)");ctx.fillStyle=g;ctx.fillRect(lx-radius,ly-radius,radius*2,radius*2);
 ctx.lineCap="round";for(let i=1;i<trail.length;i++){const a=trail[i-1],b=trail[i],fade=Math.max(0,1-(t-b.time)/480)*opacity;if(!fade)continue;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=`rgba(234,180,255,${fade*.65})`;ctx.shadowColor="#ffc77c";ctx.shadowBlur=8;ctx.lineWidth=1+fade*2;ctx.stroke();ctx.shadowBlur=0}ctx.fillStyle=`rgba(255,235,199,${.73*opacity*pulse})`;ctx.beginPath();ctx.arc(lx,ly,2+flash*3,0,Math.PI*2);ctx.fill()}
 while(trail.length&&t-trail[0].time>480)trail.shift();raf=requestAnimationFrame(frame)};
 resize();raf=requestAnimationFrame(frame);window.addEventListener("resize",resize);window.addEventListener("pointermove",move,{passive:true});window.addEventListener("pointerdown",down);document.documentElement.addEventListener("pointerleave",leave);window.addEventListener("blur",leave);window.addEventListener("looptrail-motion",motion);return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);window.removeEventListener("pointermove",move);window.removeEventListener("pointerdown",down);document.documentElement.removeEventListener("pointerleave",leave);window.removeEventListener("blur",leave);window.removeEventListener("looptrail-motion",motion)}
 },[]);
 return <canvas ref={canvas} className="global-cursor-light" aria-hidden="true"/>;
}
