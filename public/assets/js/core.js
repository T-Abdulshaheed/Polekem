/* =========================================================================
   1. APPLICATION STATE & LOCALSTORAGE PERSISTENCE
========================================================================= */


const DEFAULT_CERT_SENTENCE_MALE = 'وەک ڕێزلێنانێک بۆ زیرەکی و بەشداریی چالاکانەی کوڕە قوتابیی سەرکەوتوومان لە وانەی ئەمڕۆدا';
const DEFAULT_CERT_SENTENCE_FEMALE = 'وەک ڕێزلێنانێک بۆ زیرەکی و بەشداریی چالاکانەی کچە قوتابیی سەرکەوتوومان لە وانەی ئەمڕۆدا';

const WHEEL_COLORS = [
  '#2563EB', '#14B8A6', '#F59E0B', '#102A43',
  '#0284C7', '#0D9488', '#D97706', '#3B82F6',
  '#059669', '#4F46E5', '#0369A1', '#1D4ED8'
];

const GROUP_THEMES = [
  { name: 'گرووپی سەوز', bg: 'bg-emerald-50/85', border: 'border-emerald-300/90', badge: 'bg-emerald-600 text-white', text: 'text-emerald-950' },
  { name: 'گرووپی شین', bg: 'bg-sky-50/85', border: 'border-sky-300/90', badge: 'bg-sky-600 text-white', text: 'text-sky-950' },
  { name: 'گرووپی زەرد', bg: 'bg-amber-50/85', border: 'border-amber-300/90', badge: 'bg-amber-600 text-white', text: 'text-amber-950' },
  { name: 'گرووپی مۆر', bg: 'bg-purple-50/85', border: 'border-purple-300/90', badge: 'bg-purple-600 text-white', text: 'text-purple-950' },
  { name: 'گرووپی سووری کاڵ', bg: 'bg-rose-50/85', border: 'border-rose-300/90', badge: 'bg-rose-600 text-white', text: 'text-rose-950' },
  { name: 'گرووپی تیل', bg: 'bg-teal-50/85', border: 'border-teal-300/90', badge: 'bg-teal-700 text-white', text: 'text-teal-950' },
  { name: 'گرووپی نیلی', bg: 'bg-indigo-50/85', border: 'border-indigo-300/90', badge: 'bg-indigo-600 text-white', text: 'text-indigo-950' },
  { name: 'گرووپی نارنجی', bg: 'bg-orange-50/85', border: 'border-orange-300/90', badge: 'bg-orange-600 text-white', text: 'text-orange-950' }
];

function createStudent(name, points = 0, participations = 0) {
  return {
    id: 'stu_' + Math.random().toString(36).slice(2, 9),
    name: name.trim(),
    points: Number(points) || 0,
    participations: Number(participations) || 0
  };
}

function createDefaultClass(title = 'پۆلی یەکەم') {
  const sample = ['ئارام کەریم', 'سارا محەمەد', 'دانا عەلی', 'لانا ئەحمەد', 'بڕیار حەسەن', 'ژیار عومەر'];
  return {
    id: 'cls_' + Math.random().toString(36).slice(2, 9),
    title,
    students: sample.map(n => createStudent(n, 0, 0)),
    pickedIds: [],
    groups: [],
    groupCount: 4
  };
}

function createDefaultSaasState() {
  return {
    homeworks: [],
    exams: [],
    rewardsHistory: [],
    challenges: [],
    activityLog: []
  };
}

function logActivity(type, icon, title, detail = '') {
  if (!appState.saas) appState.saas = createDefaultSaasState();
  if (!Array.isArray(appState.saas.activityLog)) appState.saas.activityLog = [];
  appState.saas.activityLog.unshift({
    id: 'act_' + Math.random().toString(36).slice(2, 9),
    type: type || 'info',
    icon: icon || 'activity',
    title: String(title || ''),
    detail: String(detail || ''),
    timestamp: Date.now()
  });
  if (appState.saas.activityLog.length > 40) {
    appState.saas.activityLog = appState.saas.activityLog.slice(0, 40);
  }
}

function refreshLucideIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    try { window.lucide.createIcons(); } catch (e) {}
  }
}

const THEME_STORAGE_KEY = 'polakam_theme';
function getSavedTheme() {
  try {
    const t = localStorage.getItem(THEME_STORAGE_KEY);
    return t === 'dark' ? 'dark' : 'light';
  } catch (e) { return 'light'; }
}

function applyThemeMode(theme, persist = true) {
  const mode = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.classList.toggle('dark', mode === 'dark');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', mode === 'dark' ? '#0B1524' : '#2563EB');

  if (persist) {
    try { localStorage.setItem(THEME_STORAGE_KEY, mode); } catch (e) {}
    if (typeof appState !== 'undefined') {
      appState.theme = mode;
    }
  }

  document.querySelectorAll('.theme-icon-sun').forEach(el => el.classList.toggle('hidden', mode !== 'dark'));
  document.querySelectorAll('.theme-icon-moon').forEach(el => el.classList.toggle('hidden', mode === 'dark'));
  const stLight = document.getElementById('settings-theme-light');
  const stDark = document.getElementById('settings-theme-dark');
  if (stLight && stDark) {
    stLight.className = mode === 'light'
      ? 'smart-btn flex-1 py-2.5 px-4 rounded-xl bg-saas-blue text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm'
      : 'smart-btn flex-1 py-2.5 px-4 rounded-xl bg-slate-100 text-slate-700 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2';
    stDark.className = mode === 'dark'
      ? 'smart-btn flex-1 py-2.5 px-4 rounded-xl bg-saas-blue text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm'
      : 'smart-btn flex-1 py-2.5 px-4 rounded-xl bg-slate-100 text-slate-700 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2';
  }

  // Sync dark mode to arena iframe if loaded
  const arenaFrame = document.getElementById('arena-iframe');
  if (arenaFrame && arenaFrame.contentWindow) {
    try { arenaFrame.contentWindow.postMessage({ type: 'arena-set-theme', theme: mode }, location.origin); } catch (e) {}
  }
}

function toggleAppTheme() {
  const isDark = document.documentElement.classList.contains('dark');
  const next = isDark ? 'light' : 'dark';
  applyThemeMode(next, true);
  if (typeof saveState === 'function' && __isStateLoaded) saveState();
  playUiClick('action');
}

const SIDEBAR_STORAGE_KEY = 'polakam_sidebar_collapsed';
function initDesktopSidebarState() {
  try {
    const collapsed = localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
    document.body.classList.toggle('sidebar-collapsed', collapsed);
  } catch (e) {}
}

function toggleDesktopSidebar() {
  const collapsed = document.body.classList.toggle('sidebar-collapsed');
  try { localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? '1' : '0'); } catch (e) {}
  playUiClick('action');
  if (typeof appState !== 'undefined' && appState.activeTab === 'wheel') {
    setTimeout(() => { if (typeof resizeAndDrawWheel === 'function') resizeAndDrawWheel(); }, 260);
  }
}

function createDefaultToolkitState() {
  return {
    plans: [],
    activePlanId: '',
    worksheets: [],
    activeWorksheetId: '',
    attendance: {},
    timetable: {
      daysCount: 5,
      periodsCount: 6,
      periodTimes: ['08:00', '08:50', '09:40', '10:35', '11:25', '12:15', '13:05'],
      cells: {}
    },
    progress: {}
  };
}

