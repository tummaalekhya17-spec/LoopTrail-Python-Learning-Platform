import {lessons,type Lesson} from "./concepts";
import {teaching} from "./lesson-depth";

export type TutorContext={topic:string;lessonId?:string;question?:string;code?:string;expected?:string;output?:string;diagnostic?:string;solution?:string};
export type SyntaxCheck={valid:boolean;line?:number;message?:string;source?:string};
type Lang="en-IN"|"te-IN";
const norm=(t:string)=>t.toLowerCase().replace(/[^a-z0-9\u0c00-\u0c7f]+/g," ").trim();
const aliases:Record<string,string[]>={
 print:["print","printing","print function"],variables:["variable","variables","assignment"],types:["data type","data types","type()"],convert:["type conversion","casting","int()","float()"],input:["input()","input function","read input"],split:["split()","split"],map:["map()","map"],arithmetic:["operators","modulo","remainder","floor division"],precedence:["precedence","bodmas"],compare:["comparison","compare"],logical:["logical operators","and or not"],if:["if statement","if condition"],else:["if else","else statement"],elif:["elif"],"nested-if":["nested if"],for:["for loop","range()","range"],while:["while loop"],sum:["running total","accumulator","factorial"],break:["break"],continue:["continue"],pass:["pass"],"nested-for":["nested for","nested loops"],"nested-while":["nested while"],end:["end parameter","end="],"patterns":["pattern printing","star pattern"],count:["counter","counting","count"]
};
const exactAliases=Object.entries(aliases).flatMap(([id,terms])=>terms.map(term=>({id,term:norm(term)}))).sort((a,b)=>b.term.length-a.term.length);
function lessonFor(q:string,c:TutorContext):Lesson|undefined{
 const n=" "+norm(q)+" ";
 const matches=exactAliases.filter(a=>n.includes(" "+a.term+" "));
 // Distinctive full titles are preferred for advanced concepts.
 const title=lessons.filter(l=>norm(l.title).length>=5&&n.includes(" "+norm(l.title)+" ")).sort((a,b)=>b.title.length-a.title.length)[0];
 if(title&&(!matches[0]||title.title.length>=matches[0].term.length))return title;
 if(matches[0])return lessons.find(l=>l.id===matches[0].id);
 const words=norm(q).split(" ").filter(w=>w.length>=4&&!["what","explain","about","please","python","difference","example","concept","meaning","help","understand","code","output","provide","show","does","this","that","work","works"].includes(w));
 if(words.length){const ranked=lessons.map(l=>({l,score:words.filter(w=>norm(l.title).split(" ").includes(w)).length})).sort((a,b)=>b.score-a.score);if(ranked[0]?.score>=Math.min(2,words.length)&&ranked[0].score>(ranked[1]?.score||0))return ranked[0].l}
 return undefined;
}
export const activeLesson=(c:TutorContext)=>lessons.find(l=>l.id===c.lessonId)||lessons.find(l=>norm(l.title)===norm(c.topic))||lessonFor(c.topic,{topic:""});
export function codeInQuestion(q:string):string|undefined{const m=q.match(/```(?:python|py)?\s*\n([\s\S]*?)```/i);if(m)return m[1].trimEnd();return undefined}
export function shouldCheck(q:string){return /(?:NameError|TypeError|ValueError|IndexError|KeyError|ZeroDivisionError|SyntaxError|IndentationError)|\b(code|error|mistake|debug|wrong|syntax|fix|check|output|indentation|run|traceback)\b|తప్పు|ఎర్రర్|కోడ్|పొరపాటు/i.test(q)||!!codeInQuestion(q)}
const clip=(x:string,n=420)=>x.length>n?x.slice(0,n)+"…":x;
const fmt=(x:string|undefined)=>x===undefined?"Not available":x===""?"(No output)":clip(x,240);
function outputCheck(c:TutorContext,te:boolean){
 if(c.diagnostic&&!c.output&&c.expected!==undefined&&!/success|matched|passed/i.test(c.diagnostic))return (te?"Runner feedback: ":"Runner feedback: ")+c.diagnostic+"\n"+(te?"Codeని సరిచేసి మళ్ళీ Run చేయండి.":"Use this feedback to fix the code, then run it again.");
 if(c.output===undefined)return te?"ముందుగా Run code నొక్కండి. ఆ తరువాత actual outputని expected outputతో పోల్చగలను.":"Run the code first. I can compare the resulting output with the expected output.";
 if(c.expected===undefined)return (te?"Actual output:\n":"Actual output:\n")+fmt(c.output)+"\n"+(te?"ఈ exerciseకి expected output లేదు.":"There is no expected output to compare for this exercise.");
 const a=c.output.replace(/\r\n/g,"\n"),b=c.expected.replace(/\r\n/g,"\n");
 if(a===b)return te?"Actual output, expected output రెండూ సరిపోయాయి! Submit code చేయడానికి ముందు question requirements కూడా check చేయండి.":"The actual output exactly matches the expected output. Check that your code uses the required concepts, then submit it.";
 const aa=a.split("\n"),bb=b.split("\n"),n=Array.from({length:Math.max(aa.length,bb.length)},(_,i)=>i).find(i=>aa[i]!==bb[i])!;
 return (te?"మొదటి తేడా output line ":"First difference at output line ")+(n+1)+".\nExpected: "+(bb[n]===undefined?"(no line)":JSON.stringify(bb[n]))+"\nActual: "+(aa[n]===undefined?"(no line)":JSON.stringify(aa[n]))+"\n"+(te?"ఆ lineని print చేసే statement, loop range లేదా condition check చేయండి. Spaces కూడా ముఖ్యం.":"Trace the statement, loop range or condition producing this line. Check whitespace and missing/extra lines.");
}
export function answerTutor(question:string,c:TutorContext,language:Lang,syntax?:SyntaxCheck):string{
 const q=question.trim(),te=language==="te-IN",n=norm(q),current=activeLesson(c),target=lessonFor(q,c),l=target||current,code=codeInQuestion(q)||c.code||"";
 const say=(en:string,t:string)=>te?t:en;
 if(!q)return say("Type a Python question first.","ముందుగా Python doubt టైప్ చేయండి.");
 if(/\b(hello|hi|hey|namaste)\b/i.test(q)&&n.split(" ").length<=3)return say("Hi! Ask me a Python concept, request a hint, or ask me to find a code error.","నమస్తే! Python concept, hint లేదా code error గురించి అడగండి.");
 if(/\b(thank you|thanks)\b/i.test(q))return say("You're welcome. Try the next step yourself!","పర్వాలేదు! తరువాతి step మీరే ప్రయత్నించండి.");
 if(syntax&&!syntax.valid&&shouldCheck(q))return say("Python syntax check","Python syntax check")+(syntax.line?" · Line "+syntax.line:"")+"\n"+syntax.message+(syntax.source?"\n"+syntax.source:"")+"\n"+say("Fix this syntax issue first. Then run the code to check the logic.","ముందుగా ఈ syntax error సరిచేయండి. తరువాత code run చేసి logic check చేయండి.");
 if(/\b(full solution|give me (the )?(code|solution)|show (the )?(solution|answer)|solve (this|it)|complete code|correct(ed)? code)\b|పూర్తి కోడ్|సొల్యూషన్/i.test(q)){
   if(c.solution)return say("Reference solution for this exact exercise. Try to explain each line before copying it.","ఈ exerciseకి reference solution. ప్రతి line అర్థం చేసుకుని ప్రయత్నించండి.")+"\n\n"+c.solution;
   return say("I don't have a verified reference solution for this exact question. I can give a hint or explain a relevant worked example.","ఈ questionకి verified solution లేదు. Hint లేదా worked example వివరించగలను.")+(l?"\n\n"+l.example:"");
 }
 const errorGuides:Record<string,[string,string]> = {
 NameError:["A name has not been defined. Check spelling, capitalization and assignment before use.","Variable name define చేశారా, spelling మరియు capitalization సరైనవా చూడండి."],
 TypeError:["An operation received an incompatible type. Check the values with type() and convert only if appropriate.","Operationకి సరిపోని data type వచ్చింది. type() తో check చేసి అవసరమైతే convert చేయండి."],
 ValueError:["The type is acceptable but the value is invalid. For example int('hello') cannot convert text to an integer.","Data type సరిపోతుంది కానీ value సరిపోదు. ఉదాహరణ: int('hello')."],
 IndexError:["The index is outside the sequence. Valid nonnegative indexes run from 0 to len(sequence)-1.","Index sequence పరిధి దాటింది. 0 నుంచి len(sequence)-1 వరకు check చేయండి."],
 KeyError:["The dictionary does not contain the requested key. Check membership before accessing it.","Dictionaryలో key ఉందో లేదో check చేయండి."],
 ZeroDivisionError:["The divisor is zero. Check the denominator before division or modulo.","Denominator 0 ఉందో చూడండి. 0తో divide లేదా modulo చేయకూడదు."],
 IndentationError:["Check indentation after colons and align statements in the same block. Avoid mixing tabs and spaces.","Colon తర్వాత indentation మరియు block alignment check చేయండి. Tabs, spaces కలపవద్దు."],
 SyntaxError:["Check missing colons, quotes, brackets and valid statement syntax. Read the indicated line and the line before it.","Colon, quotes, brackets మరియు syntax check చేయండి. Error line మరియు ముందు line చూడండి."]
 };
 const errorName=Object.keys(errorGuides).find(k=>new RegExp(k,"i").test(q));
 if(errorName)return errorName+"\n"+say(...errorGuides[errorName])+ (c.diagnostic?"\nRunner feedback: "+c.diagnostic:"");
 const range=q.match(/range\s*\(\s*(-?\d+)\s*(?:,\s*(-?\d+)\s*)?(?:,\s*(-?\d+)\s*)?\)/i);
 if(range){const start=range[2]===undefined?0:Number(range[1]),stop=Number(range[2]??range[1]),step=Number(range[3]??1);if([start,stop,step].every(Number.isSafeInteger)){if(step===0)return say("range() step cannot be 0; Python raises ValueError.","range() step 0 ఉండకూడదు; ValueError వస్తుంది.");const vals:number[]=[];let i=start;for(;vals.length<20&&(step>0?i<stop:i>stop);i+=step)vals.push(i);return say("Start: ","మొదటి value: ")+start+"\nStop (excluded): "+stop+"\nStep: "+step+"\n"+say("Values: ","వచ్చే values: ")+(vals.join(", ")||"(empty)")+(vals.length===20&&(step>0?i<stop:i>stop)?", …":"")+"\n"+say("The stop value is never included.","Stop value ఎప్పుడూ include కాదు.");}}
 if(/\b(difference|versus|vs|compare)\b|తేడా/i.test(q)){
   if(/\bfor\b/.test(n)&&/\bwhile\b/.test(n))return say("for iterates over a sequence or range. while repeats while its condition is true. For while, initialize the variable, test the condition, and update it to avoid an infinite loop.","for loop sequence/range మీద iterate అవుతుంది. while loop condition True ఉన్నంత వరకు నడుస్తుంది. while లో initialization, condition, update గుర్తుంచుకోండి.");
   if(/\bbreak\b/.test(n)&&/\bcontinue\b|\bpass\b/.test(n))return say("break exits the nearest loop. continue skips the rest of the current iteration. pass does nothing and execution continues normally.","break దగ్గరి loop నుంచి బయటకు వస్తుంది. continue current iteration మిగతా భాగాన్ని skip చేస్తుంది. pass ఏ పని చేయదు; execution కొనసాగుతుంది.");
   if(/\bsplit\b/.test(n)&&/\bmap\b/.test(n))return say("split() separates text into strings. map(int, input().split()) converts every separated string into an integer.","split() text ని విడదీస్తుంది; values strings గానే ఉంటాయి. map(int, input().split()) ప్రతి valueని integerగా convert చేస్తుంది.");
 }
 if(/\b(output|wrong|error|mistake|debug|check (my )?code|not working|fix)\b|తప్పు|ఎర్రర్|అవుట్‌పుట్/i.test(q)){
   if(c.diagnostic&&!/success|matched|passed/i.test(c.diagnostic))return say("Runner feedback: ","Runner feedback: ")+c.diagnostic+"\n\n"+outputCheck(c,te);
   if(c.output!==undefined)return outputCheck(c,te);
   if(syntax?.valid)return say("The code passed Python's syntax check. Syntax alone does not prove the logic is correct. Run it to compare outputs. ","Code syntax correct. Logic correct అని దీని ద్వారా నిర్ధారించలేం. Run చేసి outputs పోల్చండి. ")+(current?"\n"+current.mistake:"");
   if(!code)return say("Enter or paste code in the editor first. Then ask me to check it.","ముందుగా editorలో code రాయండి. తరువాత check చేయమని అడగండి.");
 }
 if(/\b(hint|stuck|start|approach|logic)\b|సూచన|ఎలా మొదలు/i.test(q)&&current&&!target){
   return say("Hint — don't write the full answer yet.","Hint — ఇప్పుడే పూర్తి solution రాయవద్దు.")+"\n"+say("1. Read the requested input and expected output. ","1. Input, expected output అర్థం చేసుకోండి. ")+"\n2. "+current.why+"\n3. "+current.mistake+"\n"+say("Try using this syntax:","ఈ syntax ఉపయోగించి ప్రయత్నించండి:")+"\n"+current.syntax;
 }
 if(/\b(dry run|trace|step by step|walkthrough)\b|డ్రై రన్/i.test(q)&&l)return say("Dry run of the lesson's worked example (not a trace of your current code):","Lesson example యొక్క dry run (మీ current code trace కాదు):")+"\n"+l.example+"\n\n"+l.trace.map((t,i)=>(i+1)+". "+t).join("\n")+"\n\nOutput:\n"+fmt(l.output);
 if(l&&(target||/^(explain this concept|explain this lesson|help me understand|explain this|what is this concept)[.!?]*$/i.test(q))){
 const d=teaching(l);return l.title+"\n\n"+(te&&l.te?l.te:l.why)+"\n\n"+say("How it works","ఎలా పనిచేస్తుంది")+"\n"+d.working+"\n\nSyntax:\n"+l.syntax+"\n\n"+say("Worked example","Example")+"\n"+l.example+"\n\nOutput:\n"+fmt(l.output)+"\n\n"+say("Watch out: ","జాగ్రత్త: ")+l.mistake;
 }
 return say("I couldn't confidently match this question to a built-in Python topic. Ask a more specific question, such as “Explain range(1, 6)”, “Give me a hint”, “Why is my output wrong?”, or paste the error message. This tutor uses the course and code checks, not a generative AI model.","ఈ doubtకి సరైన built-in topic దొరకలేదు. “Explain range(1, 6)”, “Give me a hint”, “Why is my output wrong?” అని అడగండి లేదా error message paste చేయండి. ఇది course ఆధారిత tutor; generative AI కాదు.");
}

