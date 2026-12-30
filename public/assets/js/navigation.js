/* =========================================================================
   4. TAB NAVIGATION, FIXED SIDEBAR, BREADCRUMB & HEADER SYNC
========================================================================= */
const TAB_TITLES = {
  home: 'داشبۆرد',
  classes: 'پۆلەکانم',
  roster: 'قوتابییان',
  attendance: 'ئامادەبوون',
  homework: 'ئەرکی ماڵەوە',
  grades: 'نمرە و تاقیکردنەوەکان',
  points: 'پاداشت و هاندان',
  activities: 'چالاکییەکانی پۆل',
  reports: 'ڕاپۆرت و شیکاری',
  settings: 'ڕێکخستنەکان',
  // Legacy / Sub-tool direct routes (100% preserved)
  wheel: 'چەرخی هەڵبژاردن',
  noise: 'پێوەری دەنگەدەنگ',
  groups: 'گرووپەکان',
  timer: 'کاتژمێری چالاکی',
  star: 'ئەستێرەی وانە',
  posts: 'پۆستە ڕۆژانەکان',
  arena: 'مەیدانی پێشبڕکێ',
  feedback: 'فیدباک',
  activate: 'چالاککردن',
  'teacher-tools': 'ئامرازەکانی مامۆستا'
};

// Maps sub-tools back to their parent sidebar item for crisp active highlight & breadcrumb
const TAB_SIDEBAR_PARENT = {
  wheel: 'activities',
  timer: 'activities',
  groups: 'activities',
  noise: 'activities',
  arena: 'activities',
  'teacher-tools': 'activities',
  star: 'points',
  posts: 'settings',
  feedback: 'settings',
  activate: 'settings'
};

function toggleNavGroup(groupKey) {
  const grp = document.getElementById('nav-group-' + groupKey);
  const chev = document.getElementById('nav-chev-' + groupKey);
  if (!grp) return;
  const isHidden = grp.classList.toggle('hidden');
  if (chev) chev.classList.toggle('-rotate-90', isHidden);
}

function openNavDrawer() {
  const backdrop = document.getElementById('nav-drawer-backdrop');
  const drawer = document.getElementById('nav-drawer');
  if (!backdrop || !drawer) return;
  backdrop.classList.remove('hidden');
  requestAnimationFrame(() => {
    backdrop.classList.remove('opacity-0');
    drawer.classList.remove('drawer-closed');
  });
}

function closeNavDrawer() {
  const backdrop = document.getElementById('nav-drawer-backdrop');
  const drawer = document.getElementById('nav-drawer');
  if (!backdrop || !drawer) return;
  drawer.classList.add('drawer-closed');
  backdrop.classList.add('opacity-0');
  setTimeout(() => {
    if (drawer.classList.contains('drawer-closed')) {
      backdrop.classList.add('hidden');
    }
  }, 240);
}

const FREE_ALLOWED_TABS = new Set(['home', 'classes', 'roster', 'points', 'groups', 'settings', 'activate']);

window.__isProAccount = false; // Updated dynamically by firebase-sync.js

function applyFreemiumNavUI(isPro) {
  window.__isProAccount = Boolean(isPro);
  const banner = document.getElementById('free-activation-banner');
  const navActWrap = document.getElementById('nav-activate-wrap');
  if (banner) banner.classList.toggle('hidden', Boolean(isPro));
  if (navActWrap) navActWrap.classList.toggle('hidden', Boolean(isPro));

  document.querySelectorAll('.nav-tab[data-tab]').forEach(btn => {
    const tKey = btn.dataset.tab;
    const locked = !isPro && !FREE_ALLOWED_TABS.has(tKey);
    btn.classList.toggle('opacity-60', locked);
  });

  const grpSel = document.getElementById('group-count-select');
  if (grpSel) {
    Array.from(grpSel.options).forEach(opt => {
      const val = Number(opt.value);
      opt.disabled = !isPro && val > 2;
    });
    if (!isPro && Number(grpSel.value) > 2) {
      grpSel.value = '2';
    }
  }

  if (!isPro && typeof appState !== 'undefined' && !FREE_ALLOWED_TABS.has(appState.activeTab)) {
    switchTab('roster');
  }
}
window.applyFreemiumNavUI = applyFreemiumNavUI;

const tabNavHistory = [];
let __isNavigatingBack = false;

