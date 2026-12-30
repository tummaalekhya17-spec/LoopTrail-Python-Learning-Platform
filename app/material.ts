export type Lesson={text:string,example:string,out:string}
export type Task={title:string,ask:string,ref:string,expected:string,rule:string,explain:string,lesson?:Lesson}
export type Topic={name:string,level:number,total:number,start:number,info:string,example:string,out:string,tasks:Task[]}
export const topics:Record<string,Topic>={}
function add(key:string,name:string,level:number,total:number,start:number,info:string,example:string,out:string,tasks:Task[]=[]){
 topics[key]={name,level,total,start,info,example,out,tasks}
}
add("for","For loops",3,30,30,"A for loop repeats a step for each value in a range. The last number in range is excluded. You finished 10 questions each at Easy, Medium and Hard.","for i in range(1, 4):\n    print(i)","1\n2\n3")
add("while","While loops",3,30,30,"A while loop repeats while a condition is true. Change the loop variable so the condition can become false. You finished 10 questions at each of three levels.","i = 3\nwhile i > 0:\n    print(i)\n    i = i - 1","3\n2\n1")
add("break","Break",1,10,10,"Break exits the nearest loop immediately. You finished the shared advanced set on break, continue and pass. The separate mastery set is saved below.","for i in range(1, 6):\n    if i == 3:\n        break\n    print(i)","1\n2")
add("continue","Continue",1,10,10,"Continue skips the rest of this turn of the loop. In a while loop, remember to update the variable before you skip. This score is from the shared advanced set.","for i in range(1, 5):\n    if i == 2:\n        continue\n    print(i)","1\n3\n4")
add("pass","Pass",1,10,10,"Pass does nothing. The next line still runs, so 2 is printed as well. This score is from the shared advanced set.","for i in range(1, 4):\n    if i == 2:\n        pass\n    print(i)","1\n2\n3")
const control:Task[]=[[45,7,3,4],[36,6,2,5],[42,8,3,5],[50,7,4,6]].map(([stop,skip,a,b],i)=>{
 const loop=i%2?"for":"while"
 const test="if (i % "+a+" == 0 or i % "+b+" == 0) and not (i % "+a+" == 0 and i % "+b+" == 0):\n        print(i)"
 const ref=(i%2?"for i in range(1, 61):":"i = 1\nwhile i <= 60:")+"\n    if i == "+stop+":\n        break\n    if i % "+skip+" == 0:\n"+(i%2?"":"        i = i + 1\n")+"        continue\n    "+test+(i%2?"":"\n    i = i + 1")
 const expected=Array.from({length:stop-1},(_,j)=>j+1).filter(n=>n%skip&&(n%a===0)!==(n%b===0)).join("\n")
 return {title:"Stop and skip",ask:"Use a "+loop+" loop starting at 1. Break at "+stop+". Use continue to skip multiples of "+skip+". Print numbers divisible by exactly one of "+a+" and "+b+".",ref,expected,rule:loop+" control",explain:"Check the stopping number first. Skip the unwanted multiples. If both divisibility tests are true, leave that number out."}
})
add("mastery","Loop control mastery",2,10,6,"Combine break and continue. Break stops the loop. Continue skips a turn. Pass simply leaves a block empty. This is the second set for all three topics.","for i in range(1, 8):\n    if i == 5:\n        break\n    if i == 2:\n        continue\n    print(i)","1\n3\n4",control)
function pairs(loop:string,a:number,b:number,condition:string,test:string,match:(x:number,y:number)=>boolean):Task{
 const rows=[]
 for(let x=1;x<=a;x++)for(let y=1;y<=b;y++)if(match(x,y))rows.push(x+" "+y)
 const ref=loop==="for"?"for i in range(1, "+(1+a)+"):\n    for j in range(1, "+(1+b)+"):\n        if "+test+":\n            print(i, j)":"i = 1\nwhile i <= "+a+":\n    j = 1\n    while j <= "+b+":\n        if "+test+":\n            print(i, j)\n        j = j + 1\n    i = i + 1"
 return {title:"Matching pairs",rule:loop+" "+loop,ask:"Use nested "+loop+" loops. Let i go from 1 to "+a+" and j from 1 to "+b+". Print i and j when "+condition+".",ref,expected:rows.join("\n"),explain:"Start j at 1 for each new i. Test each pair inside the inner loop. Only matching pairs should print."}
}
const nf="for i in range(1, 3):\n    for j in range(1, 3):\n        print(i, j)"
const nw="i = 1\nwhile i <= 2:\n    j = 1\n    while j <= 2:\n        print(i, j)\n        j = j + 1\n    i = i + 1"
const pairOut="1 1\n1 2\n2 1\n2 2"
add("nf","Nested for loops",3,15,12,"The inner for loop finishes its whole range for each value of the outer loop. Your last recorded answer was Question 12. Resume at the first skipped question.",nf,pairOut,[
 pairs("for",6,6,"i is even, j is divisible by 3 and their sum is greater than 7","i % 2 == 0 and j % 3 == 0 and i + j > 7",(i,j)=>i%2===0&&j%3===0&&i+j>7),
 pairs("for",6,5,"i is greater than j and their product is divisible by 4","i > j and i * j % 4 == 0",(i,j)=>i>j&&i*j%4===0),
 pairs("for",7,6,"their sum is odd and their product is divisible by 3","(i + j) % 2 != 0 and i * j % 3 == 0",(i,j)=>(i+j)%2!==0&&i*j%3===0)])
