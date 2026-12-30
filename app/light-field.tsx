"use client";
import {useEffect,useRef} from "react";
export default function LightField(){
 const cv=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{const c=cv.current;if(!c)return;const ctx=c.getContext("2d");if(!ctx)return;let w=0,h=0,d=1,raf=0;let mx=-500,my=-500,px=-500,py=-500;const trail:{x:number,y:number,a:number}[]=[];const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;let last=0;
 const resize=()=>{w=window.innerWidth;h=window.innerHeight;d=Math.min(devicePixelRatio,1.5);c.width=w*d;c.height=h*d;ctx.setTransform(d,0,0,d,0,0)};resize();
 const move=(e:PointerEvent)=>{mx=e.clientX;my=e.clientY;if(!reduced){trail.push({x:mx,y:my,a:1});if(trail.length>38)trail.shift()}document.documentElement.style.setProperty("--lt-x",mx+"px");document.documentElement.style.setProperty("--lt-y",my+"px")};
 const leave=()=>{mx=-500;my=-500};
 const draw=(t:number)=>{ctx.clearRect(0,0,w,h);if(!reduced){for(let k=0;k<4;k++){ctx.beginPath();for(let x=0;x<=w+20;x+=20){let y=h*.48+Math.sin(x/w*5+t/2500+k*.45)*h*.14+Math.sin(x/w*11-t/3500)*h*.045+k*9;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.strokeStyle=["#4ce9ff18","#7664ff24","#ad72ff1a","#5dfff315"][k];ctx.lineWidth=1.1;ctx.stroke()}}
 if(mx>-100){if(px<-100){px=mx;py=my}else{px+=(mx-px)*.18;py+=(my-py)*.18}let g=ctx.createRadialGradient(px,py,0,px,py,210);g.addColorStop(0,"#8afaff35");g.addColorStop(.35,"#3cbbff18");g.addColorStop(1,"#6464ff00");ctx.fillStyle=g;ctx.fillRect(px-210,py-210,420,420)}
 for(let i=0;i<trail.length;i++){const p=trail[i];p.a*=.94;if(p.a<.03)continue;const prev=trail[i-1];if(prev){ctx.beginPath();ctx.moveTo(prev.x,prev.y);ctx.lineTo(p.x,p.y);ctx.strokeStyle="rgba(94,224,255,"+(p.a*.46)+")";ctx.lineWidth=1+p.a*3;ctx.shadowBlur=14;ctx.shadowColor="#58d8ff";ctx.stroke();ctx.shadowBlur=0}ctx.fillStyle="rgba(177,188,255,"+(p.a*.65)+")";ctx.beginPath();ctx.arc(p.x,p.y,1.5+p.a,0,7);ctx.fill()}
 if(!reduced){for(let i=0;i<65;i++){const x=(i*137.37+Math.sin(t/3000+i)*15)%w,y=(i*91.77+t*.009)%h;const dist=Math.hypot(x-mx,y-my);ctx.fillStyle=dist<150?"#a7f5ff":"#7e9aff55";ctx.beginPath();ctx.arc(x,y,dist<150?1.8:.8+(i%3)*.3,0,7);ctx.fill()}}
 raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw);
 window.addEventListener("resize",resize);window.addEventListener("pointermove",move);document.addEventListener("pointerleave",leave);return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);window.removeEventListener("pointermove",move);document.removeEventListener("pointerleave",leave)}},[]);
 return <canvas ref={cv} className="lt-field" aria-hidden="true"/>;
}