let appState = {
  activeTab: 'home',
  activeClassId: '',
  soundEnabled: true,
  sortPointsDesc: false,
  profile: {
    name: 'مامۆستا عبدالشهید',
    school: '',
    subject: '',
    note: '',
    avatar: '👨‍🏫',
    syncSignature: true
  },
  classes: [],
  cert: {
    studentId: '',
    template: 'classic',
    presetKey: 'excellence',
    schoolLogo: '',
    gender: 'male',
    name: '',
    points: '0',
    participations: '0',
    rank: '١',
    showPoints: true,
    showParticipations: true,
    showRank: true,
    title: 'ئەستێرەی وانە',
    sentence: DEFAULT_CERT_SENTENCE_MALE,
    signature: 'مامۆستا عبدالشهید',
    date: new Date().toLocaleDateString('ar-IQ')
  },
  theme: 'light',
  toolkit: createDefaultToolkitState(),
  saas: createDefaultSaasState()
};

const initialState = JSON.stringify(appState);
let __isStateLoaded = false, __suppressCloudSync = false;
let accountUid = '', arenaRaw = '', revision = 0, dirty = false, editSeq = 0;
let storageOK = true, savedToken = null, otherTab = false;
function storageKey(part) { return PolekemVault.key(accountUid,part); }
function persistLocal() {
  if (!accountUid || !__isStateLoaded || otherTab) return false;
  try {
    const old = localStorage.getItem(storageKey());
    if ((old ? JSON.parse(old).token : null) !== savedToken) {
      otherTab=true;
      window.__storageChanged?.();
      return false;
    }
    const token=crypto.randomUUID();
    localStorage.setItem(storageKey(),JSON.stringify({token,revision,dirty,appState,arenaRaw}));
    savedToken=token;
    storageOK=true;
    document.getElementById('local-error').hidden=true;
    return true;
  } catch (_) {
    storageOK=false;
    document.getElementById('local-error').hidden=false;
    return false;
  }
}
function saveState(changed=true) {
  if (!accountUid || !__isStateLoaded || __suppressCloudSync) return;
  if(changed) { dirty=true; editSeq++; }
  const success=persistLocal();
  if(changed && !otherTab) window.__onLocalStateChanged?.();
  return success;
}
function loadState(uid) {
  if (!uid || __isStateLoaded) return;
  accountUid=uid;
  appState=JSON.parse(initialState);
  const raw=localStorage.getItem(storageKey());
  if (raw) {
    const saved=PolekemVault.parse(raw);
    PolekemVault.validate(saved.appState);
    appState=saved.appState;
    savedToken=saved.token;
    revision=saved.revision;
    dirty=!!saved.dirty;
    arenaRaw=saved.arenaRaw || '';
  } else {
    const first=createDefaultClass('پۆلی یەکەم');
    first.students=[];
    appState.classes=[first];
    appState.activeClassId=first.id;
  }
  __isStateLoaded=true;
  document.getElementById('legacy-note').hidden=!localStorage.getItem('zhoori_kontroli_pol_v2');
}
function resetAccount(clear) {
  __isStateLoaded=false;
  if(clear && accountUid) {
    for (const part of ['data','notifications','rollback']) localStorage.removeItem(storageKey(part));
  }
  accountUid=''; arenaRaw=''; savedToken=null; dirty=false; revision=0;
  appState=JSON.parse(initialState);
  unloadArenaIframe();
  if(typeof stopMicrophone==='function') stopMicrophone();
}
function applySnapshot(payload,rev,asEdit=false) {
  const data=PolekemVault.validate(PolekemVault.clone(payload));
  const fresh=JSON.parse(initialState);
  const next={...fresh,classes:data.classes,activeTab:appState.activeTab,
    activeClassId:data.classes.some(c=>c.id===data.activeClassId)?data.activeClassId:data.classes[0].id,
    profile:{...fresh.profile,...data.profile},cert:{...fresh.cert,...data.cert},
    soundEnabled:data.soundEnabled!==false,sortPointsDesc:!!data.sortPointsDesc,
    theme:appState.theme,saas:{...fresh.saas,...data.saas},
    toolkit:{...fresh.toolkit,...data.toolkit,timetable:{...fresh.toolkit.timetable,...data.toolkit?.timetable}}};
  const prev={appState,arenaRaw,dirty,revision};
  __suppressCloudSync=true;
  try {
    appState=next;
    arenaRaw=data.arenaRaw || '';
    dirty=asEdit; revision=rev;
    if(prev.arenaRaw!==arenaRaw) unloadArenaIframe();
    updateSoundUI();
    refreshActiveClassViews();
    if (document.getElementById('class-board').open)document.getElementById('class-board').close();
    switchTab(appState.activeTab);
    if (!persistLocal()) throw Error('STORAGE');
    pointsUndoStack.length=0;
    editSeq++;
  } catch(err) {
    ({appState,arenaRaw,dirty,revision}=prev);
    unloadArenaIframe();
    refreshActiveClassViews();
    switchTab(appState.activeTab);
    throw err;
  } finally { __suppressCloudSync=false; }
  if(asEdit) window.__onLocalStateChanged?.();
  return true;
}

