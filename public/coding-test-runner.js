importScripts('/python/pyodide.js')
const runtime=Promise.all([loadPyodide({indexURL:new URL('/python/',location.href).href}),fetch('/concept-check.py').then(r=>{if(!r.ok)throw Error("Checker unavailable");return r.text()})]).then(([py,src])=>{py.runPython(src);return py})
onmessage=async e=>{
 try{
  const py=await runtime,p=e.data;let output="",passed=0;
  for(const [i,c] of p.cases.entries()){
   py.globals.set("concept_payload",JSON.stringify({code:p.code,level:p.level,part:p.part,require:p.require,input:c.input,expected:c.expected}));
   const r=JSON.parse(py.runPython("concept_verify(concept_payload)"));
   if(i===0)output=r.output;
   if(!r.ok){postMessage({ok:false,output,passed,total:p.cases.length,message:i===0?r.message:"Another test case failed. Review your logic for different input values.",debug:i===0?r.debug:{kind:"hidden"}});return}
   passed++;
  }
  postMessage({ok:true,output,passed,total:p.cases.length,message:"All test cases passed. Well done!"});
 }catch{postMessage({ok:false,output:"",passed:0,total:e.data.cases.length,message:"Python could not run this code. Try again."})}
}
