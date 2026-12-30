"""Build deterministic teaching exercises and verify answers against the real checker."""
import json, subprocess, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'public'))
exec((ROOT/'public/concept-check.py').read_text(),globals())
groups=[]
def group(id,title,part,level,learn,tiers):
    g=dict(id=id,title=title,part=part,learn=learn,levels=[])
    for d,recipes in enumerate(tiers):
        qs=[]
        for i in range(10):
            prompt,code,req,inputs=recipes[i%len(recipes)](i)
            cases=[]
            for values in inputs:
                p=subprocess.run([sys.executable,'-c',code],input='\n'.join(values)+'\n',text=True,capture_output=True,timeout=2,check=True)
                out=p.stdout.removesuffix('\n')
                payload=dict(code=code,level=level,part=part,expected=out,input=values,require=req)
                result=json.loads(concept_verify(json.dumps(payload)))
                if not result['ok']:raise AssertionError((id,d,i,result,code))
                cases.append(dict(input=values,expected=out))
            qs.append(dict(id=f'{id}-{d+1}-{i+1}',prompt=prompt,level=level,part=part,require=req,cases=cases,solution=code))
        g['levels'].append(qs)
    groups.append(g)
def pair(prompt,code,req,i,vals=None):
    return prompt,code,req,vals or [[str(i+4),str(i+2)],[str(i+9),str(i+3)]]
def unary(prompt,code,req,i,vals=None):
    return prompt,code,req,vals or [[str(i+5)],[str(i+12)]]
