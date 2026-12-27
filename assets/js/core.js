/* =========================================================================
   1. APPLICATION STATE & LOCALSTORAGE PERSISTENCE
========================================================================= */
const STORAGE_KEY = 'zhoori_kontroli_pol_v2';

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
    try { arenaFrame.contentWindow.postMessage({ type: 'arena-set-theme', theme: mode }, '*'); } catch (e) {}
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

let __isStateLoaded = false;
let __suppressCloudSync = false;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (err) {
    // Ignore storage quota / private mode restrictions safely
  }
  if (!__suppressCloudSync && typeof window.__onLocalStateChanged === 'function') {
    window.__onLocalStateChanged();
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.classes) && parsed.classes.length > 0) {
        appState = {
          ...appState,
          ...parsed,
          profile: { ...appState.profile, ...(parsed.profile || {}) },
          cert: { ...appState.cert, ...(parsed.cert || {}) },
          saas: { ...createDefaultSaasState(), ...(parsed.saas || {}) },
          toolkit: {
            ...createDefaultToolkitState(),
            ...(parsed.toolkit || {}),
            timetable: {
              ...createDefaultToolkitState().timetable,
              ...((parsed.toolkit && parsed.toolkit.timetable) || {})
            }
          }
        };
      }
    }
  } catch (err) {
    // Fallback to default state
  }

  if (!Array.isArray(appState.classes) || appState.classes.length === 0) {
    const firstClass = createDefaultClass('پۆلی دەیەم - أ');
    appState.classes = [firstClass];
    appState.activeClassId = firstClass.id;
  }

  if (!appState.classes.some(c => c.id === appState.activeClassId)) {
    appState.activeClassId = appState.classes[0].id;
  }

  __isStateLoaded = true;
  __suppressCloudSync = true;
  saveState();
  __suppressCloudSync = false;
}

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
  getSyncPayload: () => {
    let arenaRaw = null;
    try {
      const r = localStorage.getItem('arena_v1');
      if (r && r.length < 350000) arenaRaw = r;
    } catch (e) {}
    return {
      activeClassId: appState.activeClassId || '',
      soundEnabled: appState.soundEnabled !== false,
      sortPointsDesc: Boolean(appState.sortPointsDesc),
      profile: JSON.parse(JSON.stringify(appState.profile || {})),
      classes: JSON.parse(JSON.stringify(appState.classes || [])),
      cert: JSON.parse(JSON.stringify(appState.cert || {})),
      theme: appState.theme || getSavedTheme(),
      toolkit: JSON.parse(JSON.stringify(appState.toolkit || createDefaultToolkitState())),
      saas: JSON.parse(JSON.stringify(appState.saas || createDefaultSaasState())),
      ...(arenaRaw ? { arenaRaw } : {})
    };
  },
  applyCloudPayload: (data) => {
    if (!data || !Array.isArray(data.classes) || data.classes.length === 0) return false;
    __suppressCloudSync = true;
    try {
      appState.classes = data.classes;
      if (typeof data.soundEnabled === 'boolean') appState.soundEnabled = data.soundEnabled;
      if (typeof data.sortPointsDesc === 'boolean') appState.sortPointsDesc = data.sortPointsDesc;
      if (data.profile && typeof data.profile === 'object') {
        appState.profile = { ...appState.profile, ...data.profile };
      }
      if (data.cert && typeof data.cert === 'object') {
        appState.cert = { ...appState.cert, ...data.cert };
      }
      if (data.saas && typeof data.saas === 'object') {
        appState.saas = { ...createDefaultSaasState(), ...data.saas };
      }
      if (data.toolkit && typeof data.toolkit === 'object') {
        appState.toolkit = {
          ...createDefaultToolkitState(),
          ...data.toolkit,
          timetable: {
            ...createDefaultToolkitState().timetable,
            ...(data.toolkit.timetable || {})
          }
        };
      }
      if (data.activeClassId && appState.classes.some(c => c.id === data.activeClassId)) {
        appState.activeClassId = data.activeClassId;
      } else {
        appState.activeClassId = appState.classes[0].id;
      }
      if (typeof data.arenaRaw === 'string' && data.arenaRaw.length > 2) {
        try {
          localStorage.setItem('arena_v1', data.arenaRaw);
          const arenaFrame = document.getElementById('arena-iframe');
          if (__arenaLoaded && arenaFrame && arenaFrame.contentWindow) {
            arenaFrame.contentWindow.postMessage({ type: 'arena-reload-from-storage' }, '*');
          }
        } catch (e) {}
      }
      saveState();
      updateSoundUI();
      refreshActiveClassViews();
    } finally {
      __suppressCloudSync = false;
    }
    return true;
  },
  resetLocalDataToDefault: () => {
    __suppressCloudSync = true;
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('arena_v1');
      unloadArenaIframe();
      const firstClass = createDefaultClass('پۆلی دەیەم - أ');
      appState.classes = [firstClass];
      appState.activeClassId = firstClass.id;
      appState.sortPointsDesc = false;
      appState.toolkit = createDefaultToolkitState();
      appState.saas = createDefaultSaasState();
      saveState();
      refreshActiveClassViews();
    } finally {
      __suppressCloudSync = false;
    }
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
