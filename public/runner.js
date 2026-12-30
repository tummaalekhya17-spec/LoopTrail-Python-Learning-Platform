importScripts('/python/pyodide.js')
const runtime=Promise.all([loadPyodide({indexURL:new URL('/python/',location.href).href}),fetch('/check.py').then(r=>r.text())]).then(([py,src])=>{py.runPython(src);return py})
onmessage=async e=>{
 try {
 const py=await runtime
 py.globals.set("payload", JSON.stringify(e.data))
 postMessage(JSON.parse(py.runPython("verify(payload)")))
 } catch { postMessage({error:true}) }
}
