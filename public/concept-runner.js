importScripts('/python/pyodide.js')
const runtime=Promise.all([loadPyodide({indexURL:new URL('/python/',location.href).href}),fetch('/concept-check.py').then(r=>{if(!r.ok)throw Error("Checker unavailable");return r.text()})]).then(([py,src])=>{py.runPython(src);return py})
onmessage=async e=>{try{const py=await runtime;py.globals.set("concept_payload",JSON.stringify(e.data));postMessage(JSON.parse(py.runPython("concept_verify(concept_payload)")))}catch{postMessage({error:true})}}
