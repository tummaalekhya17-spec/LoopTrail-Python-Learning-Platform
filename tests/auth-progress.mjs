import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {Miniflare} from 'miniflare';
const root=process.cwd(), dir=path.join(root,'dist/server');
function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)])}
const modules=[path.join(dir,'index.js'),...walk(dir).filter(p=>p!==path.join(dir,'index.js'))].filter(p=>/\.(m?js)$/.test(p)).map(p=>({type:'ESModule',path:p}));
const mf=new Miniflare({modules,modulesRoot:dir,compatibilityDate:'2026-01-01',compatibilityFlags:['nodejs_compat'],d1Databases:{DB:'lt-auth-test'}});
try{
const db=await mf.getD1Database('DB');
for(const p of fs.readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())for(const sql of fs.readFileSync('drizzle/'+p,'utf8').split('--> statement-breakpoint').map(x=>x.trim()).filter(Boolean))await db.prepare(sql).run();
const base='https://looptrail.test';
async function get(p,c=''){return mf.dispatchFetch(base+p,{headers:{cookie:c},redirect:'manual'})}
async function post(p,body,c='',json=false,origin=base){return mf.dispatchFetch(base+p,{method:'POST',headers:{origin,cookie:c,'content-type':json?'application/json':'application/x-www-form-urlencoded'},body:json?JSON.stringify(body):new URLSearchParams(body).toString(),redirect:'manual'})}
function cookie(r,name){const raw=r.headers.getSetCookie();const v=raw.find(x=>x.startsWith(name+'='));assert(v,'cookie '+name);return v.split(';')[0]}
const pass='A-strong-test-password123!',email='learner-one@example.test',signup={mode:'signup',name:'Test Student',email,password:pass,confirm:pass};
const report=(s)=>console.log('PASS',s);
let r=await get('/account?entry=1');assert.equal(r.status,200);report('anonymous entry');
r=await post('/api/session/signin',signup);assert.equal(r.status,303);assert.match(r.headers.get('location'),/authenticated=1/);
const regular=cookie(r,'lt_session'),embed=cookie(r,'__Host-lt_session_embed');assert.match(r.headers.getSetCookie().join(';'),/Partitioned/);assert.match(r.headers.getSetCookie().join(';'),/Max-Age=2592000/);
r=await get('/account?entry=1&authenticated=1',embed);assert.equal(r.headers.get('location'),'/learn');report('registration automatic login with embedded cookie only');
r=await get('/api/learning-plan',regular);assert.equal(r.status,200);report('ordinary session and refresh');
r=await post('/api/learning-plan',{preferences:{level:'beginner',goal:'master',time:'120',language:'english'},answers:{}},embed,true);assert.equal(r.status,200);
r=await get('/account?entry=1',embed);assert.equal(r.headers.get('location'),'/learn');report('returning account bypass');
r=await get('/',embed);assert.equal(r.status,200);assert.match(await r.text(),/href="\/learn"/);report('Start Learning authenticated href');
let progress=await (await get('/api/concept-workspace',embed)).json();
progress.states={print:{draft:'print("one")',started:true,completed:true}};r=await post('/api/concept-workspace',progress,embed,true);assert.equal(r.status,200);report('saving lesson progress');
r=await post('/api/session/signout',{},embed);assert.equal(r.headers.get('location'),'/?explore=1');r=await get('/api/concept-workspace',embed);assert.equal(r.status,401);r=await get('/learn',embed);assert.match(r.headers.get('location'),/account/);report('signout revocation and protected page');
r=await post('/api/session/signin',{mode:'signin',email,password:'wrong',remember:'on'});assert.match(r.headers.get('location'),/incorrect/);report('wrong password rejected');
r=await post('/api/session/signin',{mode:'signin',email:email.toUpperCase(),password:pass,remember:'on'});const relog=cookie(r,'__Host-lt_session_embed');r=await get('/api/concept-workspace',relog);assert.equal((await r.json()).states.print.completed,true);report('sign in restores saved progress');
r=await post('/api/session/signin',signup);assert.match(r.headers.get('location'),/authenticated=1/);assert.equal((await db.prepare('SELECT count(*) AS n FROM lt_accounts').first()).n,1);report('same-credential signup retry does not duplicate');
r=await post('/api/session/signin',{...signup,password:pass+'x',confirm:pass+'x'});assert.match(r.headers.get('location'),/already/);report('duplicate different password rejected');
r=await post('/api/session/signin',{...signup,email:'learner-two@example.test',name:'Second Student'});const second=cookie(r,'lt_session');r=await get('/api/concept-workspace',second);assert.equal((await r.json()).states.print,undefined);report('account data isolation');
r=await post('/api/session/guest',{});assert.equal(r.headers.get('location'),'/learn');const guest=cookie(r,'__Host-lt_guest_embed');for(const p of ['/learn','/practice','/quiz']){r=await get(p,guest);assert.equal(r.status,200,p);await r.text()}report('guest learning routes');
r=await get('/api/concept-workspace',guest);assert.equal(r.status,401);report('guest cannot access registered data');
r=await post('/api/session/guest/exit',{},guest);assert.equal(r.headers.get('location'),'/?explore=1');assert.match(r.headers.getSetCookie().join(';'),/Max-Age=0/);report('guest exit');
r=await post('/api/session/signout',{},second,false,'https://evil.test');assert.equal(r.status,403);report('cross-origin POST blocked');

r=await post('/api/zone-progress',{scope:'notebook:print',revision:0,value:{title:'Print',note:'review output',marked:true}},second,true);assert.equal(r.status,200);report('save account notebook');
r=await get('/api/zone-progress?scope=notebook:list',second);assert.equal(r.status,200);assert.equal((await r.json()).items.print.note,'review output');report('account notebook listing');
r=await get('/api/zone-progress?scope=notebook:list',relog);assert.equal(r.status,200);assert.deepEqual((await r.json()).items,{});report('notebook account isolation');
r=await get('/api/zone-progress?scope=notebook:list',guest);assert.equal(r.status,401);report('guest notebook server data denied');

const bank=JSON.parse(fs.readFileSync('app/coding-tests.json','utf8'));const q=bank[0].levels[0][0];
const event={id:"test-event-1",questionId:q.id,time:Date.now(),ok:false,category:"Syntax",code:"print(",output:"",error:"SyntaxError"};
r=await post('/api/practice-review',{events:[event]},second,true);assert.equal(r.status,200);
r=await post('/api/practice-review',{events:[event]},second,true);assert.equal(r.status,200);
r=await get('/api/practice-review',second);assert.equal((await r.json()).events.length,1);report('review sync idempotent and retrieval');
r=await get('/api/practice-review',relog);assert.equal((await r.json()).events.length,0);report('review account isolation');
r=await get('/api/practice-review',guest);assert.equal(r.status,401);report('guest cannot retrieve server submissions');
r=await post('/api/practice-review',{events:[{...event,questionId:"not-a-real-question"}]},second,true);assert.equal(r.status,400);report('invalid question rejected');
r=await post('/api/practice-review',{events:[event]},second,true,'https://evil.test');assert.equal(r.status,403);report('review cross-origin writes rejected');
const placement=JSON.parse(fs.readFileSync('app/placement/questions.json','utf8'));const stamp=Date.now();const ids=["Easy","Medium","Hard"].map(d=>placement.find(q=>q.difficulty===d).id);
r=await post('/api/zone-progress',{scope:"placement",revision:0,value:{session:{id:"python-"+stamp,track:"python",ids,started:stamp,deadline:stamp+1800000,position:0,drafts:{},submissions:{}},history:[],practice:{},drafts:{}}},second,true);assert.equal(r.status,200);report('interview session persists');
}finally{await mf.dispose()}
