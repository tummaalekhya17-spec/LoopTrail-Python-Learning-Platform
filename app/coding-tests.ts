import bank from "./coding-tests.json";
export type TestCase={input:string[];expected:string};
export type CodingQuestion={id:string;prompt:string;level:number;part:number;require:string[];cases:TestCase[];solution:string};
export type TestTopic={id:string;title:string;part:number;learn:string;levels:CodingQuestion[][]};
export const testTopics:TestTopic[]=bank;
export const levelNames=["Easy","Medium","Hard"];
export type TestState={position:number;passed:number[];drafts:Record<string,string>};
export const emptyTest:TestState={position:0,passed:[],drafts:{}};
export const testKey=(topic:string,level:number)=>topic+":"+level;
export function validKey(key:string){return testTopics.some(t=>[0,1,2].some(l=>testKey(t.id,l)===key));}
export function validState(s:any):s is TestState{return !!s&&Number.isInteger(s.position)&&s.position>=0&&s.position<=10&&Array.isArray(s.passed)&&s.passed.length<=10&&s.passed.every((x:any)=>Number.isInteger(x)&&x>=0&&x<10)&&s.drafts&&typeof s.drafts==="object"&&!Array.isArray(s.drafts)&&Object.keys(s.drafts).length<=10&&Object.entries(s.drafts).every(([k,v])=>/^[0-9]$/.test(k)&&typeof v==="string"&&v.length<=8000);}
