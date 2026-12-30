"use client";
import {useEffect,useState} from "react";
import {Palette,ChevronDown} from "lucide-react";
import {getAppearance,setAppearance,type Appearance} from "./experience-effects";
export default function AppearanceSelect(){
 const [theme,setTheme]=useState<Appearance>("cinematic");
 useEffect(()=>{setTheme(getAppearance());const change=(event:Event)=>setTheme((event as CustomEvent<Appearance>).detail);window.addEventListener("looptrail-appearance",change);return()=>window.removeEventListener("looptrail-appearance",change)},[]);
 return <label className="appearance-control"><Palette size={17} aria-hidden="true"/><select aria-label="Website appearance" value={theme} onChange={e=>{const next=e.target.value as Appearance;setTheme(next);setAppearance(next)}}><option value="cinematic">Cinematic</option><option value="dark">Dark</option><option value="light">Light</option></select><ChevronDown size={14} aria-hidden="true"/></label>
}
