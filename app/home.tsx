"use client";
import {useState} from "react";
import {Infinity as InfinityIcon,BookOpen,Code2,GraduationCap,CheckCircle2,Terminal,MessageCircle,BarChart3} from "lucide-react";
import IntroOverlay from "./intro-overlay";
import {lessons} from "./concepts";
export default function Home({signedIn,hasPlan,explore=false}:{signedIn:boolean;hasPlan:boolean;explore?:boolean}){
 const [intro,setIntro]=useState(!explore);
 return <><IntroOverlay enabled={intro} onFinished={()=>setIntro(false)}/><div className="new-home streamlined-home">
 <header className="new-home-nav"><a href="/"><InfinityIcon size={34}/><b>LoopTrail</b></a><nav><a href="#learning">What you'll learn</a><a href="#method">How it works</a><a href="/guest">Explore platform</a></nav><div><a className="studio-account-link" href="/guest">Explore lessons</a></div></header>
 <main className="new-home-main">
 <section className="center-hero"><div className="center-hero-art" aria-hidden="true"/><div className="center-hero-content"><span className="studio-label">PYTHON FOR ENGINEERING MINDS</span><h1>Think in logic.<br/><em>Build in Python.</em></h1><p>Master Python from your first program to real-world problem solving. Learn concepts deeply, practise with confidence, and build your own skills.</p><a className="studio-btn center-start" href={signedIn?"/learn":"/account?entry=1"}>Start Learning</a><div className="hero-facts"><span><CheckCircle2/> Free account · guest exploration</span><span><CheckCircle2/> Real Python execution</span></div></div></section>
 <section className="studio-stats" aria-label="Course overview"><div><strong>30</strong><span>Curriculum parts</span></div><div><strong>{lessons.length}</strong><span>Available lessons</span></div><div><strong>3</strong><span>Practice difficulties</span></div><div><strong>Python 3</strong><span>Browser runtime</span></div></section>
 <section className="studio-home-section" id="learning"><div><h2>What you'll learn</h2><p>From programming fundamentals to professional Python skills.</p></div><div className="studio-path static-offerings">{[[BookOpen,"Foundations","Syntax, logic, inputs and control flow"],[Code2,"Core Python","Functions, collections, files and objects"],[GraduationCap,"Engineering skills","Algorithms, testing, APIs and projects"]].map(([Icon,t,d])=>{const I=Icon as typeof BookOpen;return <article key={String(t)}><I size={29}/><h3>{String(t)}</h3><p>{String(d)}</p></article>})}</div></section>
 <section className="studio-home-section" id="method"><h2>How you learn</h2><div className="studio-path static-offerings">{[[BookOpen,"Understand","Detailed lessons and worked examples."],[Terminal,"Practice","Write, run and check real Python code."],[BarChart3,"Test and revise","Quizzes, coding tests and progress review."],[MessageCircle,"Ask doubts","Ask course-based doubts and check your code with the free Smart Tutor. Voice dictation where supported."]].map(([Icon,t,d])=>{const I=Icon as typeof BookOpen;return <article key={String(t)}><I size={28}/><h3>{String(t)}</h3><p>{String(d)}</p></article>})}</div></section>
 <footer className="studio-home-footer">
  <span>LoopTrail · Your independent Python journey</span>
  <div style={{display:"flex",gap:"20px",flexWrap:"wrap"}}>
    <a href="/privacy.html">Privacy Policy</a>
    <a href="/guest">Explore lessons</a>
  </div>
</footer></main></div></>
}