export function progressiveHint(context:TutorContext,level:number,language:Lang){
 const lesson=activeLesson(context),te=language==="te-IN",prefix=te?"సూచన ":"Hint ";
 if(level===1)return prefix+"1 · "+(te?"Concept గుర్తు చేసుకోండి. Input మరియు expected outputని గుర్తించండి.":"Concept reminder: identify the input, expected output and the operation connecting them.")+(lesson?"\n"+(te&&lesson.te?lesson.te:lesson.why):"");
 if(level===2)return prefix+"2 · "+(te?"ముందుగా ఒక sample inputని చేతితో solve చేయండి. ప్రతి intermediate valueని రాయండి.":"Trace one sample input by hand. Write down the intermediate values and the final result.")+(lesson?"\n"+lesson.mistake:"");
 if(level===3)return prefix+"3 · "+(te?"Syntax ఉపయోగించి చిన్న stepsలో code రాయండి.":"Guided approach: implement each step, then check an edge case before submitting.")+(lesson?"\n"+lesson.syntax:"")+(context.diagnostic?"\nRunner feedback: "+context.diagnostic:"")+(context.expected!==undefined?"\nExpected output: "+fmt(context.expected):"");
 return context.solution?(te?"Reference solution (మీరు కోరినందున):":"Reference solution, shown only after your explicit request:")+"\n"+context.solution:(te?"Verified solution అందుబాటులో లేదు.":"No verified solution is available for this exercise.");
}
