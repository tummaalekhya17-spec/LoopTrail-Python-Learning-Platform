"use client";
import {useState} from "react";
import {Infinity as InfinityIcon,BookOpen,LogIn,UserPlus,ArrowLeft,Eye,EyeOff,ShieldCheck} from "lucide-react";
import type {Plan} from "../learning-plan";
export default function WelcomeEntry({profile,plan,mode="signin",error,signedOut,sessionBlocked,guest=false}:{profile:{name:string;email:string}|null;plan:Plan|null;mode?:string;error?:string;signedOut?:boolean;sessionBlocked?:boolean;guest?:boolean}){
 const [show,setShow]=useState(false),[password,setPassword]=useState(""),[submitting,setSubmitting]=useState(false);
 const signup=mode==="signup",strength=Math.min(4,Number(password.length>=12)+Number(password.length>=16)+Number(/[0-9]/.test(password))+Number(/[^A-Za-z0-9]/.test(password)));
 return <main className="entry-page"><header className="entry-nav"><a className="entry-brand" href="/?explore=1"><InfinityIcon size={32}/>LoopTrail</a><a className="studio-outline" href="/?explore=1"><ArrowLeft size={17}/> Homepage</a></header><div className="entry-center"><section className="entry-card entry-clean lt-account-entry" aria-labelledby="entry-heading"><div className="entry-symbol"><InfinityIcon size={42}/></div>
 {error&&<p className="entry-alert" role="alert">{error}</p>}{sessionBlocked&&<a className="studio-outline entry-secondary" href="/account?entry=1&mode=signin" target="_blank" rel="noopener noreferrer">Open sign-in in a new tab</a>}{signedOut&&<p className="entry-success" role="status">Signed out. Your saved progress is safe.</p>}
 {profile?<><h1 id="entry-heading">Welcome{plan?" back":""}, {profile.name}!</h1><p>{plan?"Continue where you left off.":"Choose your experience level to begin."}</p><a className="studio-btn entry-primary" href={plan?"/learn?resume=1":"/onboarding"}><BookOpen size={19}/>{plan?"Continue Learning":"Start learning setup"}</a><a className="studio-outline entry-secondary" href="/learn">Browse Python lessons</a><a className="entry-subtle" href="/account">Manage account</a><form action="/api/session/signout" method="post"><button className="entry-subtle" type="submit">Sign out</button></form></>:<>
 <h1 id="entry-heading">Welcome to LoopTrail</h1><p>Master Python. Build your future.</p>
 <div className="entry-tabs"><a className={!signup?"active":""} href="/account?entry=1&mode=signin"><LogIn size={17}/> Sign in</a><a className={signup?"active":""} href="/account?entry=1&mode=signup"><UserPlus size={17}/> Create account</a></div>
 <form className="lt-auth-form" method="post" action="/api/session/signin" onSubmit={()=>setSubmitting(true)}>
 <input type="hidden" name="mode" value={signup?"signup":"signin"}/>
 {signup&&<label>Full name<input name="name" autoComplete="name" minLength={2} maxLength={120} required/></label>}
 <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com"/></label>
 <label>Password<span className="lt-password"><input name="password" value={password} onChange={e=>setPassword(e.target.value)} type={show?"text":"password"} required minLength={signup?12:1} maxLength={128} autoComplete={signup?"new-password":"current-password"}/><button aria-label={show?"Hide password":"Show password"} type="button" onClick={()=>setShow(!show)}>{show?<EyeOff size={19}/>:<Eye size={19}/>}</button></span></label>
 {signup?<><meter min={0} max={4} value={strength} aria-label="Password strength"/><small>Use a unique password of at least 12 characters. Strength: {["Very weak","Weak","Fair","Good","Strong"][strength]}</small><label>Confirm password<input name="confirm" type={show?"text":"password"} minLength={12} maxLength={128} autoComplete="new-password" required/></label></>:<div className="lt-auth-row"><label><input type="checkbox" name="remember" defaultChecked/> Remember me</label></div>}
 <button className="studio-btn entry-primary" disabled={submitting} type="submit">{submitting?"Please wait…":signup?"Create account":"Sign in with email"}</button></form>
 <a className="entry-subtle" href={"/account?entry=1&mode="+(signup?"signin":"signup")}>{signup?"Already have an account? Sign in":"New to LoopTrail? Create account"}</a>
 <p className="entry-auth-note"><ShieldCheck size={17}/> Independent LoopTrail account. Use the same email and password each time. Email verification, Google login and password recovery are not yet connected.</p>
 <div className="entry-divider"><span>or</span></div><form method="post" action="/api/session/guest"><button type="submit" className="studio-outline entry-secondary">Continue as guest</button></form>{guest&&<form method="post" action="/api/session/guest/exit"><button type="submit" className="studio-outline entry-secondary">Exit guest mode</button></form>}
 </>}</section></div></main>
}
