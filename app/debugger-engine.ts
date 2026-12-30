export type DebugInfo={kind:"syntax"|"runtime"|"output"|"hidden";type?:string;line?:number|null;detail?:string;actual?:string};
export type DebugResult={ok:boolean;output:string;message:string;debug?:DebugInfo|null};
export type Diagnosis={title:string;category:string;why:string;hint:string;line?:number;diff?:{line:number;expected?:string;actual?:string}};
const errorGuide:Record<string,[string,string]>={
 SyntaxError:["Python cannot parse the statement.","Check the indicated line and the one above it for missing punctuation, quotes, parentheses or colons."],
 IndentationError:["Python uses indentation to determine which statements belong to a block.","Indent the block after if, for, while or def consistently using four spaces."],
 TabError:["The block mixes tabs and spaces inconsistently.","Replace indentation with consistent spaces."],
 NameError:["Python tried to read a name that has not been defined.","Check spelling and capitalization; assign the variable before using it."],
 UnboundLocalError:["A local variable was read before it had a value in this function.","Initialize it before the expression that reads it."],
 TypeError:["The operation received a value of an incompatible type.","Check type() and convert input values only if the operation requires numbers."],
 ZeroDivisionError:["Division or modulo used zero as the divisor.","Check the denominator before performing the operation."],
 ValueError:["The operation received a value it cannot accept.","Check the input and conversion; for range(), the step cannot be zero."],
 IndexError:["The index is outside the sequence.","Check length and index; the last positive index is len(sequence) - 1."],
 KeyError:["The dictionary does not have the key being requested.","Check the key spelling or membership before accessing it."],
 AttributeError:["The object does not provide this attribute or method.","Check the type and the method available for that type."],
 RecursionError:["Recursive calls exceeded Python's recursion limit.","Check the base case and make sure each call moves toward it."],
 TimeoutError:["The program exceeded the execution limit.","Check the loop update, stopping condition, or recursive base case."],
 ImportError:["The requested module or member is unavailable in this browser lesson.","Use supported teaching modules or run external libraries locally."]
};
export function diagnose(code:string,r:DebugResult,expected?:string):Diagnosis{
 const d=r.debug,msg=r.message||"Unknown error";
 if(d?.kind==="hidden")return {title:"Additional test case failed",category:"Logic",why:"The sample may work, but a different test input did not pass.",hint:"Try zero, negative values (if allowed), boundary values, and repeated or empty inputs that the question permits. Hidden test data is not revealed."};
 if(/could not (start|run)|runtime unavailable|did not start|took too long|ran too long/i.test(msg)&&!d)return {title:"Execution interrupted",category:"Execution limit",why:"The Python worker failed to start or exceeded its time limit; no exact code error was verified.",hint:"Retry with a short program. If the issue continues, check loop conditions and updates."};
 const line=d?.line??Number(msg.match(/^Line\s+(\d+)/i)?.[1]||0);
 const at=line&&line<=code.split("\n").length?line:undefined;
 if(d?.kind==="syntax"||d?.kind==="runtime"){
  const kind=d.type||"Python error",guide=errorGuide[kind]||["Python stopped while executing this operation.","Inspect the indicated line and the current variable values using Visualize code."];
  const custom=/expected ':'/.test(d.detail||msg)? "Add a colon at the end of the block header on the indicated line.":/no (more|further) (sample )?input/i.test(msg)?"Check the number of input() calls and the supplied sample input.":guide[1];
  return {title:kind,category:d.kind==="syntax"?"Syntax":"Runtime",why:guide[0],hint:custom,line:at};
 }
 if(/required concept|concepts requested|hard-cod|not yet taught|taught later|only the|only .*available|this feature isn't supported/i.test(msg)&&d?.kind!=="output")return {title:"Exercise requirement",category:"Requirements",why:msg,hint:"Review the lesson and use the requested concept; matching output alone is not enough.",line:at};
 if(expected!==undefined&&(d?.kind==="output"||/output differs|check output line|output.*match/i.test(msg))){
  const actual=(d?.actual??r.output.replace(/\n$/,"")).replace(/\r\n/g,"\n"),wanted=expected.replace(/\r\n/g,"\n");const a=actual===""?[]:actual.split("\n"),b=wanted===""?[]:wanted.split("\n");let i=0;while(i<Math.max(a.length,b.length)&&a[i]===b[i])i++;
  if(i<Math.max(a.length,b.length)){
   const short=a.length<b.length,long=a.length>b.length;
   const hint=/\brange\s*\(/.test(code)&&(short||long)?"Check range(start, stop, step). The stop value is excluded. Trace the number of iterations.":/\bwhile\b/.test(code)&&(short||long)?"Check initial values, the while condition and the update. Trace the loop iterations.":a[i]?.trim()===b[i]?.trim()?"Check spaces and newline placement in print().":"Trace the variable and condition that produce this output line. Compare it with the question.";
   return {title:"Output mismatch",category:"Logic",why:short?"Your program printed fewer lines than expected.":long?"Your program printed extra lines.":"The first differing output line does not match the required value.",hint,diff:{line:i+1,expected:b[i],actual:a[i]}};
  }
 }
 const inferred=Object.keys(errorGuide).find(k=>msg.includes(k));if(inferred)return {title:inferred,category:"Python error",why:errorGuide[inferred][0],hint:errorGuide[inferred][1],line:at};
 return {title:"Review checker feedback",category:"Code check",why:msg,hint:"Use the highlighted output and review the relevant concept. The exact faulty line could not be determined.",line:at};
}