# Each recipe supplies both a worked answer and independently executed test cases.
group('fundamentals','Print, variables and data types',2,4,'print',[
 [lambda i:(f'Store {i+11} in a variable called age and print the variable.',f'age={i+11}\nprint(age)',['Assign','print_var'],[[]]),
  lambda i:(f'Store the decimal {i+2}.5 in price and print its type.',f'price={i+2}.5\nprint(type(price))',['Assign','type'],[[]]),
  lambda i:(f'Print Student and {i+21} on separate lines.',f'print("Student")\nprint({i+21})',['print'],[[]])],
 [lambda i:(f'Convert the string "{i+25}" to an integer. Print the value and its type.',f'n=int("{i+25}")\nprint(n)\nprint(type(n))',['int','Assign','type'],[[]]),
  lambda i:(f'Convert {i+3}.75 to an integer, then print it and its type.',f'n=int({i+3}.75)\nprint(n)\nprint(type(n))',['int','type'],[[]]),
  lambda i:(f'Store {i+10} as a number, convert it to a string, and print both types.',f'n={i+10}\ntext=str(n)\nprint(type(n))\nprint(type(text))',['str','type'],[[]])],
 [lambda i:(f'Assign {i+20} to x, print x, then assign the string "{i+20}" to x and print its type.',f'x={i+20}\nprint(x)\nx="{i+20}"\nprint(type(x))',['Assign','print_var','type'],[[]]),
  lambda i:(f'Convert "{i+12}.5" to a float, then to an integer. Print both converted values and their types.',f'x=float("{i+12}.5")\ny=int(x)\nprint(x)\nprint(type(x))\nprint(y)\nprint(type(y))',['float','int','type'],[[]]),
  lambda i:(f'Convert {i%2} to bool, then to str. Print the Boolean and the type of the string.',f'x=bool({i%2})\ny=str(x)\nprint(x)\nprint(type(y))',['bool','str','type'],[[]])]
])
group('input-operators','Input and arithmetic operators',4,12,'input',[
 [lambda i:pair('Read two integers on separate lines. Print their sum.','a=int(input())\nb=int(input())\nprint(a+b)',['input','int','Add'],i),
  lambda i:pair('Read two integers on separate lines. Print their product.','a=int(input())\nb=int(input())\nprint(a*b)',['input','int','Mult'],i),
  lambda i:pair('Read two integers on separate lines. Print the first minus the second.','a=int(input())\nb=int(input())\nprint(a-b)',['input','int','Sub'],i)],
 [lambda i:pair('Read two positive integers on separate lines. Print the quotient using // and remainder using %.','a=int(input())\nb=int(input())\nprint(a//b)\nprint(a%b)',['input','FloorDiv','Mod'],i),
  lambda i:unary('Read an integer. Print its square and cube on separate lines.','n=int(input())\nprint(n**2)\nprint(n**3)',['input','Pow'],i),
  lambda i:pair('Read two integers on separate lines. Print the result of (a+b)*2.','a=int(input())\nb=int(input())\nprint((a+b)*2)',['input','Add','Mult'],i)],
 [lambda i:pair('Read two integers a and b. Use += to add b to a, then *= to multiply a by 3. Print a.','a=int(input())\nb=int(input())\na+=b\na*=3\nprint(a)',['input','AugAssign','Add','Mult'],i),
  lambda i:unary('Read a positive integer number of minutes. Print whole hours and remaining minutes.','n=int(input())\nprint(n//60)\nprint(n%60)',['input','FloorDiv','Mod'],i,[[str(65+7*i)],[str(121+3*i)]]),
  lambda i:pair('Read two integers. Print whether both are positive and whether either is even.','a=int(input())\nb=int(input())\nprint(a>0 and b>0)\nprint(a%2==0 or b%2==0)',['input','And','Or','Mod'],i)]
])
group('conditions','Conditional statements',5,16,'if',[
 [lambda i:unary('Read an age. Print Adult for age at least 18; otherwise print Minor.','n=int(input())\nif n>=18:\n    print("Adult")\nelse:\n    print("Minor")',['If','Else','input'],i,[[str(18+i)],[str(10+i%8)]]),
 lambda i:unary('Read an integer. Print Even or Odd.','n=int(input())\nif n%2==0:\n    print("Even")\nelse:\n    print("Odd")',['If','Else','Mod'],i),
 lambda i:pair('Read two integers. Print the larger value (either if equal).','a=int(input())\nb=int(input())\nif a>=b:\n    print(a)\nelse:\n    print(b)',['If','Else','input'],i,[[str(i+5),'3'],['2',str(i+5)]])],
 [lambda i:unary('Read marks. Print A for 90 or above, B for 60–89, C otherwise.','n=int(input())\nif n>=90:\n    print("A")\nelif n>=60:\n    print("B")\nelse:\n    print("C")',['Elif','Else'],i,[[str(91+i)],[str(65+i)],['40']]),
 lambda i:unary('Read an integer. Print Positive, Negative or Zero.','n=int(input())\nif n>0:\n    print("Positive")\nelif n<0:\n    print("Negative")\nelse:\n    print("Zero")',['Elif','Else'],i,[[str(i+1)],[str(-i-1)],['0']]),
 lambda i:unary('Read a number. Print Both if divisible by 2 and 3, One if divisible by either only, Neither otherwise.','n=int(input())\nif n%2==0 and n%3==0:\n    print("Both")\nelif n%2==0 or n%3==0:\n    print("One")\nelse:\n    print("Neither")',['Elif','And','Or'],i,[[str(6*(i+1))],[str(6*i+2)],['7']])],
 [lambda i:pair('Read age and ID status (1=yes, 0=no). Using nested if, print Eligible only for adults with ID; Missing ID if adult without ID; Minor otherwise.','age=int(input())\nidcard=int(input())\nif age>=18:\n    if idcard==1:\n        print("Eligible")\n    else:\n        print("Missing ID")\nelse:\n    print("Minor")',['NestedIf','Else'],i,[[str(18+i),'1'],['22','0'],['15','1']]),
 lambda i:pair('Read marks and attendance percentage. Using nested if, print Pass if marks >= 50 and attendance >= 75; Low attendance if marks pass but attendance does not; Fail otherwise.','m=int(input())\na=int(input())\nif m>=50:\n    if a>=75:\n        print("Pass")\n    else:\n        print("Low attendance")\nelse:\n    print("Fail")',['NestedIf','Else'],i,[[str(70+i),'80'],['70','70'],['40','99']]),
 lambda i:pair('Read balance and withdrawal amount. Print Invalid for non-positive amount, Insufficient if amount exceeds balance, otherwise print the remaining balance.','b=int(input())\na=int(input())\nif a<=0:\n    print("Invalid")\nelif a>b:\n    print("Insufficient")\nelse:\n    print(b-a)',['Elif','Else','Sub'],i,[[str(100+i),'30'],['10','20'],['10','0']])]
])
def loop_group(kind):
    F=kind=='for'; req='For' if F else 'While'
    def loop(body,desc=False):
        body='\n'.join('    '+s for s in body.split('\n'))
        if F:return ('for i in range(n,0,-1):\n' if desc else 'for i in range(1,n+1):\n')+body
        return ('i=n\nwhile i>=1:\n' if desc else 'i=1\nwhile i<=n:\n')+body+('\n    i-=1' if desc else '\n    i+=1')
    def recipe(prompt,body,extra=[],pre='',post='',desc=False,vals=None):
        return lambda i:unary('Using a '+kind+' loop, read a positive integer n. '+prompt,'n=int(input())\n'+pre+loop(body,desc)+post,[req]+extra,i,vals and vals(i))
    group(kind,kind.capitalize()+' loop',6,19,kind,[
      [recipe('Print 1 to n.','print(i)'),recipe('Print n down to 1.','print(i)',desc=True),recipe('Print even values from 1 to n.','if i%2==0:\n    print(i)',['If','Mod']),recipe('Print the squares from 1 to n.','print(i**2)',['Pow'])],
      [recipe('Print the sum of 1 through n.','total+=i',['Add'],pre='total=0\n',post='\nprint(total)'),recipe('Print the sum of odd numbers from 1 through n.','if i%2!=0:\n    total+=i',['If','Mod','Add'],pre='total=0\n',post='\nprint(total)'),recipe('Print the 1 through n products of 5.','print(i*5)',['Mult']),recipe('Print the factorial of n.','product*=i',['Mult'],pre='product=1\n',post='\nprint(product)',vals=lambda i:[[str(i%5+2)],[str(i%4+3)]])],
      [recipe('Print the sum of squares of multiples of 3 from 1 through n.','if i%3==0:\n    total+=i**2',['If','Mod','Pow'],pre='total=0\n',post='\nprint(total)'),recipe('Print values descending that are divisible by 2 or 5 but not both.','if (i%2==0 or i%5==0) and not(i%2==0 and i%5==0):\n    print(i)',['Or','And','Not'],desc=True),recipe('Print the sum of cubes of even values not divisible by 3.','if i%2==0 and i%3!=0:\n    total+=i**3',['And','Pow'],pre='total=0\n',post='\nprint(total)'),recipe('Print the product of all even positive values at most n.','if i%2==0:\n    product*=i',['If','Mult'],pre='product=1\n',post='\nprint(product)',vals=lambda i:[[str(i%6+4)],[str(i%5+6)]])]
    ])
