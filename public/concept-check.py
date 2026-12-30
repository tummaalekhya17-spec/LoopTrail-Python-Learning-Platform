import ast, io, json, traceback, tokenize
def error_details(e,filename):
    line = e.lineno if isinstance(e,SyntaxError) else next((f.lineno for f in reversed(traceback.extract_tb(e.__traceback__)) if f.filename==filename),None)
    return {"kind":"syntax" if isinstance(e,SyntaxError) else "runtime","type":type(e).__name__,"line":line,"detail":str(e)[:500]}

def lesson_check(p):
    buf=io.StringIO()
    def fail(message,diagnostic=None): return {"ok":False,"message":message,"output":buf.getvalue()[:3000],"debug":diagnostic}
    try:
        src=p["code"]; level=p["level"]; expected=p["expected"]
        if len(src)>8000: return fail("Keep your exercise below 8,000 characters.")
        tree=ast.parse(src,filename="lesson.py")
        nodes=list(ast.walk(tree))
        if len(nodes)>800: return fail("Use a shorter program.")
        allowed=[ast.Module,ast.Expr,ast.Call,ast.Name,ast.Load,ast.Constant]
        calls={"print"}
        if level>=1: allowed += [ast.Assign,ast.Store]
        if level>=3: calls.add("type")
        if level>=4: calls.update(("int","float","str","bool"))
        if level>=5: calls.add("input")
        if level>=6: allowed += [ast.Attribute,ast.Tuple]
        if level>=7: calls.add("map")
        if level>=8: allowed += [ast.BinOp,ast.Add,ast.Sub,ast.Mult,ast.Div,ast.FloorDiv,ast.Mod,ast.Pow,ast.UnaryOp,ast.USub,ast.UAdd]
        if level>=10: allowed += [ast.AugAssign]
        if level>=11: allowed += [ast.Compare,ast.cmpop]
        if level>=12: allowed += [ast.BoolOp,ast.boolop,ast.Not]
        if level>=13: allowed += [ast.If]
        if level>=17: allowed += [ast.For];calls.add("range")
        if level>=18: allowed += [ast.While]
        if level>=20: allowed += [ast.Break]
        if level>=21: allowed += [ast.Continue]
        if level>=22: allowed += [ast.Pass]
        if level>=26: allowed += [ast.keyword]
        for n in nodes:
            line="Line "+str(getattr(n,"lineno",1))+". "
            if not isinstance(n,tuple(allowed)): return fail(line+"This concept is not yet taught in the course. Use the lesson's syntax.")
            if isinstance(n,ast.Name) and (n.id.startswith("_") or isinstance(n.ctx,ast.Store) and n.id in calls): return fail(line+"Choose a different variable name.")
            if isinstance(n,ast.Attribute) and n.attr!="split": return fail(line+"Only split() is available here.")
            if isinstance(n,ast.Call):
                if isinstance(n.func,ast.Name) and n.func.id in calls:
                    if n.func.id=="map" and (len(n.args)!=2 or not isinstance(n.args[0],ast.Name) or n.args[0].id not in ("int","float","str","bool")):return fail(line+"Use map(int, input().split()) or another taught conversion.")
                    if n.func.id=="range" and len(n.args)>3:return fail(line+"range accepts at most three arguments.")
                elif not (isinstance(n.func,ast.Attribute) and n.func.attr=="split" and not n.args and not n.keywords):return fail(line+"Use only the functions taught so far.")
            if isinstance(n,ast.keyword) and n.arg!="end": return fail(line+"Only the end parameter is taught here.")
            if isinstance(n,ast.Constant) and (type(n.value) not in (int,float,str,bool) or isinstance(n.value,str) and len(n.value)>200 or isinstance(n.value,(int,float)) and abs(n.value)>100000):return fail(line+"Use small numbers and short text.")
            if isinstance(n,ast.If) and (level<14 and n.orelse or level<15 and any(isinstance(x,ast.If) for x in n.orelse) or level<16 and any(isinstance(x,ast.If) for x in n.body)):return fail(line+"Use only the conditional structure taught so far.")
            if isinstance(n,(ast.For,ast.While)) and level<23 and any(isinstance(x,(ast.For,ast.While)) and x is not n for x in ast.walk(n)):return fail(line+"Nested loops are taught later.")
        def call(n,name):return isinstance(n,ast.Call) and isinstance(n.func,ast.Name) and n.func.id==name
        def nesting(a,b):return any(isinstance(n,a) and any(isinstance(x,b) for s in n.body for x in ast.walk(s)) for n in nodes)
        def uses(r):
            if r.startswith("name:"):return any(isinstance(n,ast.Name) and n.id==r[5:] and isinstance(n.ctx,ast.Store) for n in nodes)
            if r=="print_var":return any(call(n,"print") and any(isinstance(a,ast.Name) for a in n.args) for n in nodes)
            if r=="split":return any(isinstance(n,ast.Attribute) and n.attr=="split" for n in nodes)
            if r=="Else":return any(isinstance(n,ast.If) and n.orelse and not isinstance(n.orelse[0],ast.If) for n in nodes)
            if r=="Elif":return any(isinstance(n,ast.If) and n.orelse and isinstance(n.orelse[0],ast.If) for n in nodes)
            if r=="NestedIf":return nesting(ast.If,ast.If)
            if r=="NestedFor":return nesting(ast.For,ast.For)
            if r=="NestedWhile":return nesting(ast.While,ast.While)
            if r=="WhileFor":return nesting(ast.While,ast.For)
            if r=="end":return any(isinstance(n,ast.keyword) and n.arg=="end" for n in nodes)
            return any(call(n,r) or type(n).__name__==r for n in nodes)
        if not all(uses(r) for r in p["require"]):return fail("Use all of the concepts requested in the question, rather than hard-coding the output.")
        steps=0; values=iter(p.get("input") or [])
        def step():
            nonlocal steps
            steps+=1
            if steps>12000:raise ValueError("The loop ran too long. Check its condition and update.")
        def write(*args,**kw):
            print(*args,file=buf,**kw)
            if buf.tell()>3000:raise ValueError("Too much output.")
        def read(*args):
            if args:raise ValueError("Use input() without a prompt for the exercise.")
            try:return next(values)
            except StopIteration:raise ValueError("No more input is available.")
        def safe_math(a,op,b):
            if isinstance(a,str) or isinstance(b,str):
                if op=="Mult" and isinstance(a,int) and abs(a)<=100 and isinstance(b,str):r=a*b
                elif op=="Mult" and isinstance(b,int) and abs(b)<=100 and isinstance(a,str):r=a*b
                elif op=="Add" and isinstance(a,str) and isinstance(b,str):r=a+b
                else:raise ValueError("Use compatible values for arithmetic.")
                if len(r)>1000:raise ValueError("Text grew too long.")
                return r
            if type(a) not in (int,float,bool) or type(b) not in (int,float,bool):raise ValueError("Use numbers for arithmetic.")
            if op=="Pow" and abs(b)>6:raise ValueError("Use a small power.")
            r={"Add":lambda:a+b,"Sub":lambda:a-b,"Mult":lambda:a*b,"Div":lambda:a/b,"FloorDiv":lambda:a//b,"Mod":lambda:a%b,"Pow":lambda:a**b}[op]()
            if type(r) not in (int,float) or abs(r)>1e12:raise ValueError("Number grew too large.")
            return r
        class Guard(ast.NodeTransformer):
            def visit_BinOp(self,n):
                self.generic_visit(n)
                return ast.copy_location(ast.Call(ast.Name("_math",ast.Load()),[n.left,ast.Constant(type(n.op).__name__),n.right],[]),n)
            def visit_AugAssign(self,n):
                if not isinstance(n.target,ast.Name):raise ValueError("Update a variable.")
                return self.visit(ast.copy_location(ast.Assign([n.target],ast.BinOp(ast.Name(n.target.id,ast.Load()),n.op,n.value)),n))
            def visit_For(self,n):
                self.generic_visit(n)
                n.body.insert(0,ast.copy_location(ast.Expr(ast.Call(ast.Name("_step",ast.Load()),[],[])),n))
                return n
            visit_While=visit_For
        ast.fix_missing_locations(Guard().visit(tree))
        built={"print":write,"input":read,"range":range,"int":int,"float":float,"str":str,"bool":bool,"type":type,"map":map}
        exec(compile(tree,"lesson.py","exec"),{"__builtins__":{}, "_step":step,"_math":safe_math,**{k:v for k,v in built.items() if k in calls}})
        actual=buf.getvalue().removesuffix("\n")
        if actual!=expected:return fail("The output differs from the expected result. Review each line and try again.",{"kind":"output","actual":actual[:3000]})
        return {"ok":True,"message":"Your code ran successfully and matched the expected output using the requested concepts.","output":actual}
    except SyntaxError as e:return fail("Line "+str(e.lineno)+": "+e.msg+". Check brackets, colons and indentation.",error_details(e,"lesson.py"))
    except Exception as e:return fail(str(e),error_details(e,"lesson.py"))
def concept_verify(payload):
    p=json.loads(payload)
    return json.dumps(extended_check(p) if p["level"]>=29 else lesson_check(p))

# Advanced teaching checks use a separate, short-lived browser worker environment.
def extended_check(p):
    import builtins, sys, math, collections, re, json as json_module, types, itertools
    buf=io.StringIO()
    frames=[]; truncated=False
    def fail(message,diagnostic=None):
        result={"ok":False,"message":message,"output":buf.getvalue()[:3000],"debug":diagnostic}
        if p.get("trace"):result.update(frames=frames,truncated=truncated)
        return result
    try:
        src=p["code"];part=p.get("part",10)
        if len(src)>8000:return fail("Keep your exercise below 8,000 characters.")
        tree=ast.parse(src,filename="lesson.py"); nodes=list(ast.walk(tree))
        if len(nodes)>800:return fail("Use a shorter program.")
        allowed_modules={
            "math":(math,{"sqrt","isqrt","gcd","lcm","ceil","floor","factorial","pi"}),
            "collections":(collections,{"Counter","deque"}),
            "io":(io,{"StringIO","BytesIO"}),
            "json":(json_module,{"loads","dumps"}),
            "re":(re,{"findall","search","match","sub","split","fullmatch"})
        }
        def module_obj(name):
            mod,keys=allowed_modules[name]
            return types.SimpleNamespace(**{k:getattr(mod,k) for k in keys})
        def limited_import(name,globals=None,locals=None,fromlist=(),level=0):
            if name not in allowed_modules or level:raise ImportError("Only the approved teaching modules can be imported.")
            if any(k not in allowed_modules[name][1] for k in (fromlist or ())):raise ImportError("This module member is not available in the browser.")
            return module_obj(name)
        blocked_names={"eval","exec","compile","open","globals","locals","vars","dir","getattr","setattr","delattr","hasattr","breakpoint","help","memoryview","object","super","classmethod","staticmethod"}
        for n in nodes:
            if isinstance(n,ast.Name) and (n.id.startswith("_") or n.id in blocked_names):return fail("Use the taught Python features; private/runtime access is unavailable.")
            if isinstance(n,ast.Attribute) and (n.attr.startswith("_") or n.attr in {"open","system","popen","connect","socket","request","urlopen","fork","spawn","fileno","detach"}):return fail("This browser lesson does not allow filesystem, network or runtime access.")
            if isinstance(n,(ast.FunctionDef,ast.ClassDef)) and n.name.startswith("_") and not (isinstance(n,ast.FunctionDef) and n.name=="__init__"):return fail("Use a public name.")
            if isinstance(n,ast.Constant) and (isinstance(n.value,str) and len(n.value)>1000 or isinstance(n.value,(int,float)) and abs(n.value)>1e6):return fail("Use small numbers and short text.")
            if isinstance(n,(ast.Import,ast.ImportFrom)):
                if part<18:return fail("Imports are taught later.")
                if isinstance(n,ast.Import) and any(a.name not in allowed_modules for a in n.names):return fail("This module is not available in the browser lesson.")
                if isinstance(n,ast.ImportFrom) and (n.level or n.module not in allowed_modules or any(a.name not in allowed_modules[n.module][1] for a in n.names)):return fail("This import is not available in the browser lesson.")
                if any(a.asname and a.asname.startswith("_") for a in n.names):return fail("Use a public alias.")
            if isinstance(n,(ast.Global,ast.Nonlocal,ast.AsyncFunctionDef,ast.AsyncFor,ast.AsyncWith,ast.Await,ast.Delete)):return fail("This feature isn't supported in the lesson checker.")
            if part<11 and isinstance(n,(ast.Subscript,ast.List,ast.ListComp,ast.JoinedStr)):return fail("Strings and collections are taught later.")
            if part<12 and isinstance(n,(ast.List,ast.ListComp)):return fail("Lists are taught next.")
            if part<14 and isinstance(n,(ast.Set,ast.SetComp)):return fail("Sets are taught later.")
            if part<15 and isinstance(n,(ast.Dict,ast.DictComp)):return fail("Dictionaries are taught later.")
            if part<16 and isinstance(n,(ast.FunctionDef,ast.Lambda,ast.Return)):return fail("Functions are taught later.")
            if part<19 and isinstance(n,(ast.Try,ast.Raise)):return fail("Exceptions are taught later.")
            if part<20 and isinstance(n,ast.With):return fail("Context managers are taught later.")
            if part<21 and isinstance(n,ast.ClassDef):return fail("Classes are taught later.")
            if part<22 and isinstance(n,(ast.Yield,ast.YieldFrom)):return fail("Generators are taught later.")
        def uses(r):
            if r=="NestedFor":return any(isinstance(n,ast.For) and any(isinstance(x,ast.For) and x is not n for x in ast.walk(n)) for n in nodes)
            return any(type(n).__name__==r or isinstance(n,ast.Attribute) and n.attr==r or isinstance(n,ast.Call) and isinstance(n.func,ast.Name) and n.func.id==r for n in nodes)
        if not all(uses(r) for r in p["require"]):return fail("Use the required concept rather than hard-coding the output.")
        values=iter(p.get("input") or [])
        def read(*args):
            try:return next(values)
            except StopIteration:raise ValueError("No further sample input.")
        def write(*args,**kw):
            if "file" in kw or "flush" in kw:raise ValueError("Print to the lesson output only.")
            print(*args,file=buf,**kw)
            if buf.tell()>3000:raise ValueError("Too much output.")
        def guard_math(a,op,b):
            if op=="Pow" and (not isinstance(b,(int,float)) or abs(b)>10):raise ValueError("Use a small exponent.")
            if op=="Mult" and ((isinstance(a,(str,list,tuple)) and isinstance(b,int) and abs(b)>1000) or (isinstance(b,(str,list,tuple)) and isinstance(a,int) and abs(a)>1000)):raise ValueError("Limit sequence repetition.")
            result={"Add":lambda:a+b,"Sub":lambda:a-b,"Mult":lambda:a*b,"Div":lambda:a/b,"FloorDiv":lambda:a//b,"Mod":lambda:a%b,"Pow":lambda:a**b,"BitOr":lambda:a|b,"BitAnd":lambda:a&b,"BitXor":lambda:a^b,"LShift":lambda:a<<b,"RShift":lambda:a>>b}[op]()
            if isinstance(result,(int,float)) and abs(result)>1e15:raise ValueError("Value grew too large.")
            if isinstance(result,(str,list,tuple)) and len(result)>5000:raise ValueError("Sequence grew too large.")
            return result
        class Guard(ast.NodeTransformer):
            def visit_AugAssign(self,n):
                if not isinstance(n.target,ast.Name):raise ValueError("Use a normal assignment when updating collection items.")
                return self.visit(ast.copy_location(ast.Assign([n.target],ast.BinOp(ast.Name(n.target.id,ast.Load()),n.op,n.value)),n))
            def visit_BinOp(self,n):
                self.generic_visit(n)
                if isinstance(n.op,(ast.LShift,ast.RShift)):raise ValueError("Bit shifts are unavailable in this checker.")
                return ast.copy_location(ast.Call(ast.Name("_math",ast.Load()),[n.left,ast.Constant(type(n.op).__name__),n.right],[]),n)
        tree=ast.fix_missing_locations(Guard().visit(tree))
        steps=0; frame_ids={}
        def value_preview(v,depth=0):
            t=type(v)
            if t is str:return repr(v[:100])+("…" if len(v)>100 else "")
            if t is int:return str(v) if v.bit_length()<350 else "<large integer>"
            if t in (float,bool,type(None),range):return repr(v)[:120]
            if t in (list,tuple,dict,set,frozenset):
                if depth>=2:return t.__name__+"(…)"
                if t is dict:
                    items=[value_preview(k,depth+1)+": "+value_preview(x,depth+1) for k,x in itertools.islice(v.items(),6)]
                    left,right="{","}"
                else:
                    items=[value_preview(x,depth+1) for x in itertools.islice(v,6)]
                    left,right=("[","]") if t is list else ("(",")") if t is tuple else ("{","}")
                    if t is tuple and len(v)==1:items[0]+=","
                    if t is set and not v:return "set()"
                if len(v)>6:items.append("…")
                return (left+", ".join(items)+right)[:180]
            if t is types.FunctionType:return "<function "+v.__name__+">"
            return "<"+t.__name__+">"
        def snapshot(frame,event,arg):
            nonlocal truncated
            if len(frames)>=300:
                truncated=True
                return
            if frame not in frame_ids:frame_ids[frame]=len(frame_ids)+1
            vals={k:{"value":value_preview(v),"type":type(v).__name__} for k,v in itertools.islice(((k,v) for k,v in frame.f_locals.items() if not k.startswith("_")),32)}
            chain=[]; f=frame
            while f is not None and f.f_code.co_filename=="lesson.py" and len(chain)<12:
                chain.append(f.f_code.co_name); f=f.f_back
            detail=""
            if event=="return" and frame.f_code.co_name!="<module>":detail="Return value: "+value_preview(arg)
            if event=="exception":detail=arg[0].__name__
            frames.append({"line":frame.f_lineno,"variables":vals,"output":buf.getvalue()[:3000],"scope":frame.f_code.co_name,"frameId":frame_ids[frame],"stack":list(reversed(chain)),"event":event,"detail":detail})
        def trace(frame,event,arg):
            nonlocal steps
            if frame.f_code.co_filename=="lesson.py":
                steps+=1
                if steps>40000:raise TimeoutError("Too many operations. Check loops or recursion.")
                if p.get("trace") and event in ("line","return","exception"):snapshot(frame,event,arg)
                return trace
            return None
        names="range int float str bool type len abs round min max sum all any sorted enumerate zip reversed map filter bin oct hex list tuple set frozenset dict iter next isinstance property ValueError TypeError ZeroDivisionError KeyError IndexError Exception RuntimeError".split()
        safe={name:getattr(builtins,name) for name in names}
        def bounded_range(*args):
            r=range(*args)
            if len(r)>10000:raise ValueError("Use a smaller range in this exercise.")
            return r
        safe.update({"range":bounded_range,"print":write,"input":read,"__import__":limited_import,"__build_class__":builtins.__build_class__})
        old_trace=sys.gettrace()
        try:
            sys.settrace(trace)
            exec(compile(tree,"lesson.py","exec"),{"__builtins__":safe,"__name__":"lesson","_math":guard_math})
        finally:sys.settrace(old_trace)
        actual=buf.getvalue().removesuffix("\n")
        if p["expected"] is not None and actual!=p["expected"]:return fail("The output differs from the expected result. Check your logic.",{"kind":"output","actual":actual[:3000]})
        return {"ok":True,"message":"Your code ran successfully." if p["expected"] is None else "Your code ran successfully and matched the expected output.","output":actual,"frames":frames,"truncated":truncated}
    except Exception as e:return fail(str(e),error_details(e,"lesson.py"))
