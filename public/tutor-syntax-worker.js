/* Only parse and compile; never execute student code. */
importScripts('/python/pyodide.js');
const runtime=loadPyodide({indexURL:new URL('/python/',location.href).href});
onmessage=async e=>{
 try{
  const py=await runtime;
  py.globals.set('tutor_source',String(e.data.code||'').slice(0,12000));
  const result=py.runPython(`import ast, json
try:
    tree = ast.parse(tutor_source, filename="student.py")
    compile(tree, "student.py", "exec")
    tutor_result = {"valid": True}
except SyntaxError as err:
    tutor_result = {"valid": False, "line": err.lineno, "message": err.msg, "source": (err.text or "").strip()}
json.dumps(tutor_result)`);
  postMessage(JSON.parse(result));
 }catch{postMessage({unavailable:true})}
};
