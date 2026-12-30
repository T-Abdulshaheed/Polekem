(() => {
  const $ = id=>document.getElementById(id);
  const dialog=$('backup-dialog'), form=$('backup-form');
  let selected=null;
  const updateRollback=()=>{try{$('rollback-btn').hidden=!accountUid || !localStorage.getItem(storageKey('rollback'));}catch{}};
  window.refreshRollbackButton=updateRollback;
  function open(file=null) {
    if(!accountUid || !__isStateLoaded) return;
    selected=file; form.reset();
    $('backup-error').textContent='';
    $('repeat-label').hidden=$('backup-repeat').hidden=!!file;
    $('backup-repeat').required=!file;
    $('backup-password').autocomplete=file?'current-password':'new-password';
    $('backup-submit').textContent=t(file?'گەڕاندنەوە لە فایل':'داگرتنی کۆپی');
    dialog.showModal(); $('backup-password').focus();
  }
  $('backup-save').onclick=$('conflict-backup').onclick=$('warning-backup').onclick=()=>open();
  $('backup-load').onclick=()=>$('backup-file').click();
  $('backup-file').onchange=e=>{
    const file=e.target.files[0]; e.target.value='';
    if(!file)return;
    if(file.size>16000000)return showToast(t('فایلەکە زۆر گەورەیە.'));
    open(file);
  };
  $('backup-cancel').onclick=()=>dialog.close();
  dialog.onclose=()=>{form.reset();selected=null;};
  function restore(payload) {
    if(otherTab || !accountUid || !__isStateLoaded) throw Error('STALE');
    PolekemVault.validate(payload);
    if(!confirm(t('کۆپیی هەڵبژێردراو جێگەی ئەوی تر دەگرێتەوە. دڵنیایت؟')))return false;
    localStorage.setItem(storageKey('rollback'),JSON.stringify(window.__polBridge.getSyncPayload()));
    applySnapshot(payload,revision,true);
    updateRollback();
    showToast(t('داتاکان گەڕێندرانەوە ✓'));
    return true;
  }
  $('rollback-btn').onclick=()=>{
    try{restore(PolekemVault.parse(localStorage.getItem(storageKey('rollback'))));}
    catch{showToast(t('گۆڕانکارییەکە سەرکەوتوو نەبوو.'));}
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    const pw=$('backup-password').value, uid=accountUid, file=selected;
    if(!file && pw!==$('backup-repeat').value) {
      $('backup-error').textContent=t('دوو وشە نهێنییەکە وەک یەک نین.');return;
    }
    $('backup-submit').disabled=true;
    try {
      if(file){
        const payload=await PolekemVault.unpack(uid,await file.text(),pw);
        if(!dialog.open || uid!==accountUid || selected!==file)return;
        if(!restore(payload))return;
      }else{
        const data=await PolekemVault.pack(uid,window.__polBridge.getSyncPayload(),pw);
        if(!dialog.open || uid!==accountUid || file!==selected)return;
        const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));
        const a=document.createElement('a');a.href=url;a.download='Polekem-'+PolekemVault.day()+'.polekem';
        document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
      }
      dialog.close();
    }catch{
      $('backup-error').textContent=t('فایل، وشەی نهێنی، هەژمار و بۆشایی ئامێرەکە بپشکنە.');
    }finally{$('backup-submit').disabled=false;}
  };
  function focusable(el){
    return Array.from(el.querySelectorAll('button:not([disabled]),a[href],select,input,textarea,[tabindex="0"]')).filter(n=>n.getClientRects().length && !n.disabled);
  }
  const stack=[];
  document.querySelectorAll('div[id$="-modal"]').forEach(el=>{
    el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    const title=el.querySelector('h1,h2,h3,h4');
    if(title){ title.id ||= el.id+'-title'; el.setAttribute('aria-labelledby',title.id); }
    else el.setAttribute('aria-label',el.id==='post-lightbox-modal'?'وێنە':'پۆلەکەم');
    el.querySelectorAll('button').forEach(b=>{if(b.textContent.trim()==='✕')b.setAttribute('aria-label','داخستن');});
    let before=null,shown=false;
    new MutationObserver(()=>{
      const visible=!el.classList.contains('hidden');
      if(shown===visible)return;
      shown=visible;
      if(shown){
        before=document.activeElement;
        stack.push(el);
        if(!el.contains(before))focusable(el)[0]?.focus();
      }else{
        const i=stack.indexOf(el);if(i>=0)stack.splice(i,1);
        if(before?.isConnected)before.focus();
      }
    }).observe(el,{attributes:true,attributeFilter:['class']});
  });
  document.addEventListener('keydown',e=>{
    if(dialog.open || $('class-board').open) {if(e.key==='Escape')e.stopImmediatePropagation();return;}
    const el=stack[stack.length-1];
    if(!el)return;
    if(e.key==='Escape'){
      e.stopImmediatePropagation();e.preventDefault();
      if(el.id==='confirm-modal')closeConfirmModal();
      else if(el.id==='report-modal')closeReportModal();
      else if(el.id==='cert-batch-modal')closeBatchCertModal();
      else el.classList.add('hidden');
    }else if(e.key==='Tab'){
      const nodes=focusable(el);if(!nodes.length)return;
      if(!el.contains(document.activeElement) || document.activeElement===(e.shiftKey?nodes[0]:nodes.at(-1))){
        e.preventDefault();(e.shiftKey?nodes.at(-1):nodes[0]).focus();
      }
    }
  },true);
  setTimeout(()=>{if(!$('auth-gate-loading').classList.contains('hidden')) $('session-retry').hidden=false;},12000);
})();