function updateHeaderBackBtnUI() {
  const backBtn = document.getElementById('header-back-btn');
  if (!backBtn) return;
  const onHome = typeof appState !== 'undefined' && appState.activeTab === 'home';
  const show = !onHome || tabNavHistory.length > 0;
  backBtn.classList.toggle('hidden', !show);
  backBtn.classList.toggle('flex', show);
}

function navigateBackTab() {
  if (appState.activeTab === 'teacher-tools' && typeof currentToolkitView !== 'undefined' && currentToolkitView !== 'hub') {
    openToolkitView('hub');
    return;
  }
  while (tabNavHistory.length > 0) {
    const prev = tabNavHistory.pop();
    if (prev && prev !== appState.activeTab && TAB_TITLES[prev]) {
      __isNavigatingBack = true;
      try { switchTab(prev); } finally { __isNavigatingBack = false; }
      return;
    }
  }
  if (appState.activeTab !== 'home') {
    __isNavigatingBack = true;
    try { switchTab('home'); } finally { __isNavigatingBack = false; }
  }
}

function switchTab(tabName) {
  if (!TAB_TITLES[tabName]) tabName = window.__isProAccount ? 'home' : 'roster';
  if (tabName === 'posts' && currentAppLang !== 'ckb') tabName = window.__isProAccount ? 'home' : 'roster';
  if (!window.__isProAccount && !FREE_ALLOWED_TABS.has(tabName)) {
    showToast('ئەم بەشە تەنها بۆ هەژماری چالاککراوە — تکایە هەژمارەکەت چالاک بکە');
    tabName = 'activate';
  }

  const prevTab = appState.activeTab;
  if (prevTab === 'noise' && tabName !== 'noise') stopMicrophone();
  if (!__isNavigatingBack && prevTab && prevTab !== tabName && TAB_TITLES[prevTab]) {
    tabNavHistory.push(prevTab);
    if (tabNavHistory.length > 30) tabNavHistory.shift();
  }
  appState.activeTab = tabName;
  if (!['home', 'activate', 'settings'].includes(tabName)) {
    const rec = Array.isArray(appState.recentTabs) ? appState.recentTabs : [];
    appState.recentTabs = [tabName, ...rec.filter(x => x !== tabName)].slice(0, 3);
  }
  saveState(false);

  const headerTitle = document.getElementById('header-active-title');
  if (headerTitle) {
    headerTitle.textContent = TAB_TITLES[tabName];
  }

  // Breadcrumb display for sub-pages
  const bcWrap = document.getElementById('header-breadcrumb-wrap');
  const bcParent = document.getElementById('header-breadcrumb-parent');
  const parentKey = TAB_SIDEBAR_PARENT[tabName] || null;
  if (bcWrap && bcParent) {
    if (parentKey && TAB_TITLES[parentKey]) {
      bcParent.textContent = TAB_TITLES[parentKey];
      bcParent.onclick = () => { playUiClick('tab'); switchTab(parentKey); };
      bcWrap.classList.remove('hidden');
      bcWrap.classList.add('flex');
    } else {
      bcWrap.classList.add('hidden');
      bcWrap.classList.remove('flex');
    }
  }

  // Highlight active sidebar item (or its parent section)
  const sidebarKey = parentKey || tabName;
  document.querySelectorAll('.nav-tab').forEach(btn => {
    const active = btn.dataset.tab === tabName || btn.dataset.tab === sidebarKey;
    btn.classList.toggle('nav-tab-active', active);
    btn.setAttribute('aria-current',active?'page':'false');
  });

  // Mobile Bottom Nav active highlight
  const directMobileTabs = new Set(['home', 'roster', 'attendance', 'points']);
  document.querySelectorAll('.mobile-nav-item').forEach(btn => {
    const mTab = btn.dataset.mobileTab;
    const isActive = directMobileTabs.has(tabName)
      ? mTab === tabName
      : (directMobileTabs.has(sidebarKey) ? mTab === sidebarKey : mTab === 'more');
    btn.classList.toggle('mobile-nav-active', isActive);
    btn.setAttribute('aria-current',isActive ? 'page':'false');
  });

  // Panel visibility (Attendance reuses panel-teacher-tools in attendance view seamlessly!)
  const targetPanelId = tabName === 'attendance' ? 'panel-teacher-tools' : ('panel-' + tabName);
  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === targetPanelId);
  });

  // Trigger panel-specific renders
  if (tabName === 'home') {
    renderHomeDashboard();
  } else if (tabName === 'classes') {
    if (typeof renderClassesPage === 'function') renderClassesPage();
  } else if (tabName === 'roster') {
    renderRosterPanel();
    if (typeof renderStudentsTable === 'function') renderStudentsTable();
  } else if (tabName === 'attendance') {
    if (typeof openToolkitView === 'function') openToolkitView('attendance');
  } else if (tabName === 'homework') {
    if (typeof renderHomeworkPage === 'function') renderHomeworkPage();
  } else if (tabName === 'grades') {
    if (typeof renderGradesPage === 'function') renderGradesPage();
  } else if (tabName === 'points') {
    renderPointsGrid();
    if (typeof renderGamificationSubViews === 'function') renderGamificationSubViews();
  } else if (tabName === 'activities') {
    if (typeof renderActivitiesHub === 'function') renderActivitiesHub();
  } else if (tabName === 'reports') {
    if (typeof renderReportsAnalyticsPage === 'function') renderReportsAnalyticsPage();
  } else if (tabName === 'settings') {
    if (typeof renderSettingsPage === 'function') renderSettingsPage();
  } else if (tabName === 'wheel') {
    requestAnimationFrame(() => resizeAndDrawWheel());
  } else if (tabName === 'groups') {
    renderGroupsGrid();
  } else if (tabName === 'star') {
    syncCertificateFormWithClass();
    renderStarCertificatePreview();
  } else if (tabName === 'arena') {
    requestAnimationFrame(() => ensureArenaLoaded());
  } else if (tabName === 'teacher-tools') {
    if (typeof renderTeacherToolkit === 'function') renderTeacherToolkit();
  }

  updateHeaderBackBtnUI();
  refreshLucideIcons();
}

