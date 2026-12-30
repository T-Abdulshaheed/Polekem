// One envelope per signed-in teacher. Never infer ownership from the last user of a device.
const PolekemVault = (() => {
  const key = (uid, part = 'data') => 'polekem.v3.' + encodeURIComponent(uid) + '.' + part;
  const isMap = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const assert = ok => { if (!ok) throw new Error('INVALID_DATA'); };
  const safeId = x => typeof x === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(x) && !['__proto__','prototype','constructor'].includes(x);
  const parse = raw => JSON.parse(raw, (k,v) => {
    assert(!['__proto__','constructor','prototype'].includes(k));
    if (k === 'id' || k === 'classId' || k === 'studentId') assert(!v || safeId(v));
    return v;
  });
  function validate(x) {
    assert(isMap(x) && Array.isArray(x.classes) && x.classes.length);
    function unique(list) {
      assert(Array.isArray(list) && list.every(a => isMap(a) && safeId(a.id)));
      assert(new Set(list.map(a => a.id)).size === list.length);
    }
    unique(x.classes);
    for (const c of x.classes) {
      assert(typeof c.title === 'string');
      unique(c.students);
      assert(c.students.every(s => typeof s.name === 'string' && Number.isFinite(Number(s.points || 0)) && Number.isFinite(Number(s.participations || 0))));
      c.pickedIds ??= [];
      c.groups ??= [];
      assert(Array.isArray(c.pickedIds) && c.pickedIds.every(safeId));
      assert(Array.isArray(c.groups) && c.groups.every(g => Array.isArray(g) && g.every(s => typeof s === 'string')));
    }
    for (const k of ['saas','profile','toolkit','cert']) if (x[k]!=null) assert(isMap(x[k]));
    for (const k of ['homeworks','exams','challenges','rewardsHistory','activityLog']) if(x.saas?.[k]) unique(x.saas[k]);
    for (const ex of x.saas?.exams || []) assert(Number.isFinite(ex.maxScore) && ex.maxScore>0 && isMap(ex.scores));
    for (const k of ['plans','worksheets']) if (x.toolkit?.[k]) unique(x.toolkit[k]);
    if (x.arenaRaw) {
      const arena = JSON.parse(x.arenaRaw);
      assert(isMap(arena) && isMap(arena.wheel) && Array.isArray(arena.wheel.groups) && Array.isArray(arena.wheel.qs));
    }
    return x;
  }
  const clone = x => parse(JSON.stringify(x));
  const bytes = x => new TextEncoder().encode(x);
  const b64 = a => {
    let str = '';
    for (let i=0; i<a.length; i+=8192) str += String.fromCharCode(...a.subarray(i,i+8192));
    return btoa(str);
  };
  const unb64 = s => Uint8Array.from(atob(s), c=>c.charCodeAt(0));
  async function backupKey(password,salt) {
    const base = await crypto.subtle.importKey('raw',bytes(password),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},base,
      {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  async function pack(uid,payload,password) {
    assert(uid && password.length>=10);
    const salt=crypto.getRandomValues(new Uint8Array(16)), iv=crypto.getRandomValues(new Uint8Array(12));
    const data=bytes(JSON.stringify({uid, savedAt:new Date().toISOString(),payload:validate(clone(payload))}));
    const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:bytes(uid)},await backupKey(password,salt),data);
    return JSON.stringify({format:'PolekemBackup1',salt:b64(salt),iv:b64(iv),cipher:b64(new Uint8Array(cipher))});
  }
  async function unpack(uid,raw,password) {
    assert(uid && raw.length<16000000);
    const obj=JSON.parse(raw);
    assert(obj.format==='PolekemBackup1');
    const salt=unb64(obj.salt), iv=unb64(obj.iv);
    assert(salt.length===16 && iv.length===12);
    const data=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:bytes(uid)},await backupKey(password,salt),unb64(obj.cipher));
    const backup=parse(new TextDecoder().decode(data));
    assert(backup.uid===uid);
    return validate(backup.payload);
  }
  function csv(value) {
    let str = String(value ?? '');
    if (typeof value==='string' && (/^[\s\uFEFF]*[=+@\-＝＋－＠]/u.test(str) || /^[\t\r\n]/.test(str))) str="'"+str;
    return '"'+str.replace(/"/g,'""')+'"';
  }
  function day(date=new Date()) {
    const f=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Baghdad',year:'numeric',month:'2-digit',day:'2-digit'});
    const p=Object.fromEntries(f.formatToParts(date).map(x=>[x.type,x.value]));
    return [p.year,p.month,p.day].join('-');
  }
  return {key,validate,clone,parse,pack,unpack,csv,day,bytes};
})();