add("nw","Nested while loops",2,15,7,"Reset the inner variable at the start of each outer turn. Update each variable inside its own loop. Your last recorded answer was Question 7.",nw,pairOut,[
 pairs("while",4,4,"i is greater than j","i > j",(i,j)=>i>j),
 pairs("while",3,5,"their sum is divisible by 3","(i + j) % 3 == 0",(i,j)=>(i+j)%3===0),
 pairs("while",4,4,"their product is odd","i * j % 2 != 0",(i,j)=>i*j%2!==0),
 pairs("while",5,4,"i is less than j and their sum is odd","i < j and (i + j) % 2 != 0",(i,j)=>i<j&&(i+j)%2!==0),
 pairs("while",5,5,"both numbers are even and different","i % 2 == 0 and j % 2 == 0 and i != j",(i,j)=>i%2===0&&j%2===0&&i!==j),
 pairs("while",6,4,"their sum is greater than 5 and their product is even","i + j > 5 and i * j % 2 == 0",(i,j)=>i+j>5&&i*j%2===0),
 pairs("while",5,5,"i is odd, j is even and i is greater than j","i % 2 != 0 and j % 2 == 0 and i > j",(i,j)=>i%2!==0&&j%2===0&&i>j),
 pairs("while",6,6,"their product is divisible by 3 and their sum is even but less than 10","i * j % 3 == 0 and (i + j) % 2 == 0 and i + j < 10",(i,j)=>i*j%3===0&&(i+j)%2===0&&i+j<10)])