loop_group('for');loop_group('while')
def ctl(prompt,code,req,i):return unary('Read n, a positive integer. '+prompt,'n=int(input())\n'+code,req,i,[[str(i+8)],[str(i+14)]])
group('loop-control','Break, continue and pass',7,22,'break',[
 [lambda i:ctl('Use for and break to print up to n, stopping before 5.','for i in range(1,n+1):\n    if i==5:\n        break\n    print(i)',['For','Break'],i),
 lambda i:ctl('Use for and continue to skip even numbers. Print all remaining numbers.','for i in range(1,n+1):\n    if i%2==0:\n        continue\n    print(i)',['For','Continue'],i),
 lambda i:ctl('Use pass when i is divisible by 3, but print every number from 1 to n.','for i in range(1,n+1):\n    if i%3==0:\n        pass\n    print(i)',['For','Pass'],i)],
 [lambda i:ctl('Use while: stop before 8 and print preceding numbers.','i=1\nwhile i<=n:\n    if i==8:\n        break\n    print(i)\n    i+=1',['While','Break'],i),
 lambda i:ctl('Use while and continue to skip multiples of 3. Print the others.','i=0\nwhile i<n:\n    i+=1\n    if i%3==0:\n        continue\n    print(i)',['While','Continue'],i),
 lambda i:ctl('Use for: stop before 10, skip multiples of 4, print the rest.','for i in range(1,n+1):\n    if i==10:\n        break\n    if i%4==0:\n        continue\n    print(i)',['Break','Continue'],i)],
 [lambda i:ctl('Use for: stop before 12, skip multiples of 3, use pass on even numbers, then print values divisible by 2 or 5.','for i in range(1,n+1):\n    if i==12:\n        break\n    if i%3==0:\n        continue\n    if i%2==0:\n        pass\n    if i%2==0 or i%5==0:\n        print(i)',['Break','Continue','Pass','Or'],i),
 lambda i:ctl('Use while: stop before 13, skip multiples of 4 and print only the odd values.','i=0\nwhile i<n:\n    i+=1\n    if i==13:\n        break\n    if i%4==0:\n        continue\n    if i%2!=0:\n        print(i)',['While','Break','Continue'],i),
 lambda i:ctl('Use for: stop before 15, skip multiples of 5, and sum the even remaining values. Print the total.','total=0\nfor i in range(1,n+1):\n    if i==15:\n        break\n    if i%5==0:\n        continue\n    if i%2==0:\n        total+=i\nprint(total)',['Break','Continue','Add'],i)]
])
def nested(kind):
    F=kind=='for'; req='NestedFor' if F else 'NestedWhile'
    def r(desc,body,extra=[],pre='',post='',reverse=False):
        def make(i):
            code='a=int(input())\nb=int(input())\n'+pre
            if F:code+='for i in range(1,a+1):\n    for j in '+('range(b,0,-1)' if reverse else 'range(1,b+1)')+':\n'
            else:code+='i=1\nwhile i<=a:\n    j='+('b' if reverse else '1')+'\n    while '+('j>=1' if reverse else 'j<=b')+':\n'
            code+='\n'.join('        '+x for x in body.split('\n'))
            if not F:code+='\n        j'+('-=1' if reverse else '+=1')+'\n    i+=1'
            return pair('Read a and b on separate lines. Use nested '+kind+' loops. '+desc,code+post,[req]+extra,i,[[str(i%4+2),str(i%3+2)],[str(i%3+3),str(i%4+1)]])
        return make
    group('nested-'+kind,'Nested '+kind+' loops',8,25,'nested-'+kind,[
    [r('Print pairs i, j with i from 1 to a and j from 1 to b.','print(i,j)'),r('Print i+j for every pair.','print(i+j)',['Add']),r('Print i*j for every pair.','print(i*j)',['Mult'])],
    [r('Print pairs where i+j is even.','if (i+j)%2==0:\n    print(i,j)',['If','Mod']),r('Print pairs with i greater than j.','if i>j:\n    print(i,j)',['If','Gt']),r('Print every pair, with j descending from b to 1.','print(i,j)',reverse=True)],
    [r('Print the sum of all products i*j that are divisible by 3.','if (i*j)%3==0:\n    total+=i*j',['If','Mod','Mult'],pre='total=0\n',post='\nprint(total)'),r('Print pairs with an odd sum and an even product.','if (i+j)%2!=0 and (i*j)%2==0:\n    print(i,j)',['And','Mod']),r('Print the sum of squared differences (i-j)**2 for all pairs where i>j.','if i>j:\n    total+=(i-j)**2',['Pow','If'],pre='total=0\n',post='\nprint(total)')]
    ])
