import ast, io, json, traceback

def check(src, rule, expected):
    buf = io.StringIO()
    def fail(message,debug=None):
        return dict(ok=False, message=message, output=buf.getvalue()[:3000],debug=debug)
    try:
        tree = ast.parse(src, filename="practice.py")
        nodes = list(ast.walk(tree))
        if len(nodes) > 1000:
            return fail("Use a shorter program for this question.")
        allowed = (ast.Module,ast.Expr,ast.Assign,ast.AugAssign,ast.Name,ast.Load,ast.Store,ast.Call,ast.keyword,ast.Constant,ast.For,ast.While,ast.If,ast.Break,ast.Continue,ast.Pass,ast.Compare,ast.cmpop,ast.BoolOp,ast.boolop,ast.UnaryOp,ast.USub,ast.UAdd,ast.Not,ast.BinOp,ast.Add,ast.Sub,ast.Mult,ast.Mod,ast.Div,ast.FloorDiv,ast.Pow)
        for n in nodes:
            line = "Line " + str(getattr(n, "lineno", 1)) + ". "
            if not isinstance(n,allowed) or isinstance(n,ast.Call) and (not isinstance(n.func,ast.Name) or n.func.id not in ("print","range")):
                return fail(line+"Use only the simple Python steps from this lesson. You can use print() and range().")
            if isinstance(n,ast.Name) and (n.id.startswith("_") or isinstance(n.ctx,ast.Store) and n.id in ("print","range")):
                return fail(line+"Choose a different variable name.")
            if isinstance(n,ast.Constant):
                if type(n.value) not in (int, str, bool, float) or isinstance(n.value,str) and len(n.value)>60 or isinstance(n.value,(int,float)) and abs(n.value)>10000:
                    return fail(line+"Use small numbers and short text for this exercise.")
            if isinstance(n,ast.keyword) and (n.arg!="end" or "pattern" not in rule):
                return fail(line+"Use a plain print() for this exercise.")
            if isinstance(n,ast.BinOp) and isinstance(n.op,ast.Pow) and (not isinstance(n.right,ast.Constant) or type(n.right.value)!=int or not 0<=n.right.value<=4):
                return fail(line+"Use a small fixed power.")
        modes = rule.split()
        print_only = modes[0]=="print"
        if print_only and not all(isinstance(n,ast.Expr) and isinstance(n.value,ast.Call) and isinstance(n.value.func,ast.Name) and n.value.func.id=="print" and all(isinstance(a,ast.Constant) for a in n.value.args) for n in tree.body):
            return fail("Use print() with a text or number literal for this first lesson.")
        outer = ast.For if modes[0]=="for" else ast.While
        loops = [n for n in nodes if isinstance(n,outer)]
        if not loops and not print_only:
            return fail("Use a "+modes[0]+" loop for this question.")
        def has_print(sub):
            return any(isinstance(x,ast.Call) and x.func.id=="print" and x.args for x in ast.walk(sub))
        if modes[1] in ("while","for"):
            if not any(isinstance(x,outer) and x is not n and has_print(x) for n in loops for x in ast.walk(n)):
                return fail("Use two nested "+modes[0]+" loops. Put the print for each value inside the inner loop.")
        if "control" in modes and not any(all(any(isinstance(x,k) for x in ast.walk(n)) for k in (ast.Break,ast.Continue)) and has_print(n) for n in loops):
            return fail("Put both break and continue inside your "+modes[0]+" loop.")
        if "counter" in modes:
            changes=set()
            for loop in loops:
                for n in ast.walk(loop):
                    if isinstance(n,ast.AugAssign) and isinstance(n.op,ast.Add) and isinstance(n.value,ast.Constant) and n.value.value==1:
                        changes.add(n.target.id)
                    if isinstance(n,ast.Assign) and isinstance(n.value,ast.BinOp) and isinstance(n.value.op,ast.Add):
                        l,r=n.value.left,n.value.right
                        if isinstance(l,ast.Constant):l,r=r,l
                        if isinstance(l,ast.Name) and isinstance(r,ast.Constant) and r.value==1 and l.id==n.targets[0].id:
                            changes.add(l.id)
            if not any(isinstance(n,ast.Call) and n.func.id=="print" and any(isinstance(a,ast.Name) and a.id in changes for a in n.args) for n in nodes):
                return fail("Add 1 to your counter for each match. Print the counter variable after the loop.")
        steps=0
        outputs=[]
        def step():
            nonlocal steps
            steps+=1
            if steps>20000: raise ValueError("The loop ran too long. Check where you update each loop variable.")
        def write(*args,**kwargs):
            outputs.append(args)
            print(*args,file=buf,**kwargs)
            if buf.tell()>3000: raise ValueError("Too many lines. Check your loop condition and updates.")
        def safe_math(a,op,b):
            if isinstance(a,str) or isinstance(b,str):
                if op=="Mult" and isinstance(a,int) and a<100 and isinstance(b,str): result=a*b
                elif op=="Mult" and isinstance(b,int) and b<100 and isinstance(a,str): result=a*b
                elif op=="Add" and isinstance(a,str) and isinstance(b,str): result=a+b
                else: raise ValueError("Use numbers for arithmetic.")
                if len(result)>200:raise ValueError("The text is too long.")
                return result
            if op=="Pow" and abs(b)>4:raise ValueError("Use a small power.")
            v={"Add":lambda:a+b,"Sub":lambda:a-b,"Mult":lambda:a*b,"Mod":lambda:a%b,"Div":lambda:a/b,"FloorDiv":lambda:a//b,"Pow":lambda:a**b}[op]()
            if abs(v)>1e10:raise ValueError("A value grew too large. Check your loop updates.")
            return v
        class Guard(ast.NodeTransformer):
            def visit_BinOp(self,n):
                self.generic_visit(n)
                return ast.copy_location(ast.Call(ast.Name("_math",ast.Load()),[n.left,ast.Constant(type(n.op).__name__),n.right],[]),n)
            def visit_AugAssign(self,n):
                return self.visit(ast.copy_location(ast.Assign([n.target],ast.BinOp(ast.Name(n.target.id,ast.Load()),n.op,n.value)),n))
            def visit_For(self,n):
                self.generic_visit(n)
                n.body.insert(0,ast.copy_location(ast.Expr(ast.Call(ast.Name("_step",ast.Load()),[],[])),n))
                return n
            visit_While=visit_For
        ast.fix_missing_locations(Guard().visit(tree))
        exec(compile(tree,"practice.py","exec"),{"__builtins__":{},"_math":safe_math,"_step":step,"range":range,"print":write})
        actual=buf.getvalue().removesuffix("\n")
        if actual!=expected:
            left,right=actual.split("\n"),expected.split("\n")
            idx=next(i for i in range(max(len(left),len(right))) if left[i:i+1]!=right[i:i+1])
            show=lambda lines:repr(lines[idx][:70]) if idx<len(lines) else "no line"
            tip = "Check that the text inside print() exactly matches the expected output." if print_only else "Check your range and condition."
            if "pattern" in rule:
                tip="Check spaces and where each row ends."
                if expected.startswith("1\n22") and actual.startswith("1\n12"):
                    tip="You printed the column number. Print the row number each time instead."
                elif expected.startswith("1\n12") and actual.startswith("1\n22"):
                    tip="Each row needs changing numbers. Print the inner loop variable."
                elif len(left) < len(right):
                    tip="Check the outer loop and put an empty print() after the inner loop."
                elif len(left) > len(right):
                    tip='Use end="" for each digit. Start a new line only when a row is complete.'
            return fail("Check output line "+str(idx+1)+". Expected "+show(right)+", got "+show(left)+". "+tip,{"kind":"output","actual":actual[:3000]})
        if (not steps and not print_only) or ("pattern" in modes and len([v for v in outputs if v])<len(expected.replace("\n",""))):
            return fail("Let the loop print each value on its own turn.")
        return dict(ok=True,message="Your print() statement and output match the question." if print_only else "Your loop structure and output match the question.",output=actual)
    except SyntaxError as e:
        return fail("Line "+str(e.lineno)+". "+e.msg+". "+("Check the spaces at the start of the line." if isinstance(e,IndentationError) else "Check the colon, brackets and quotes."),{"kind":"syntax","type":type(e).__name__,"line":e.lineno,"detail":e.msg})
    except Exception as e:
        line=next((f.lineno for f in reversed(traceback.extract_tb(e.__traceback__)) if f.filename=="practice.py"),None)
        return fail(("Line "+str(line)+". " if line else "")+str(e)+(". Give the variable a value before using it." if isinstance(e,NameError) else ""),{"kind":"runtime","type":type(e).__name__,"line":line,"detail":str(e)[:500]})

def verify(payload):
    obj=json.loads(payload)
    ref=check(obj["ref"],obj["rule"],obj["expected"])
    if not ref["ok"]:raise ValueError("Reference failed")
    return json.dumps(check(obj["code"],obj["rule"],obj["expected"]))
