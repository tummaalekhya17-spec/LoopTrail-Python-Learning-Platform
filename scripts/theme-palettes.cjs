/* Generate alternate palette tokens without changing the cinematic defaults. */
const fs=require("fs"),path=require("path"),postcss=require("postcss");
const root=path.join(__dirname,"../app"), colors=new Set();
function expand(hex){let s=hex.slice(1).toLowerCase();if(s.length===3||s.length===4)s=[...s].map(x=>x+x).join("");return s;}
function walk(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,item.name);if(item.isDirectory())walk(p);else if(item.name.endsWith(".css")&&!["theme-colors.css","polish.css"].includes(item.name)){
 const css=postcss.parse(fs.readFileSync(p,"utf8"));
 css.walkDecls(d=>{if(d.value.includes("url("))return;d.value=d.value.replace(/#[0-9a-fA-F]{8}(?![0-9a-fA-F])|#[0-9a-fA-F]{6}(?![0-9a-fA-F])|#[0-9a-fA-F]{4}(?![0-9a-fA-F])|#[0-9a-fA-F]{3}(?![0-9a-fA-F])/g,m=>{const h=expand(m);colors.add(h);return `var(--lt-tone-${h},${m})`});d.value=d.value.replace(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(\d*\.?\d+))?\s*\)/g,(m,r,g,b,a)=>{const v=[+r,+g,+b];if(v.some(x=>x>255))return m;const h=v.map(x=>x.toString(16).padStart(2,"0")).join("")+(a===undefined?"":Math.round(Math.min(1,+a)*255).toString(16).padStart(2,"0"));colors.add(h);return `var(--lt-tone-${h},${m})`})});
 fs.writeFileSync(p,css.toString())
}}}
function rgbHsl(r,g,b){r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b),l=(max+min)/2,d=max-min;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=max===r?((g-b)/d)%6:max===g?(b-r)/d+2:(r-g)/d+4;h=(h/6+1)%1}return[h,s,l]}
function hslRgb(h,s,l){let k=n=>(n+h*12)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,"0")).join("")}
function palette(h,mode){const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);let [hue,s,l]=rgbHsl(r,g,b);
 if(mode==="light"){
   l=l<.3?.99-.32*l:l<.6?.894-(l-.3)*1.65:.399-(l-.6)*.72;
   l=Math.max(.11,Math.min(.985,l));s=Math.min(.55,s*.65);if(s<.06)hue=263/360;
 }else if(mode==="dark"){
   if(hue>=.49&&hue<=.86||s<.13){hue=l<.43?230/360:255/360;s=Math.min(.23,s*.48+.04);if(l<.43)l=Math.max(.07,l*.83)}
 }
 return "#"+hslRgb(hue,s,l)+h.slice(6);
}
walk(root);
const out=["/* Generated semantic color tokens. Cinematic uses original fallbacks. */"];
for(const mode of ["light","dark"]){out.push('html[data-theme="'+mode+'"]{');for(const c of [...colors].sort())out.push('--lt-tone-'+c+':'+palette(c,mode)+';');out.push("}")}
fs.writeFileSync(path.join(root,"theme-colors.css"),out.join("\n")+"\n");
console.log("Generated",colors.size,"palette tokens");
