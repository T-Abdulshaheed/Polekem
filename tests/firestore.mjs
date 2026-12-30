// Run only in the dedicated local Firebase Emulator. See README.
import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing';
import {doc,getDoc,setDoc,serverTimestamp,writeBatch,Timestamp} from 'firebase/firestore';
import {readFileSync} from 'node:fs';
const env=await initializeTestEnvironment({projectId:'demo-polekem',firestore:{host:'127.0.0.1',port:8080,rules:readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
try {
 await env.clearFirestore();
 const db=env.authenticatedContext('teacher',{email:'teacher@example.invalid'}).firestore();
 const staff=env.authenticatedContext('staff',{admin:true,email:'staff@example.invalid'}).firestore();
 const outsider=env.authenticatedContext('second',{email:'second@example.invalid'}).firestore();
 const addr=(d,path)=>doc(d,path);
 const state={revision:1,snapshotJson:'{}',lastWriter:'test',updatedAt:serverTimestamp()};
 const sub={uid:'teacher',email:'teacher@example.invalid',code:'DEMO-MONTH',status:'active',durationDays:30,plan:'monthly',startsAt:serverTimestamp(),activatedAt:serverTimestamp()};
 const code={used:false,revoked:false,plan:'monthly',durationDays:30,code:sub.code};
 await assertFails(setDoc(addr(db,'admins/teacher'),{enabled:true}));
 await assertFails(setDoc(addr(db,'userData/teacher'),state));
 await assertSucceeds(setDoc(addr(staff,'activationCodes/'+code.code),code));
 await assertFails(setDoc(addr(db,'subscriptions/teacher'),sub));
 const redeem=(data)=>{
  const batch=writeBatch(db);
  batch.update(addr(db,'activationCodes/'+data.code),{used:true,usedByUid:'teacher',usedByEmail:data.email,usedAt:serverTimestamp()});
  batch.set(addr(db,'subscriptions/teacher'),data);
  return batch.commit();
 };
 await assertSucceeds(redeem(sub));
 await assertFails(redeem(sub));
 await assertSucceeds(setDoc(addr(db,'userData/teacher'),state));
 await assertFails(setDoc(addr(db,'userData/teacher'),state));
 await assertSucceeds(setDoc(addr(db,'userData/teacher'),{...state,revision:2}));
 await assertFails(getDoc(addr(outsider,'userData/teacher')));
 await assertFails(getDoc(addr(env.unauthenticatedContext().firestore(),'userData/teacher')));
 const first=(await getDoc(addr(db,'subscriptions/teacher'))).data().startsAt;
 const next='DEMO-SECOND';
 await assertSucceeds(setDoc(addr(staff,'activationCodes/'+next),{...code,code:next}));
 await assertSucceeds(redeem({...sub,code:next,startsAt:new Timestamp(first.seconds+2592000,first.nanoseconds)}));
 await assertSucceeds(setDoc(addr(staff,'subscriptions/teacher'),{status:'suspended'},{merge:true}));
 await assertFails(getDoc(addr(db,'userData/teacher')));
 console.log('PASS Firestore authorization, revision and redemption');
}finally{await env.cleanup();}