nested('for');nested('while')
def pattern(prompt,inner,i,req=['NestedFor','end']):
    code='n=int(input())\nfor i in range(1,n+1):\n'+inner+'\n    print()'
    return unary('Read n, a positive size. '+prompt+' Use nested for loops and end="".',code,req,i,[[str(i%4+2)],[str(i%3+4)]])
group('patterns','Pattern printing',9,27,'patterns',[
 [lambda i:pattern('Print an n by n square of stars.','    for j in range(n):\n        print("*",end="")',i),
 lambda i:pattern('Print an increasing left-aligned triangle of stars.','    for j in range(i):\n        print("*",end="")',i),
 lambda i:pattern('Print a decreasing left-aligned triangle of stars.','    for j in range(n-i+1):\n        print("*",end="")',i)],
 [lambda i:pattern('Print a right-aligned increasing star triangle.','    for j in range(n-i):\n        print(" ",end="")\n    for j in range(i):\n        print("*",end="")',i),
 lambda i:pattern('Print a centered pyramid with 1, 3, 5, ... stars.','    for j in range(n-i):\n        print(" ",end="")\n    for j in range(2*i-1):\n        print("*",end="")',i),
 lambda i:pattern('Print a number triangle: row i contains i repeated i times.','    for j in range(i):\n        print(i,end="")',i)],
 [lambda i:pattern('Print a hollow square: stars on the border, spaces inside.','    for j in range(1,n+1):\n        if i==1 or i==n or j==1 or j==n:\n            print("*",end="")\n        else:\n            print(" ",end="")',i,['NestedFor','end','If']),
 lambda i:pattern('Print a centered inverted pyramid: 2*n-1 stars on the first row, decreasing by 2.','    for j in range(i-1):\n        print(" ",end="")\n    for j in range(2*(n-i)+1):\n        print("*",end="")',i),
 lambda i:pattern('Print an increasing number triangle where each row starts at 1 and ends at i.','    for j in range(1,i+1):\n        print(j,end="")',i)]
])
group('number-logic','Number logic and counters',10,28,'count',[
 [lambda i:unary('Read a positive integer n. Count multiples of 3 from 1 to n. Print the count.','n=int(input())\ncount=0\nfor i in range(1,n+1):\n    if i%3==0:\n        count+=1\nprint(count)',['For','If','Mod','Add'],i),
 lambda i:unary('Read a positive integer. Print the sum of its digits.','n=int(input())\ntotal=0\nwhile n>0:\n    total+=n%10\n    n//=10\nprint(total)',['While','Mod','FloorDiv'],i,[[str(123+i)],[str(567+i)]]),
 lambda i:unary('Read a positive integer. Reverse its digits and print the reversed number.','n=int(input())\nrev=0\nwhile n>0:\n    rev=rev*10+n%10\n    n//=10\nprint(rev)',['While','Mod','FloorDiv'],i,[[str(124+i)],[str(560+i)]])],
 [lambda i:unary('Read a positive integer. Print True if its digits form a palindrome, False otherwise.','n=int(input())\noriginal=n\nrev=0\nwhile n>0:\n    rev=rev*10+n%10\n    n//=10\nprint(rev==original)',['While','Compare'],i,[[str(101+10*i)],[str(124+i)]]),
 lambda i:unary('Read a positive integer n. Count its factors and print the count.','n=int(input())\ncount=0\nfor i in range(1,n+1):\n    if n%i==0:\n        count+=1\nprint(count)',['For','If','Mod'],i),
 lambda i:unary('Read a three-digit positive integer. Print True if it is an Armstrong number.','n=int(input())\noriginal=n\ntotal=0\nwhile n>0:\n    total+=(n%10)**3\n    n//=10\nprint(total==original)',['While','Pow','Mod'],i,[[str([153,370,371,407][i%4])],[str(120+i)]])],
 [lambda i:unary('Read a positive integer n. Print True if it is prime, otherwise False. Count its factors.','n=int(input())\ncount=0\nfor i in range(1,n+1):\n    if n%i==0:\n        count+=1\nprint(count==2)',['For','If','Mod','Compare'],i,[[str([2,3,5,7,11,13,17,19,23,29][i])],[str(4+2*i)]]),
 lambda i:unary('Read a positive integer n. Print the first n Fibonacci numbers, starting 0 and 1.','n=int(input())\na=0\nb=1\nfor i in range(n):\n    print(a)\n    c=a+b\n    a=b\n    b=c',['For','Add','Assign'],i,[[str(i%5+4)],[str(i%4+6)]]),
 lambda i:unary('Read a positive integer n. Print True if the sum of its positive proper divisors equals n.','n=int(input())\ntotal=0\nfor i in range(1,n):\n    if n%i==0:\n        total+=i\nprint(total==n)',['For','If','Mod','Compare'],i,[['6'],[str(11+i)]])]
])
(ROOT/'app/coding-tests.json').write_text(json.dumps(groups,ensure_ascii=False,separators=(',',':'))+'\n')
print(f'Validated {sum(len(qs) for g in groups for qs in g["levels"])} questions across {len(groups)} topics, every reference solution and test case.')