window.addEventListener('storage', e=>{
  if(!accountUid || (e.key && e.key!==storageKey())) return;
  if(!e.newValue) { __isStateLoaded=false; location.reload(); return; }
  if(!otherTab && JSON.parse(e.newValue).token!==savedToken) {
    otherTab=true;
    window.__storageChanged?.();
  }
});
window.addEventListener('beforeunload', e=>{
  if(accountUid && (!storageOK || (otherTab && dirty))) {
    e.preventDefault(); e.returnValue='';
  }
});

function openAuthModal() {
  document.getElementById('auth-modal').classList.remove('hidden');
  if (typeof window.__onAuthModalOpened === 'function') {
    window.__onAuthModalOpened();
  }
}

function closeAuthModal() {
  document.getElementById('auth-modal').classList.add('hidden');
}

window.__polBridge = {
  isReady: () => __isStateLoaded,
  uid:()=>accountUid,
  begin:uid=>window.startTeacherSession(uid),
  reset:resetAccount,
  applyCloudPayload:applySnapshot,
  meta:()=>({revision,dirty,editSeq,storageOK,otherTab}),
  ack:(rev,seq)=>{
    revision=rev;
    if (editSeq===seq) dirty=false;
    persistLocal();
  },
  getSyncPayload:()=> {
    const {activeClassId,soundEnabled,sortPointsDesc,profile,classes,cert,toolkit,saas}=appState;
    return PolekemVault.clone({activeClassId,soundEnabled,sortPointsDesc,profile,classes,cert,toolkit,saas,arenaRaw});
  },
  arenaRead:()=>__isStateLoaded && window.__isProAccount ? arenaRaw : '',
  arenaWrite:raw=>{
    if(!__isStateLoaded || !window.__isProAccount || otherTab) return false;
    arenaRaw=raw;
    return saveState();
  },
  getSummary: () => {
    const clsCount = (appState.classes || []).length;
    const stuCount = (appState.classes || []).reduce((acc, c) => acc + (c.students ? c.students.length : 0), 0);
    return `${clsCount} پۆل • ${stuCount} قوتابی`;
  },
  showToast: (msg) => showToast(msg),
  closeAuthModal: () => { closeAuthModal(); closeNavDrawer(); },
  onAppRevealed: () => {
    if (appState.activeTab === 'wheel') {
      requestAnimationFrame(() => resizeAndDrawWheel());
    } else if (appState.activeTab === 'arena') {
      requestAnimationFrame(() => ensureArenaLoaded());
    }
  }
};

function getActiveClass() {
  return appState.classes.find(c => c.id === appState.activeClassId) || appState.classes[0];
}

/* =========================================================================
   2. WEB AUDIO SOUND EFFECTS (SELF-CONTAINED, OFFLINE)
========================================================================= */
let audioCtx = null;

function ensureAudioContext() {
  if (!appState.soundEnabled) return null;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch (err) {
    return null;
  }
}

