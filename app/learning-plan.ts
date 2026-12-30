export const levels=[
 ["beginner","Absolute beginner","I've never written Python code."],
 ["basic","Basic knowledge","I know variables, operators and basic syntax."],
 ["intermediate","Intermediate","I can use loops, collections and functions."],
 ["advanced","Advanced","I want to improve my advanced Python and project skills."]
] as const;
export const goals=[
 ["master","Master Python from A to Z","Learn the complete language step by step."],
 ["placement","Campus placement preparation","Build confidence in coding assessments."],
 ["logic","Coding and logical thinking","Strengthen problem-solving skills."],
 ["projects","Build real-world projects","Put Python into practical applications."],
 ["career","Prepare for a software career","Develop professional programming skills."],
 ["ai","AI, ML and Data Science","Build the Python foundation for specialization."]
] as const;
export const times=[["30","30 minutes"],["60","1 hour"],["120","1–2 hours"],["240","3–4 hours"],["360","5–6 hours"],["flexible","Flexible schedule"]] as const;
export const languages=[["english","English"],["telugu","Telugu"],["both","English + Telugu"]] as const;
export type Preferences={level:string;goal:string;time:string;language:string};
export const defaultPreferences:Preferences={level:"beginner",goal:"master",time:"120",language:"english"};
type Question={id:string;group:number;prompt:string;code?:string;options:string[];answer:number;explanation:string};
export const questions:Question[]=[
 {id:"f1",group:0,prompt:"What is printed by this statement?",code:'print("Python")',options:["Python",'"Python"',"Nothing","An error"],answer:0,explanation:"print() displays the string without its surrounding quotes."},
 {id:"f2",group:0,prompt:"What is the value of x after the assignment?",code:"x = 4\nx = x + 3",options:["4","7","3","43"],answer:1,explanation:"The previous value 4 is increased by 3 and reassigned."},
 {id:"f3",group:0,prompt:"What is the data type of 3.5?",options:["int","str","bool","float"],answer:3,explanation:"A number written with a decimal point is a float."},
 {id:"o1",group:1,prompt:"What is the output?",code:"print(17 % 5)",options:["3","2","5","0"],answer:1,explanation:"The remainder when 17 is divided by 5 is 2."},
 {id:"o2",group:1,prompt:"Which expression checks if x equals 10?",options:["x = 10","x != 10","x == 10","x >= 10"],answer:2,explanation:"== compares two values for equality."},
 {id:"o3",group:1,prompt:"What is the output?",code:"print(2 + 3 * 4)",options:["20","14","24","11"],answer:1,explanation:"Multiplication is evaluated before addition."},
 {id:"l1",group:2,prompt:"What does this program print?",code:"for i in range(1, 4):\n    print(i)",options:["1, 2, 3, 4","0, 1, 2, 3","1, 2, 3","4"],answer:2,explanation:"range excludes its stop value, so the loop visits 1, 2 and 3."},
 {id:"l2",group:2,prompt:"What does continue do inside a loop?",options:["Ends the entire loop","Skips to the next iteration","Pauses the program","Repeats the previous line"],answer:1,explanation:"continue skips the rest of the current iteration."},
 {id:"l3",group:2,prompt:"What is printed?",code:"n = 1\nwhile n < 4:\n    n = n + 1\nprint(n)",options:["3","1","5","4"],answer:3,explanation:"The loop stops when n reaches 4."},
 {id:"c1",group:3,prompt:"What is printed?",code:"items = [10, 20, 30]\nprint(items[1])",options:["10","20","30","An error"],answer:1,explanation:"List indexing starts at zero."},
 {id:"c2",group:3,prompt:"What does this function return?",code:"def double(x):\n    return x * 2\ndouble(5)",options:["5","2","10","None"],answer:2,explanation:"The value returned is 5 multiplied by 2."},
 {id:"c3",group:3,prompt:"Which collection uses key-value pairs?",options:["List","Dictionary","Tuple","Set"],answer:1,explanation:"A dictionary maps keys to values."},
 {id:"a1",group:4,prompt:"Which keyword is used to produce a value from a generator?",options:["return","pass","yield","raise"],answer:2,explanation:"yield produces a value and suspends generator execution."},
 {id:"a2",group:4,prompt:"What does a with statement typically help manage?",options:["Resource setup and cleanup","Integer arithmetic","Loop counters","String indexing"],answer:0,explanation:"Context managers handle entry and exit, such as closing files."},
 {id:"a3",group:4,prompt:"What does an exception handler do?",options:["Makes all code faster","Handles a matching exception","Deletes a function","Automatically fixes every bug"],answer:1,explanation:"An except block handles a matching exception."}
];
export const groups=["Python fundamentals","Operators and expressions","Control flow and loops","Collections and functions","Advanced Python"];
export function diagnosticFor(level:string){return questions.filter(q=>q.group<(({beginner:0,basic:2,intermediate:4,advanced:5} as Record<string,number>)[level]??0));}
export type Answers=Record<string,number>;
export type Plan={preferences:Preferences;answers:Answers;assessment:{correct:number;total:number;recommendation:string;group:number;results:{topic:string;correct:number;total:number}[]};updatedAt:number};
export function validatePreferences(v:unknown):v is Preferences{
 if(!v||typeof v!=="object")return false;const p=v as Preferences;
 return levels.some(x=>x[0]===p.level)&&goals.some(x=>x[0]===p.goal)&&times.some(x=>x[0]===p.time)&&languages.some(x=>x[0]===p.language);
}
export function buildPlan(preferences:Preferences,answers:Answers,updatedAt=Date.now()):Plan{
 const quiz=diagnosticFor(preferences.level),results=groups.flatMap((topic,i)=>{const qs=quiz.filter(q=>q.group===i);return qs.length?[{topic,correct:qs.filter(q=>answers[q.id]===q.answer).length,total:qs.length}]:[]});
 const gap=results.findIndex(g=>g.correct<g.total);
 const group=quiz.length===0?0:gap>=0?gap:Math.min(results.length,groups.length-1);
 return {preferences,answers,assessment:{correct:results.reduce((a,b)=>a+b.correct,0),total:quiz.length,recommendation:groups[group],group,results},updatedAt};
}
export function label(items:readonly (readonly string[])[],value:string){return items.find(x=>x[0]===value)?.[1]||value;}