add("mixed","Mixed nested loops",3,15,15,"Use a for loop inside a while loop, or a while loop inside a for loop. You finished all five questions in each level.","for i in range(1, 3):\n    j = 1\n    while j <= 2:\n        print(i, j)\n        j = j + 1",pairOut)
add("end","The end parameter",1,1,1,'By default, print starts a new line after each value. With end="", the next value stays on the same line. An empty print() moves to the next line.','print(1, end="")\nprint(2, end="")\nprint()\nprint(3)',"12\n3")
add("star","Star patterns",3,12,12,"The outer loop handles the rows. The inner loop prints stars or spaces. You finished 8 revision questions independently and 4 with guidance.",'for i in range(1, 4):\n    for j in range(1, i + 1):\n        print("*", end="")\n    print()',"*\n**\n***")
const numbers:Task[]=[]
function number(title:string,loop:string,rows:string,cols:string,value:string,expected:string,text:string,example:string,out:string){
 const ref="for i in range("+rows+"):\n    for j in range("+cols+'):\n        print('+value+', end="")\n    print()'
 numbers.push({title,rule:"for for pattern",ask:"Use two nested for loops. "+loop,ref,expected,explain:text,lesson:{text,example,out}})
}
number("Repeated row numbers","Print five rows. Repeat each row number as many times as its value.","1, 6","1, i + 1","i","1\n22\n333\n4444\n55555","The outer loop picks the row number i. The inner loop runs i times. Print i each time. Use an empty print() after the inner loop to start a new row.",'for i in range(1, 4):\n    for j in range(1, i + 1):\n        print(i, end="")\n    print()',"1\n22\n333")
number("Numbers in order","Start each row at 1 and finish at the row number. Print five rows.","1, 6","1, i + 1","j","1\n12\n123\n1234\n12345","Print j to show the changing column number. Each new row starts with j equal to 1.",'for i in range(1, 4):\n    for j in range(1, i + 1):\n        print(j, end="")\n    print()',"1\n12\n123")
number("Shorter rows","Start with five copies of 5. Reduce the row number and the row length by one each time.","5, 0, -1","1, i + 1","i","55555\n4444\n333\n22\n1","A step of -1 makes the outer loop go backwards. The inner loop still repeats i times.",'for i in range(3, 0, -1):\n    for j in range(1, i + 1):\n        print(i, end="")\n    print()',"333\n22\n1")
number("Shorter sequences","Start each row at 1. Shorten the sequence from five digits to one.","5, 0, -1","1, i + 1","j","12345\n1234\n123\n12\n1","The outer number decreases. Each row still goes from 1 up to i, so print the inner number j.",'for i in range(3, 0, -1):\n    for j in range(1, i + 1):\n        print(j, end="")\n    print()',"123\n12\n1")
number("Backwards rows","Start each row at the row number and go down to 1. Print five rows.","1, 6","i, 0, -1","j","1\n21\n321\n4321\n54321","Use a negative step in the inner loop. Start j at i and stop before 0.",'for i in range(1, 4):\n    for j in range(i, 0, -1):\n        print(j, end="")\n    print()',"1\n21\n321")
add("number","Number patterns",1,5,0,numbers[0].explain,numbers[0].lesson!.example,numbers[0].lesson!.out,numbers)
const counting:Task[]=[["even",2,12],["a multiple of 3",3,20],["a multiple of 5",5,33]].map(([word,m,n],idx)=>{
 const loop=idx===2?"while":"for"
 const ref="count = 0\n"+(idx===2?"i = 1\nwhile i <= "+n+":":"for i in range(1, "+(+n+1)+"):")+"\n    if i % "+m+" == 0:\n        count = count + 1\n"+(idx===2?"    i = i + 1\n":"")+"print(count)"
 const text="A counter stores how many times something happens. Start count at 0. Add 1 only when the number matches. Print the final count after the loop."+(idx===2?" In a while loop, move i forward on every turn, even when the condition is false.":"")
 return {title:"Count the matches",rule:loop+" counter",ask:"Use a "+loop+" loop and a counter. From 1 to "+n+", add 1 each time the number is "+word+". Print only the final count.",ref,expected:String(Math.floor(+n/+m)),explain:text,lesson:{text,example:idx===2?"count = 0\ni = 1\nwhile i <= 6:\n    if i % 2 == 0:\n        count = count + 1\n    i = i + 1\nprint(count)":"count = 0\nfor i in range(1, 7):\n    if i % 2 == 0:\n        count = count + 1\nprint(count)",out:"3"}}
})
add("counter","Counters",1,3,0,counting[0].explain,counting[0].lesson!.example,"3",counting)