function playTone(freq, duration = 0.12, type = 'sine', volume = 0.12, delay = 0) {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch (err) {
    // Ignore audio errors
  }
}

function playUiClick(kind = 'action') {
  if (kind === 'tab') {
    playTone(540, 0.07, 'triangle', 0.08, 0);
  } else if (kind === 'success') {
    playTone(587.33, 0.09, 'triangle', 0.1, 0);
    playTone(880, 0.14, 'triangle', 0.1, 0.07);
  } else if (kind === 'warn') {
    playTone(330, 0.11, 'sine', 0.09, 0);
  } else if (kind === 'add') {
    playTone(660, 0.08, 'triangle', 0.09, 0);
    playTone(820, 0.09, 'triangle', 0.08, 0.05);
  } else {
    playTone(620, 0.065, 'sine', 0.08, 0);
  }
}

function playWheelTick() {
  playTone(940, 0.032, 'triangle', 0.07, 0);
}

function playWinFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.28, 'triangle', 0.13, idx * 0.1);
  });
}

function playTimerAlarm() {
  for (let i = 0; i < 4; i++) {
    playTone(880, 0.16, 'square', 0.1, i * 0.34);
    playTone(1174.66, 0.18, 'sine', 0.12, i * 0.34 + 0.15);
  }
}

function toggleSound() {
  appState.soundEnabled = !appState.soundEnabled;
  saveState();
  updateSoundUI();
  if (appState.soundEnabled) {
    playUiClick('success');
    showToast('دەنگ چالاک کرا');
  } else {
    showToast('دەنگ کوژێنرایەوە');
  }
}

function updateSoundUI() {
  const onIcon = document.getElementById('sound-on-icon');
  const offIcon = document.getElementById('sound-off-icon');
  const label = document.getElementById('sound-label');
  if (appState.soundEnabled) {
    onIcon.classList.remove('hidden');
    offIcon.classList.add('hidden');
    label.textContent = 'دەنگ چالاکە';
  } else {
    onIcon.classList.add('hidden');
    offIcon.classList.remove('hidden');
    label.textContent = 'بێدەنگ';
  }
}

/* =========================================================================
   3. FULLSCREEN, TOAST & CUSTOM MODAL HELPERS
========================================================================= */
function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      const el = document.documentElement;
      if (el.requestFullscreen) {
        el.requestFullscreen().catch(() => {});
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  } catch (err) {
    // Ignore fullscreen API restrictions
  }
}

function updateFullscreenUI() {
  const isFs = Boolean(document.fullscreenElement);
  document.getElementById('fullscreen-icon-enter').classList.toggle('hidden', isFs);
  document.getElementById('fullscreen-icon-exit').classList.toggle('hidden', !isFs);
  document.getElementById('fullscreen-label').textContent = isFs ? 'دەرچوون لە تەواو' : 'شاشەی تەواو';
}

document.addEventListener('fullscreenchange', () => {
  updateFullscreenUI();
  if (appState.activeTab === 'wheel') {
    resizeAndDrawWheel();
  }
});

function showToast(message) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'bg-calm-ink text-white px-4 py-2.5 rounded-2xl shadow-xl text-sm font-extrabold animate-pop border border-white/15';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 2400);
}

let confirmCallback = null;
function openConfirmModal(title, message, onYes) {
  document.getElementById('confirm-modal-title').textContent = title;
  document.getElementById('confirm-modal-msg').textContent = message;
  confirmCallback = onYes;
  document.getElementById('confirm-modal').classList.remove('hidden');
}

function closeConfirmModal() {
  document.getElementById('confirm-modal').classList.add('hidden');
  confirmCallback = null;
}

document.getElementById('confirm-modal-yes-btn').addEventListener('click', () => {
  const cb = confirmCallback;
  closeConfirmModal();
  if (typeof cb === 'function') cb();
});

applyThemeMode(getSavedTheme(), false);
initDesktopSidebarState();
