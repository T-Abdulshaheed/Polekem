// Node 22+ offline tests. DOM and Firestore stubs do not test real security rules.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const source=f=>fs.readFileSync(path.join(__dirname,'../public',f),'utf8');
const html=source('app.html');
const noop=()=>{};
function element(){
 const classes=new Set();
 return {getContext:()=>new Proxy({},{get:(_,p)=>p==='measureText'?()=>({width:100}):p.includes('Gradient')?()=>({addColorStop:noop}):noop}),classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c),toggle:(c,b)=>{if(b)classes.add(c);else classes.delete(c);return b}},
 textContent:'',innerHTML:'',style:{setProperty:noop},dataset:{},value:'',checked:false,options:[],childNodes:[],
 nodeType:1,focus:noop,showModal(){this.open=true},close(){this.open=false;this.onclose?.()},appendChild:noop,append:noop,remove:noop,reset:noop,getAttribute:()=>null,hasAttribute:()=>false,
 setAttribute:noop,removeAttribute:noop,addEventListener:noop,querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({width:600,height:600})};
}
const el=Object.fromEntries([...html.matchAll(/\sid="([^"]+)"/g)].map(m=>[m[1],element()]));
const document={body:element(),documentElement:element(),getElementById:id=>el[id]||null,createElement:element,
 createTreeWalker:()=>({nextNode:()=>null}),addEventListener:noop,querySelector:()=>null,querySelectorAll:()=>[]};
const store=new Map();
const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
const ctx=vm.createContext({console,document,location:{origin:'https://example.invalid'},localStorage,navigator:{onLine:true},
 NodeFilter:{},Node:{TEXT_NODE:3},MutationObserver:class{observe(){}},setInterval:noop,clearInterval:noop,setTimeout:noop,clearTimeout:noop,requestAnimationFrame:noop,
 confirm:()=>true,addEventListener:noop,matchMedia:()=>({matches:false}),TextEncoder,TextDecoder,crypto,btoa,atob,URL,Blob});
ctx.window=ctx;
const run=(src,filename='test')=>vm.runInContext(src,ctx,{filename});
for(const m of html.matchAll(/<script src="\.\/(assets\/js\/[\w-]+\.js)"/g)){
 if(!m[1].includes('tailwind-config'))run(source(m[1]),m[1]);
}
const v=run('PolekemVault');
async function main(){
 localStorage.setItem('zhoori_kontroli_pol_v2',JSON.stringify({profile:{name:'legacy'}}));
 run("setAppLang('ar');setAppLang('en');setAppLang('ckb');startTeacherSession('teacher-A')");
 assert.equal(run('appState.classes[0].students.length'),0);
 assert.equal(run('dirty'),false);
 run("appState.profile.name='SYNTHETIC';appState.cert.name='Student A';appState.cert.schoolLogo='sample';saveState()");
 const payload=ctx.__polBridge.getSyncPayload();
 assert.equal(payload.profile.name,'SYNTHETIC');
 const encrypted=await v.pack('teacher-A',payload,'unit-test-password');
 assert(!encrypted.includes('SYNTHETIC'));
 assert.equal((await v.unpack('teacher-A',encrypted,'unit-test-password')).profile.name,'SYNTHETIC');
 await assert.rejects(v.unpack('teacher-B',encrypted,'unit-test-password'));
 await assert.rejects(v.unpack('teacher-A',encrypted,'wrong-password'));
 assert.throws(()=>v.validate({classes:[]}));
 assert.throws(()=>v.parse('{"__proto__":{}}'));
 assert.throws(()=>v.parse('{"id":"bad id"}'));
 console.log('PASS encrypted backup roundtrip, account/password mismatch, invalid records');
 run("resetAccount(false);startTeacherSession('teacher-B')");
 assert(!JSON.stringify(ctx.__polBridge.getSyncPayload()).includes('SYNTHETIC'));
 assert.equal(run('appState.cert.schoolLogo'),'');
 run("saveState();resetAccount(true)");
 assert(!store.has(v.key('teacher-B'))&&store.has(v.key('teacher-A')));
 run("setAppLang('ar');setAppLang('en');setAppLang('ckb');startTeacherSession('teacher-A')");
 assert.equal(run('appState.profile.name'),'SYNTHETIC');
 console.log('PASS local isolation, logout with and without clearing, legacy quarantine');
 assert.equal(v.day(new Date('2026-12-29T21:01:00Z')),'2026-12-30');
 assert.equal(v.csv('=data'),'"\'=data"');
 assert.equal(v.csv(-7),'"-7"');
 assert.equal(v.csv('a"b'),'"a""b"');
 console.log('PASS Baghdad day boundary and CSV escaping');
 el['roster-textarea'].value=Array(26).fill('Test').join('\n');
 run('saveRosterNames()');
 assert.equal(run('getActiveClass().students.length'),0);
 assert.equal(el['roster-textarea'].value.split('\n').length,26);
 run("applyFreemiumNavUI(true);getActiveClass().students=[createStudent('same'),createStudent('same')];");
 el['board-open'].onclick();el['board-pick'].onclick();
 const first=el['board-number'].textContent;el['board-pick'].onclick();
 assert.notEqual(first,el['board-number'].textContent);
 assert.equal(el['board-pick'].disabled,true);el['class-board'].close();
 console.log('PASS board picks separate roster numbers without repeats');
 el['group-count-select'].value='2';
 run('generateRandomGroups();awardPointToGroup(0)');
 assert.equal(run('getActiveClass().students.reduce((a,b)=>a+b.points,0)'),1);
 run(`const c=getActiveClass(), [a,b]=c.students;
 appState.saas.exams=[{id:'ex_1',classId:c.id,maxScore:20,scores:{[a.id]:13,[b.id]:18}}];
 appState.toolkit.attendance[c.id]={'2026-09-01':{[a.id]:{status:'present'},[b.id]:{status:'absent'}}};
 removeLinkedRecords(c,[a]);`);
 assert.equal(run('appState.saas.exams[0].scores[b.id]'),18);
 assert.equal(run('appState.saas.exams[0].scores[a.id]'),undefined);
 assert.equal(run("appState.toolkit.attendance[c.id]['2026-09-01'][b.id].status"),'absent');
 console.log('PASS roster limit, duplicate names, linked records');
 const before=run('editSeq');
 ctx.__polBridge.ack(2,before-1);assert.equal(run('dirty'),true);
 ctx.__polBridge.ack(2,before);assert.equal(run('dirty'),false);
 const original=localStorage.setItem;
 localStorage.setItem=()=>{throw Error('quota')};
 run('saveState()');assert.equal(run('storageOK'),false);
 localStorage.setItem=original;run('saveState()');assert.equal(run('storageOK'),true);
 console.log('PASS stale write acknowledgement and storage quota warnings');
 const firebase=source('assets/js/firebase-sync.js').replace(/import\s*\{[^}]+\}\s*from\s*"[^"]+";/g,'');
 const fakes=`const initializeApp=()=>({}),getAuth=initializeApp,getFirestore=initializeApp,firebaseConfig={},doc=(...args)=>args;
 let subscriptionListener,cloudListener,authState,remote=null;
 const getDocFromServer=async()=>snapshot(),adminAccess=async()=>false,collection=doc,where=doc,query=doc,serverTimestamp=()=>0;
 const onAuthStateChanged=(_,fn)=>authState=fn;
 const onSnapshot=(ref,...args)=>{if(ref[1]==='subscriptions')subscriptionListener=args[1];if(ref[1]==='userData')cloudListener=args[1];return ()=>{};};
 const snapshot=()=>({metadata:{},exists:()=>!!remote,data:()=>remote});
 const runTransaction=async(_,fn)=>fn({get:async()=>snapshot(),set:(_,obj)=>{remote=obj}});
 class Timestamp{constructor(seconds,nanoseconds=0){this.seconds=seconds;this.nanoseconds=nanoseconds;}toMillis(){return this.seconds*1000+this.nanoseconds/1e6}}
 `;
 run(fakes+firebase.replace('err.name','err.stack'),'firebase-sync.stub.js');
 run("resetAccount(true);auth.currentUser={uid:'teacher-C',email:'c@example.invalid'}");
 await run('authState(auth.currentUser)');
 run('subscriptionListener({metadata:{},data:()=>undefined})');
 assert.equal(ctx.__isProAccount,false);
 run("subscriptionListener({metadata:{},data:()=>({status:'active',activatedAt:new Timestamp(Date.now()/1000),durationDays:30})});cloudListener(snapshot());");
 assert.equal(ctx.__isProAccount,true);
 run("appState.profile.name='C';saveState()");
 assert(await run('pushLocalStateToCloud()'));
 assert.equal(run('remote.revision'),1);
 run("appState.profile.name='local-edit'; saveState();remote.revision=2");
 assert.equal(await run('pushLocalStateToCloud()'),false);
 assert(run('conflict'));assert.equal(run('appState.profile.name'),'local-edit');
 assert.equal(run("subscriptionEnd({startsAt:new Timestamp(10),durationDays:30}).seconds"),2592010);
 run("remote.snapshotJson=JSON.stringify({...bridge.getSyncPayload(),profile:{name:'cloud'}})");
 await run('chooseVersion(false)');
 assert.equal(run('appState.profile.name'),'cloud');
 assert.equal(run('revision'),2);
 assert.equal(run("JSON.parse(localStorage.getItem(storageKey('rollback'))).profile.name"),'local-edit');
 run("applySnapshot(JSON.parse(localStorage.getItem(storageKey('rollback'))),revision,true)");
 assert.equal(run('appState.profile.name'),'local-edit');
 assert.equal(run('dirty'),true);
 assert(await run('pushLocalStateToCloud()'));
 assert.equal(run('remote.revision'),3);
 run("subscriptionListener({metadata:{},data:()=>({status:'active',activatedAt:new Timestamp(1),durationDays:30})})");
 assert.equal(ctx.__isProAccount,false);
 console.log('PASS conflict choice, rollback, newer revision and expiry');
 console.log('PASS stubbed sign-in, subscription, first sync, conflict protection and renewal date');
}
main().catch(e=>{console.error(e);process.exitCode=1});