const ARENA_PAGE_URL = './arena.html';
let __arenaLoaded = false;

function syncArenaLanguage() {
  const iframe = document.getElementById('arena-iframe');
  if (!__arenaLoaded || !iframe || !iframe.contentWindow) return;
  try {
    iframe.contentWindow.postMessage({ type: 'arena-set-lang', lang: currentAppLang }, location.origin);
    const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    iframe.contentWindow.postMessage({ type: 'arena-set-theme', theme }, location.origin);
  } catch (err) {}
}

function ensureArenaLoaded() {
  const iframe = document.getElementById('arena-iframe');
  if (!iframe) return;
  if (!__arenaLoaded) {
    iframe.onload = () => {
      syncArenaLanguage();
    };
    iframe.src = ARENA_PAGE_URL;
    __arenaLoaded = true;
  } else {
    syncArenaLanguage();
    try {
      if (iframe.contentWindow) {
        iframe.contentWindow.dispatchEvent(new Event('resize'));
      }
    } catch (err) {}
  }
}

function unloadArenaIframe() {
  const iframe = document.getElementById('arena-iframe');
  if (iframe) {
    iframe.removeAttribute('src');
    iframe.removeAttribute('srcdoc');
  }
  __arenaLoaded = false;
}

window.addEventListener('message', (e) => {
  if(e.origin!==location.origin || e.source!==document.getElementById('arena-iframe')?.contentWindow) return;
  if (e.data && e.data.type === 'arena-saved') {
    if (!__suppressCloudSync && typeof window.__onLocalStateChanged === 'function') {
      window.__onLocalStateChanged();
    }
  }
});

function updateHeaderClassUI() {
  const select = document.getElementById('header-class-select');
  if (select) {
    select.innerHTML = appState.classes.map(c =>
      `<option value="${escapeHtml(c.id)}" ${c.id === appState.activeClassId ? 'selected' : ''}>${escapeHtml(c.title)}</option>`
    ).join('');
  }

  const activeCls = getActiveClass();
  const countEl = document.getElementById('header-student-count');
  if (countEl && activeCls) {
    countEl.textContent = `${activeCls.students.length} قوتابی`;
  }
}

function refreshActiveClassViews() {
  updateHeaderClassUI();
  renderRosterPanel();
  renderWheelPanel();
  renderPointsGrid();
  renderGroupsGrid();
  syncCertificateFormWithClass();
  renderStarCertificatePreview();
  renderHomeDashboard();
  if (typeof renderTeacherToolkit === 'function') renderTeacherToolkit();
  if (typeof renderSaasAllViews === 'function') renderSaasAllViews();
  refreshLucideIcons();
}
