/* =========================================================================
   19. MODERN EDTECH SAAS + GAMIFICATION MODULES (POLAKAM v12)
       - Global Search & Notifications Center
       - My Classes Management Page
       - Enhanced Students Table, Search/Filter & Student Profile Modal
       - Homework Manager (CRUD, Due Dates, Overdue Filter, Completion Tracking)
       - Grades & Exams Manager (CRUD, Inline Scores, Averages, SVG Performance Chart)
       - Gamification Sub-Views (Leaderboard, Gold/Silver/Bronze Badges, Challenges, History)
       - Unified Classroom Activities Hub (Quick Picker + All Existing Tools)
       - Reports & Analytics Dashboard (Attendance, Performance, Homework, Class Comparison)
       - Unified Settings Page (Theme, Language, Profile, Sound, PWA, Sync)
========================================================================= */

function ensureSaasState() {
  if (!appState.saas || typeof appState.saas !== 'object') {
    appState.saas = createDefaultSaasState();
  }
  const s = appState.saas;
  if (!Array.isArray(s.homeworks)) s.homeworks = [];
  if (!Array.isArray(s.exams)) s.exams = [];
  if (!Array.isArray(s.rewardsHistory)) s.rewardsHistory = [];
  if (!Array.isArray(s.challenges)) s.challenges = [];
  if (!Array.isArray(s.activityLog)) s.activityLog = [];
  return s;
}

/* ==================== HELPER: REAL ANALYTICS CALCULATIONS ==================== */
function getTodayIsoDate() {
  return PolekemVault.day();
}

function getGlobalAttendanceSummaryForDate(dateStr) {
  const tk = typeof ensureToolkitState === 'function' ? ensureToolkitState() : (appState.toolkit || {});
  const att = (tk && tk.attendance) || {};
  let present = 0, absent = 0, late = 0, excused = 0, recorded = 0;
  (appState.classes || []).forEach(c => {
    const rec = (att[c.id] && att[c.id][dateStr]) || {};
    (c.students || []).forEach(stu => {
      const r = rec[stu.id];
      if (!r || !r.status) return;
      recorded++;
      if (r.status === 'present') present++;
      else if (r.status === 'absent') absent++;
      else if (r.status === 'late') late++;
      else if (r.status === 'excused') excused++;
    });
  });
  return { present, absent, late, excused, recorded };
}

function getClassHomeworkCompletionPct(classId) {
  const s = ensureSaasState();
  const cls = (appState.classes || []).find(c => c.id === classId);
  if (!cls || !cls.students.length) return null;
  const hws = s.homeworks.filter(h => h.classId === classId);
  if (hws.length === 0) return null;
  let totalSlots = 0, doneSlots = 0;
  hws.forEach(hw => {
    const comp = hw.completions || {};
    cls.students.forEach(stu => {
      totalSlots++;
      if (comp[stu.id] === 'done') doneSlots++;
    });
  });
  return totalSlots > 0 ? Math.round((doneSlots / totalSlots) * 100) : 0;
}

function getClassAveragePerformancePct(classId) {
  const s = ensureSaasState();
  const cls = (appState.classes || []).find(c => c.id === classId);
  if (!cls || !cls.students.length) return null;
  const exams = s.exams.filter(e => e.classId === classId);
  let sumPct = 0, count = 0;
  exams.forEach(ex => {
    const maxS = Math.max(1, Number(ex.maxScore) || 100);
    const scores = ex.scores || {};
    cls.students.forEach(stu => {
      const v = scores[stu.id];
      if (v !== undefined && v !== '' && v !== null && !Number.isNaN(Number(v))) {
        sumPct += Math.min(100, Math.max(0, (Number(v) / maxS) * 100));
        count++;
      }
    });
  });
  return count > 0 ? Math.round(sumPct / count) : null;
}

function getGlobalAveragePerformancePct() {
  let sum = 0, cnt = 0;
  (appState.classes || []).forEach(c => {
    const p = getClassAveragePerformancePct(c.id);
    if (p !== null) { sum += p; cnt++; }
  });
  return cnt > 0 ? Math.round(sum / cnt) : null;
}

function getPendingHomeworkCount() {
  const s = ensureSaasState();
  let pending = 0;
  s.homeworks.forEach(hw => {
    const cls = (appState.classes || []).find(c => c.id === hw.classId);
    const stus = cls ? cls.students : [];
    if (stus.length === 0) { pending++; return; }
    const comp = hw.completions || {};
    const allDone = stus.every(st => comp[st.id] === 'done');
    if (!allDone) pending++;
  });
  return pending;
}

function getStudentBadges(stu) {
  const pts = Number(stu.points) || 0;
  const parts = Number(stu.participations) || 0;
  const badges = [];
  if (pts >= 20) badges.push({ tier: 'gold', icon: 'crown', label: 'پاڵەوانی ئاڵتوونی' });
  else if (pts >= 10) badges.push({ tier: 'silver', icon: 'award', label: 'قوتابیی پێشەنگ' });
  else if (pts >= 3) badges.push({ tier: 'bronze', icon: 'star', label: 'ئەستێرەی گەشاوە' });
  if (parts >= 5) badges.push({ tier: 'teal', icon: 'flame', label: 'بەشداریی بەردەوام' });
  return badges;
}

function formatTimeAgo(ts) {
  if (!ts) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return t('ئێستا');
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return new Date(ts).toLocaleDateString('en-GB');
}

/* ==================== 1. GLOBAL SEARCH & NOTIFICATIONS CENTER ==================== */
function handleGlobalSearch(rawQuery) {
  const pop = document.getElementById('global-search-results');
  if (!pop) return;
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) {
    pop.classList.add('hidden');
    pop.innerHTML = '';
    return;
  }

  const results = [];
  // Search Classes
  (appState.classes || []).forEach(c => {
    if ((c.title || '').toLowerCase().includes(q)) {
      results.push({ type: 'class', icon: 'school', title: c.title, sub: `${c.students.length} ${t('قوتابی')}`, action: () => { switchClass(c.id); switchTab('roster'); } });
    }
    // Search Students
    (c.students || []).forEach(stu => {
      if ((stu.name || '').toLowerCase().includes(q)) {
        results.push({ type: 'student', icon: 'user', title: stu.name, sub: `${c.title} • ${stu.points || 0} ${t('خاڵ')}`, action: () => { switchClass(c.id); openStudentProfileModal(stu.id); } });
      }
    });
  });

  // Search Homeworks & Exams
  const s = ensureSaasState();
  s.homeworks.forEach(hw => {
    if ((hw.title || '').toLowerCase().includes(q)) {
      results.push({ type: 'homework', icon: 'book-open-check', title: hw.title, sub: hw.dueDate || '', action: () => { activeHomeworkId = hw.id; switchTab('homework'); } });
    }
  });
  s.exams.forEach(ex => {
    if ((ex.title || '').toLowerCase().includes(q)) {
      results.push({ type: 'exam', icon: 'graduation-cap', title: ex.title, sub: ex.date || '', action: () => { activeExamId = ex.id; switchTab('grades'); } });
    }
  });

  // Search Tools
  Object.keys(TAB_TITLES).forEach(k => {
    const lbl = t(TAB_TITLES[k]);
    if (lbl.toLowerCase().includes(q) || TAB_TITLES[k].toLowerCase().includes(q)) {
      results.push({ type: 'tool', icon: 'compass', title: lbl, sub: t('بەش'), action: () => switchTab(k) });
    }
  });

  const limited = results.slice(0, 8);
  window.__globalSearchActions = limited.map(r => r.action);
  if (limited.length === 0) {
    pop.innerHTML = `<div class="p-4 text-center text-xs font-bold text-calm-muted">${escapeHtml(t('هیچ ئەنجامێک نەدۆزرایەوە'))}</div>`;
  } else {
    pop.innerHTML = limited.map((r, i) => `
      <button type="button" onclick="runGlobalSearchResult(${i});"
        class="w-full text-start px-3.5 py-2.5 hover:bg-calm-tealSoft/70 flex items-center gap-3 rounded-xl transition">
        <span class="w-8 h-8 rounded-lg bg-calm-tealSoft text-calm-teal flex items-center justify-center shrink-0">
          <i data-lucide="${r.icon}" class="w-4 h-4"></i>
        </span>
        <span class="min-w-0 flex-1">
          <span class="block text-xs font-black text-calm-ink truncate" data-no-i18n="1">${escapeHtml(r.title)}</span>
          <span class="block text-[11px] font-semibold text-calm-muted truncate" data-no-i18n="1">${escapeHtml(r.sub)}</span>
        </span>
      </button>
    `).join('');
  }
  pop.classList.remove('hidden');
  refreshLucideIcons();
}

function runGlobalSearchResult(idx) {
  const fn = window.__globalSearchActions && window.__globalSearchActions[idx];
  closeGlobalSearch();
  if (typeof fn === 'function') fn();
}

function closeGlobalSearch() {
  const pop = document.getElementById('global-search-results');
  const inp = document.getElementById('global-search-input');
  if (pop) pop.classList.add('hidden');
  if (inp) inp.value = '';
}

function toggleNotificationsPopover(ev) {
  if (ev) ev.stopPropagation();
  playUiClick('action');
  const pop = document.getElementById('notifications-popover');
  if (!pop) return;
  const wasHidden = pop.classList.contains('hidden');
  closeLangMenus();
  closeGlobalSearch();
  if (wasHidden) {
    renderNotificationsCenter();
    pop.classList.remove('hidden');
  } else {
    pop.classList.add('hidden');
  }
}



function getNotifState() {
  try {
    const raw = localStorage.getItem(storageKey('notifications'));
    if (raw) {
      const p = JSON.parse(raw);
      return {
        readIds: Array.isArray(p.readIds) ? p.readIds : [],
        dismissedIds: Array.isArray(p.dismissedIds) ? p.dismissedIds : []
      };
    }
  } catch (e) {}
  return { readIds: [], dismissedIds: [] };
}

function saveNotifState(st) {
  try {
    localStorage.setItem(storageKey('notifications'), JSON.stringify({
      readIds: (st.readIds || []).slice(-120),
      dismissedIds: (st.dismissedIds || []).slice(-120)
    }));
  } catch (e) {}
}

function buildCurrentNotifications() {
  const s = ensureSaasState();
  const today = getTodayIsoDate();
  const st = getNotifState();
  const dismissedSet = new Set(st.dismissedIds);
  const readSet = new Set(st.readIds);
  const items = [];

  // Overdue homework alerts
  const overdue = s.homeworks.filter(hw => {
    if (!hw.dueDate || hw.dueDate >= today) return false;
    const cls = (appState.classes || []).find(c => c.id === hw.classId);
    if (!cls) return false;
    return cls.students.some(stu => (hw.completions || {})[stu.id] !== 'done');
  });
  overdue.forEach(hw => {
    const id = `overdue_${hw.id}_${today}`;
    if (dismissedSet.has(id)) return;
    items.push({
      id,
      unread: !readSet.has(id),
      tone: 'rose',
      icon: 'alert-circle',
      title: t('ئەرکی دواکەوتوو'),
      detail: `${hw.title} (${hw.dueDate})`,
      action: () => {
        document.getElementById('notifications-popover')?.classList.add('hidden');
        activeHomeworkId = hw.id;
        switchTab('homework');
      }
    });
  });

  // Attendance reminder for active class today
  const activeCls = getActiveClass();
  const attToday = getGlobalAttendanceSummaryForDate(today);
  if (activeCls && activeCls.students.length > 0 && attToday.recorded === 0) {
    const id = `att_${activeCls.id}_${today}`;
    if (!dismissedSet.has(id)) {
      items.push({
        id,
        unread: !readSet.has(id),
        tone: 'amber',
        icon: 'calendar-check',
        title: t('تۆمارکردنی ئامادەبوونی ئەمڕۆ'),
        detail: activeCls.title,
        action: () => {
          document.getElementById('notifications-popover')?.classList.add('hidden');
          switchTab('attendance');
        }
      });
    }
  }

  // Recent 5 real activities
  s.activityLog.slice(0, 5).forEach(act => {
    const id = `act_${act.id}`;
    if (dismissedSet.has(id)) return;
    items.push({
      id,
      unread: !readSet.has(id),
      tone: 'blue',
      icon: act.icon || 'activity',
      title: t(act.title),
      detail: `${act.detail} • ${formatTimeAgo(act.timestamp)}`,
      action: () => {
        document.getElementById('notifications-popover')?.classList.add('hidden');
      }
    });
  });

  return items;
}

function openNotificationItem(idx) {
  const item = window.__currentNotifItems && window.__currentNotifItems[idx];
  if (!item) return;
  const st = getNotifState();
  if (!st.readIds.includes(item.id)) {
    st.readIds.push(item.id);
    saveNotifState(st);
  }
  renderNotificationsCenter();
  if (typeof item.action === 'function') item.action();
}

function dismissNotificationItem(idx, ev) {
  if (ev) ev.stopPropagation();
  const item = window.__currentNotifItems && window.__currentNotifItems[idx];
  if (!item) return;
  const st = getNotifState();
  if (!st.dismissedIds.includes(item.id)) st.dismissedIds.push(item.id);
  if (!st.readIds.includes(item.id)) st.readIds.push(item.id);
  saveNotifState(st);
  playUiClick('action');
  renderNotificationsCenter();
}

function markAllNotificationsRead() {
  const items = buildCurrentNotifications();
  const st = getNotifState();
  items.forEach(it => {
    if (!st.readIds.includes(it.id)) st.readIds.push(it.id);
  });
  saveNotifState(st);
  playUiClick('success');
  renderNotificationsCenter();
  showToast('هەموو ئاگادارکردنەوەکان وەک خوێندراوە دیاری کران ✓');
}

function renderNotificationsCenter() {
  const list = document.getElementById('notifications-list');
  const badge = document.getElementById('notif-count-badge');
  const markAllBtn = document.getElementById('notif-mark-all-btn');
  const items = buildCurrentNotifications();
  window.__currentNotifItems = items;

  const unreadCount = items.filter(it => it.unread).length;
  if (badge) {
    badge.textContent = String(unreadCount);
    badge.classList.toggle('hidden', unreadCount === 0);
  }
  document.querySelectorAll('.notif-mobile-dot').forEach(dot => {
    dot.classList.toggle('hidden', unreadCount === 0);
  });
  if (markAllBtn) {
    markAllBtn.classList.toggle('hidden', unreadCount === 0);
  }

  if (!list) return;
  if (items.length === 0) {
    list.innerHTML = `<div class="py-8 text-center text-xs font-bold text-calm-muted">${escapeHtml(t('هیچ ئاگادارکردنەوەیەکی نوێ نییە'))}</div>`;
  } else {
    const toneMap = {
      rose: 'bg-rose-50 text-rose-600',
      amber: 'bg-amber-50 text-amber-600',
      blue: 'bg-calm-tealSoft text-calm-teal'
    };
    list.innerHTML = items.map((it, idx) => `
      <div class="group flex items-start gap-2 p-2.5 rounded-xl transition ${it.unread ? 'bg-blue-50/60 border border-blue-200/70' : 'hover:bg-slate-50 border border-transparent'}">
        <button type="button" onclick="openNotificationItem(${idx});" class="flex-1 min-w-0 text-start flex items-start gap-2.5">
          <span class="w-8 h-8 rounded-xl ${toneMap[it.tone] || toneMap.blue} flex items-center justify-center shrink-0 relative">
            <i data-lucide="${it.icon}" class="w-4 h-4"></i>
            ${it.unread ? '<span class="w-2 h-2 rounded-full bg-saas-blue absolute -top-0.5 -end-0.5 ring-2 ring-white"></span>' : ''}
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-xs ${it.unread ? 'font-black' : 'font-bold'} text-calm-ink truncate" data-no-i18n="1">${escapeHtml(it.title)}</span>
            <span class="block text-[11px] font-semibold text-calm-muted truncate mt-0.5" data-no-i18n="1">${escapeHtml(it.detail)}</span>
          </span>
        </button>
        <button type="button" onclick="dismissNotificationItem(${idx}, event);" aria-label="${escapeHtml(t('سڕینەوە'))}" title="${escapeHtml(t('سڕینەوە'))}"
          class="smart-btn w-6 h-6 rounded-lg text-calm-muted hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center shrink-0 mt-1">
          <i data-lucide="x" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    `).join('');
  }
  refreshLucideIcons();
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('#global-search-wrap')) {
    document.getElementById('global-search-results')?.classList.add('hidden');
  }
  if (!e.target.closest('#notifications-wrap') && !e.target.closest('[onclick*="toggleNotificationsPopover"]')) {
    document.getElementById('notifications-popover')?.classList.add('hidden');
  }
});

/* ==================== 2. MY CLASSES PAGE ==================== */
function renderClassesPage() {
  const grid = document.getElementById('classes-mgmt-grid');
  if (!grid) return;
  const prof = appState.profile || {};
  const subjectFallback = (prof.subject || '').trim() || t('وانە / پسپۆڕی');

  if (!appState.classes || appState.classes.length === 0) {
    grid.innerHTML = `<div class="col-span-full py-12 text-center text-sm font-bold text-calm-muted">${escapeHtml(t('هیچ پۆلێک نییە'))}</div>`;
    return;
  }

  const accentBars = ['from-blue-600 to-blue-500', 'from-teal-500 to-emerald-500', 'from-amber-500 to-orange-500', 'from-indigo-600 to-blue-600'];
  grid.innerHTML = appState.classes.map((cls, idx) => {
    const isCurrent = cls.id === appState.activeClassId;
    const totalPts = (cls.students || []).reduce((a, s) => a + (Number(s.points) || 0), 0);
    const hwPct = getClassHomeworkCompletionPct(cls.id);
    const perfPct = getClassAveragePerformancePct(cls.id);
    const barCls = accentBars[idx % accentBars.length];

    return `
      <div class="saas-card saas-card-hover overflow-hidden flex flex-col justify-between ${isCurrent ? 'ring-2 ring-saas-blue/40 border-saas-blue' : ''}">
        <div class="h-2 w-full bg-gradient-to-l ${barCls}"></div>
        <div class="p-5 space-y-4 flex-1 flex flex-col justify-between">
          <div>
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <h3 class="text-lg font-black text-calm-ink truncate" data-no-i18n="1">${escapeHtml(cls.title)}</h3>
                  ${isCurrent ? `<span class="px-2 py-0.5 rounded-lg bg-saas-blue text-white text-[10px] font-black">${escapeHtml(t('پۆلی چالاک'))}</span>` : ''}
                </div>
                <div class="text-xs font-bold text-calm-muted mt-0.5 truncate" data-no-i18n="1">${escapeHtml(subjectFallback)}</div>
              </div>
              <span class="px-2.5 py-1 rounded-xl bg-calm-tealSoft text-calm-tealDark font-black text-xs shrink-0">${cls.students.length} ${escapeHtml(t('قوتابی'))}</span>
            </div>

            <div class="grid grid-cols-3 gap-2 mt-4">
              <div class="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5 text-center">
                <div class="text-base font-black text-saas-blue tabular-nums">${totalPts}</div>
                <div class="text-[10px] font-bold text-calm-muted">${escapeHtml(t('خاڵەکان'))}</div>
              </div>
              <div class="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5 text-center">
                <div class="text-base font-black text-teal-600 tabular-nums">${hwPct !== null ? hwPct + '%' : '—'}</div>
                <div class="text-[10px] font-bold text-calm-muted">${escapeHtml(t('ئەرکەکان'))}</div>
              </div>
              <div class="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5 text-center">
                <div class="text-base font-black text-amber-600 tabular-nums">${perfPct !== null ? perfPct + '%' : '—'}</div>
                <div class="text-[10px] font-bold text-calm-muted">${escapeHtml(t('ئاستی گشتی'))}</div>
              </div>
            </div>
          </div>

          <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            <button type="button" onclick="switchClass('${escapeHtml(cls.id)}'); switchTab('roster');"
              class="smart-btn flex-1 py-2 px-3 rounded-xl bg-saas-blue hover:bg-saas-blueDark text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-xs">
              <i data-lucide="folder-open" class="w-3.5 h-3.5"></i>
              <span>${escapeHtml(t('کردنەوەی پۆل'))}</span>
            </button>
            <button type="button" onclick="switchClass('${escapeHtml(cls.id)}'); openRenameClassModal();"
              class="smart-btn p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700" title="${escapeHtml(t('گۆڕینی ناو'))}">
              <i data-lucide="pencil" class="w-4 h-4"></i>
            </button>
            <button type="button" onclick="switchClass('${escapeHtml(cls.id)}'); confirmDeleteCurrentClass();"
              class="smart-btn p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600" title="${escapeHtml(t('سڕینەوە'))}">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
  refreshLucideIcons();
}

/* ==================== 3. ENHANCED STUDENTS MANAGEMENT & PROFILE MODAL ==================== */
let rosterViewMode = 'table'; // 'table' | 'paste'

function setRosterViewMode(mode) {
  rosterViewMode = mode === 'paste' ? 'paste' : 'table';
  const tblWrap = document.getElementById('students-table-view');
  const pasteWrap = document.getElementById('students-paste-view');
  const bTbl = document.getElementById('roster-mode-table-btn');
  const bPaste = document.getElementById('roster-mode-paste-btn');
  if (tblWrap) tblWrap.classList.toggle('hidden', rosterViewMode !== 'table');
  if (pasteWrap) pasteWrap.classList.toggle('hidden', rosterViewMode !== 'paste');
  if (bTbl && bPaste) {
    bTbl.className = rosterViewMode === 'table'
      ? 'smart-btn px-3.5 py-1.5 rounded-xl bg-saas-blue text-white font-black text-xs'
      : 'smart-btn px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-extrabold text-xs';
    bPaste.className = rosterViewMode === 'paste'
      ? 'smart-btn px-3.5 py-1.5 rounded-xl bg-saas-blue text-white font-black text-xs'
      : 'smart-btn px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-extrabold text-xs';
  }
  if (rosterViewMode === 'table') renderStudentsTable();
}

function quickAddSingleStudent(ev) {
  if (ev) ev.preventDefault();
  const cls = getActiveClass();
  const inp = document.getElementById('quick-add-student-input');
  const name = (inp?.value || '').trim();
  if (!name) return;
  if (!window.__isProAccount && cls.students.length >= 25) {
    showToast('لە وەشانی خۆڕاییدا تەنها ٢٥ قوتابی ڕێگەپێدراوە — بۆ زیاتر هەژمارەکەت چالاک بکە');
    return;
  }
  cls.students.push(createStudent(name, 0, 0));
  inp.value = '';
  logActivity('student', 'user-plus', 'زیادکردنی قوتابیی نوێ', `${name} (${cls.title})`);
  saveState();
  playUiClick('add');
  refreshActiveClassViews();
  showToast(`${name} ✓`);
}

function editSingleStudentName(studentId) {
  const cls = getActiveClass();
  const stu = cls.students.find(s => s.id === studentId);
  if (!stu) return;
  const next = prompt(t('ناوی قوتابی'), stu.name);
  if (next && next.trim()) {
    stu.name = next.trim();
    cls.groups=[]; cls.groupIds=[];
    if(appState.cert.studentId===studentId)appState.cert.name=stu.name;
    saveState();
    refreshActiveClassViews();
    showToast('ناوی قوتابی نوێ کرایەوە ✓');
  }
}

function deleteSingleStudent(studentId) {
  const cls = getActiveClass();
  const stu = cls.students.find(s => s.id === studentId);
  if (!stu) return;
  openConfirmModal(t('سڕینەوەی قوتابی'), `${t('دڵنیایت لە سڕینەوەی')} «${stu.name}»؟`, () => {
    removeLinkedRecords(cls,[stu]);
    cls.students = cls.students.filter(s => s.id !== studentId);
    cls.pickedIds = (cls.pickedIds || []).filter(id => id !== studentId);
    saveState();
    refreshActiveClassViews();
    showToast('قوتابی سڕایەوە');
  });
}

function renderStudentsTable() {
  const tbody = document.getElementById('students-table-body');
  if (!tbody) return;
  const cls = getActiveClass();
  const q = (document.getElementById('students-search-input')?.value || '').trim().toLowerCase();
  const filterMode = document.getElementById('students-filter-select')?.value || 'all';

  let list = [...(cls.students || [])];
  if (q) list = list.filter(s => (s.name || '').toLowerCase().includes(q));
  if (filterMode === 'top') list.sort((a, b) => (Number(b.points) || 0) - (Number(a.points) || 0));
  else if (filterMode === 'active') list = list.filter(s => (Number(s.points) || 0) > 0 || (Number(s.participations) || 0) > 0);
  else if (filterMode === 'needs') list = list.filter(s => (Number(s.points) || 0) === 0);

  const maxPts = Math.max(1, ...(cls.students || []).map(s => Number(s.points) || 0));

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-10 text-center text-xs sm:text-sm font-bold text-calm-muted">${escapeHtml(t('هیچ قوتابییەک نەدۆزرایەوە'))}</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map((stu, idx) => {
    const pts = Number(stu.points) || 0;
    const parts = Number(stu.participations) || 0;
    const pct = pts > 0 ? Math.min(100, Math.round((pts / maxPts) * 100)) : 0;
    const initials = (stu.name || '?').trim().slice(0, 2);
    const badges = getStudentBadges(stu);
    return `
      <tr class="border-b border-slate-100 hover:bg-slate-50/80 transition">
        <td class="py-3 px-3 text-center text-xs font-black text-calm-muted tabular-nums">${idx + 1}</td>
        <td class="py-3 px-3">
          <button type="button" onclick="openStudentProfileModal('${escapeHtml(stu.id)}');" class="flex items-center gap-2.5 text-start group">
            <span class="w-9 h-9 rounded-xl bg-saas-blue/10 text-saas-blue font-black text-xs flex items-center justify-center shrink-0" data-no-i18n="1">${escapeHtml(initials)}</span>
            <span class="min-w-0">
              <span class="block font-extrabold text-sm text-calm-ink group-hover:text-saas-blue transition truncate" data-no-i18n="1">${escapeHtml(stu.name)}</span>
              ${badges.length ? `<span class="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600">${escapeHtml(t(badges[0].label))}</span>` : ''}
            </span>
          </button>
        </td>
        <td class="py-3 px-3 text-center">
          <span class="px-2.5 py-1 rounded-lg bg-calm-tealSoft text-calm-tealDark font-black text-xs tabular-nums">${pts}</span>
        </td>
        <td class="py-3 px-3 text-center text-xs font-bold text-calm-muted tabular-nums">${parts}</td>
        <td class="py-3 px-3 hidden sm:table-cell">
          <div class="w-28 h-2 rounded-full bg-slate-200 overflow-hidden">
            <div class="h-full rounded-full bg-gradient-to-l from-saas-blue to-saas-teal" style="width:${pct}%"></div>
          </div>
        </td>
        <td class="py-3 px-3">
          <div class="flex items-center justify-end gap-1">
            <button type="button" onclick="changeStudentPoints('${escapeHtml(stu.id)}', 1); renderStudentsTable();" class="smart-btn px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-black text-xs" title="+1">+1</button>
            <button type="button" onclick="openStudentProfileModal('${escapeHtml(stu.id)}');" class="smart-btn p-1.5 rounded-lg bg-calm-tealSoft text-calm-tealDark hover:opacity-90" title="${escapeHtml(t('پڕۆفایلی قوتابی'))}"><i data-lucide="eye" class="w-3.5 h-3.5"></i></button>
            <button type="button" onclick="editSingleStudentName('${escapeHtml(stu.id)}');" class="smart-btn p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200" title="${escapeHtml(t('دەستکاری'))}"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
            <button type="button" onclick="deleteSingleStudent('${escapeHtml(stu.id)}');" class="smart-btn p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100" title="${escapeHtml(t('سڕینەوە'))}"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
  refreshLucideIcons();
}

function openStudentProfileModal(studentId) {
  const cls = getActiveClass();
  const stu = cls.students.find(s => s.id === studentId);
  if (!stu) return;

  const modal = document.getElementById('student-profile-modal');
  const body = document.getElementById('student-profile-body');
  if (!modal || !body) return;

  const tk = typeof ensureToolkitState === 'function' ? ensureToolkitState() : {};
  const clsAtt = (tk.attendance && tk.attendance[cls.id]) || {};
  let attP = 0, attA = 0, attL = 0;
  Object.values(clsAtt).forEach(dayMap => {
    const r = dayMap && dayMap[stu.id];
    if (!r) return;
    if (r.status === 'present') attP++;
    else if (r.status === 'absent') attA++;
    else if (r.status === 'late') attL++;
  });

  const s = ensureSaasState();
  const examRows = s.exams.filter(e => e.classId === cls.id).map(ex => {
    const sc = ex.scores ? ex.scores[stu.id] : undefined;
    return { title: ex.title, date: ex.date, score: sc, maxScore: ex.maxScore || 100 };
  }).filter(x => x.score !== undefined && x.score !== '');

  const badges = getStudentBadges(stu);
  const rank = typeof getStudentRank === 'function' ? getStudentRank(cls, stu.id) : '1';

  body.innerHTML = `
    <div class="space-y-4">
      <div class="flex items-center gap-3.5 pb-4 border-b border-slate-100">
        <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-saas-blue to-saas-teal text-white font-black text-xl flex items-center justify-center shrink-0" data-no-i18n="1">${escapeHtml((stu.name || '?').slice(0, 2))}</div>
        <div class="min-w-0 flex-1">
          <h3 class="text-xl font-black text-calm-ink truncate" data-no-i18n="1">${escapeHtml(stu.name)}</h3>
          <div class="text-xs font-bold text-calm-muted" data-no-i18n="1">${escapeHtml(cls.title)} • #${escapeHtml(rank)}</div>
        </div>
        <button type="button" onclick="closeStudentProfileModal(); onCertStudentSelectChange('${escapeHtml(stu.id)}'); switchTab('star');"
          class="smart-btn px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-xs shrink-0 flex items-center gap-1.5">
          <i data-lucide="award" class="w-4 h-4"></i>
          <span>${escapeHtml(t('بڕوانامە'))}</span>
        </button>
      </div>

      <div class="grid grid-cols-3 gap-2.5">
        <div class="rounded-2xl bg-calm-tealSoft/60 p-3 text-center">
          <div class="text-2xl font-black text-saas-blue tabular-nums">${Number(stu.points) || 0}</div>
          <div class="text-[11px] font-bold text-calm-muted">${escapeHtml(t('خاڵەکان'))}</div>
        </div>
        <div class="rounded-2xl bg-emerald-50 p-3 text-center">
          <div class="text-2xl font-black text-emerald-600 tabular-nums">${attP}</div>
          <div class="text-[11px] font-bold text-calm-muted">${escapeHtml(t('ئامادە'))}</div>
        </div>
        <div class="rounded-2xl bg-rose-50 p-3 text-center">
          <div class="text-2xl font-black text-rose-600 tabular-nums">${attA}</div>
          <div class="text-[11px] font-bold text-calm-muted">${escapeHtml(t('نەهاتوو'))}</div>
        </div>
      </div>

      <div>
        <div class="text-xs font-black text-calm-ink mb-2">${escapeHtml(t('نیشانەکانی سەرکەوتن'))}</div>
        ${badges.length ? `<div class="flex flex-wrap gap-2">${badges.map(b => `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black"><i data-lucide="${b.icon}" class="w-3.5 h-3.5"></i>${escapeHtml(t(b.label))}</span>`).join('')}</div>`
          : `<div class="text-xs font-semibold text-calm-muted">${escapeHtml(t('هێشتا هیچ نیشانەیەکی وەرنەگرتووە'))}</div>`}
      </div>

      <div>
        <div class="text-xs font-black text-calm-ink mb-2">${escapeHtml(t('نمرەی تاقیکردنەوەکان'))}</div>
        ${examRows.length ? `<div class="space-y-1.5">${examRows.map(e => `
          <div class="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
            <span class="font-extrabold text-calm-ink" data-no-i18n="1">${escapeHtml(e.title)}</span>
            <span class="font-black text-saas-blue tabular-nums">${e.score} / ${e.maxScore}</span>
          </div>`).join('')}</div>`
          : `<div class="text-xs font-semibold text-calm-muted">${escapeHtml(t('هیچ نمرەیەک تۆمار نەکراوە'))}</div>`}
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
  refreshLucideIcons();
}

function closeStudentProfileModal() {
  document.getElementById('student-profile-modal')?.classList.add('hidden');
}

/* ==================== 4. HOMEWORK MANAGEMENT PAGE ==================== */
let activeHomeworkId = null;
let hwFilterMode = 'all';

function createHomeworkAssignment(ev) {
  if (ev) ev.preventDefault();
  const s = ensureSaasState();
  const title = (document.getElementById('hw-title-input')?.value || '').trim();
  const classId = document.getElementById('hw-class-select')?.value || getActiveClass()?.id;
  const dueDate = document.getElementById('hw-due-input')?.value || getTodayIsoDate();
  const description = (document.getElementById('hw-desc-input')?.value || '').trim();
  if (!title) return;

  const hw = {
    id: 'hw_' + Math.random().toString(36).slice(2, 9),
    classId,
    title,
    description,
    dueDate,
    completions: {},
    createdAt: Date.now()
  };
  s.homeworks.unshift(hw);
  activeHomeworkId = hw.id;
  document.getElementById('hw-create-form')?.reset();
  const clsTitle = (appState.classes.find(c => c.id === classId)?.title) || '';
  logActivity('homework', 'book-open-check', 'زیادکردنی ئەرکی ماڵەوە', `${title} (${clsTitle})`);
  saveState();
  playUiClick('success');
  renderHomeworkPage();
  renderHomeDashboard();
  showToast('ئەرکی ماڵەوە زیاد کرا ✓');
}

function setHomeworkStudentStatus(hwId, studentId, status) {
  const s = ensureSaasState();
  const hw = s.homeworks.find(x => x.id === hwId);
  if (!hw) return;
  if (!hw.completions) hw.completions = {};
  hw.completions[studentId] = status;
  saveState();
  playUiClick('action');
  renderHomeworkPage();
  renderHomeDashboard();
}

function markAllHomeworkDone(hwId) {
  const s = ensureSaasState();
  const hw = s.homeworks.find(x => x.id === hwId);
  if (!hw) return;
  const cls = appState.classes.find(c => c.id === hw.classId);
  if (!cls) return;
  if (!hw.completions) hw.completions = {};
  cls.students.forEach(st => { hw.completions[st.id] = 'done'; });
  saveState();
  playUiClick('success');
  renderHomeworkPage();
  renderHomeDashboard();
  showToast('هەموو قوتابییان وەک تەواوکراو تۆمار کران ✓');
}

function deleteHomeworkAssignment(hwId) {
  const s = ensureSaasState();
  const hw = s.homeworks.find(x => x.id === hwId);
  if (!hw) return;
  openConfirmModal(t('سڕینەوەی ئەرک'), `${t('دڵنیایت لە سڕینەوەی')} «${hw.title}»؟`, () => {
    s.homeworks = s.homeworks.filter(x => x.id !== hwId);
    if (activeHomeworkId === hwId) activeHomeworkId = s.homeworks[0]?.id || null;
    saveState();
    renderHomeworkPage();
    renderHomeDashboard();
    showToast('ئەرک سڕایەوە');
  });
}

function setHomeworkFilter(mode) {
  hwFilterMode = mode;
  renderHomeworkPage();
}

function renderHomeworkPage() {
  const s = ensureSaasState();
  const clsSel = document.getElementById('hw-class-select');
  if (clsSel) {
    const prev = clsSel.value || appState.activeClassId;
    clsSel.innerHTML = appState.classes.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.title)}</option>`).join('');
    if (appState.classes.some(c => c.id === prev)) clsSel.value = prev;
  }
  const dueInp = document.getElementById('hw-due-input');
  if (dueInp && !dueInp.value) dueInp.value = getTodayIsoDate();

  ['all', 'pending', 'overdue', 'completed'].forEach(f => {
    const b = document.getElementById('hw-filter-' + f);
    if (!b) return;
    b.className = hwFilterMode === f
      ? 'smart-btn px-3 py-1.5 rounded-xl bg-saas-blue text-white font-black text-xs'
      : 'smart-btn px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-extrabold text-xs hover:bg-slate-200';
  });

  const today = getTodayIsoDate();
  const listWrap = document.getElementById('hw-list-container');
  const detailWrap = document.getElementById('hw-detail-container');
  if (!listWrap || !detailWrap) return;

  const filtered = s.homeworks.filter(hw => {
    const cls = appState.classes.find(c => c.id === hw.classId);
    const total = cls ? cls.students.length : 0;
    const done = cls ? cls.students.filter(st => (hw.completions || {})[st.id] === 'done').length : 0;
    const isComplete = total > 0 && done === total;
    const isOverdue = !isComplete && hw.dueDate && hw.dueDate < today;
    if (hwFilterMode === 'completed') return isComplete;
    if (hwFilterMode === 'overdue') return isOverdue;
    if (hwFilterMode === 'pending') return !isComplete;
    return true;
  });

  if (filtered.length === 0) {
    listWrap.innerHTML = `<div class="py-10 text-center text-xs sm:text-sm font-bold text-calm-muted">${escapeHtml(t('هیچ ئەرکێکی ماڵەوە لەم بەشەدا نییە'))}</div>`;
  } else {
    if (!activeHomeworkId || !s.homeworks.some(h => h.id === activeHomeworkId)) {
      activeHomeworkId = filtered[0].id;
    }
    listWrap.innerHTML = filtered.map(hw => {
      const cls = appState.classes.find(c => c.id === hw.classId);
      const total = cls ? cls.students.length : 0;
      const done = cls ? cls.students.filter(st => (hw.completions || {})[st.id] === 'done').length : 0;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      const isComplete = total > 0 && done === total;
      const isOverdue = !isComplete && hw.dueDate && hw.dueDate < today;
      const isSel = hw.id === activeHomeworkId;

      const statusPill = isComplete
        ? `<span class="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[10px] font-black">${escapeHtml(t('تەواو'))}</span>`
        : isOverdue
          ? `<span class="px-2 py-0.5 rounded-lg bg-rose-100 text-rose-700 text-[10px] font-black">${escapeHtml(t('دواکەوتوو'))}</span>`
          : `<span class="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 text-[10px] font-black">${escapeHtml(t('چاوەڕوانکراو'))}</span>`;

      return `
        <div onclick="activeHomeworkId='${escapeHtml(hw.id)}'; renderHomeworkPage();"
          class="cursor-pointer rounded-2xl border p-4 space-y-2.5 transition ${isSel ? 'border-saas-blue bg-calm-tealSoft/35 shadow-sm' : 'border-slate-200 bg-white hover:border-saas-blue/40'}">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="font-black text-sm text-calm-ink truncate" data-no-i18n="1">${escapeHtml(hw.title)}</div>
              <div class="text-[11px] font-bold text-calm-muted mt-0.5" data-no-i18n="1">${escapeHtml(cls ? cls.title : '—')} • <span dir="ltr">${escapeHtml(hw.dueDate || '')}</span></div>
            </div>
            ${statusPill}
          </div>
          <div class="flex items-center gap-2">
            <div class="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
              <div class="h-full rounded-full ${isComplete ? 'bg-emerald-500' : 'bg-saas-blue'}" style="width:${pct}%"></div>
            </div>
            <span class="text-[11px] font-black text-calm-muted tabular-nums">${done}/${total}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  const activeHw = s.homeworks.find(h => h.id === activeHomeworkId);
  if (!activeHw) {
    detailWrap.innerHTML = `<div class="py-12 text-center text-xs sm:text-sm font-bold text-calm-muted">${escapeHtml(t('ئەرکێک هەڵبژێرە یان ئەرکێکی نوێ دروست بکە بۆ بەدواداچوونی قوتابییان'))}</div>`;
    refreshLucideIcons();
    return;
  }

  const cls = appState.classes.find(c => c.id === activeHw.classId);
  const stus = cls ? cls.students : [];
  detailWrap.innerHTML = `
    <div class="space-y-4">
      <div class="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h3 class="text-lg font-black text-calm-ink" data-no-i18n="1">${escapeHtml(activeHw.title)}</h3>
          <div class="text-xs font-bold text-calm-muted mt-0.5" data-no-i18n="1">${escapeHtml(cls ? cls.title : '—')} • ${escapeHtml(t('دوا مۆڵەت'))}: <span dir="ltr">${escapeHtml(activeHw.dueDate)}</span></div>
          ${activeHw.description ? `<p class="text-xs font-semibold text-slate-600 mt-1.5" data-no-i18n="1">${escapeHtml(activeHw.description)}</p>` : ''}
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" onclick="markAllHomeworkDone('${escapeHtml(activeHw.id)}');" class="smart-btn px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-black text-xs">✓ ${escapeHtml(t('هەمووان تەواویان کرد'))}</button>
          <button type="button" onclick="deleteHomeworkAssignment('${escapeHtml(activeHw.id)}');" class="smart-btn p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
        </div>
      </div>

      ${stus.length === 0 ? `<div class="py-8 text-center text-xs font-bold text-calm-muted">${escapeHtml(t('هیچ قوتابییەک لەم پۆلەدا نییە'))}</div>` : `
        <div class="space-y-2 max-h-[420px] overflow-y-auto pe-1">
          ${stus.map((st, i) => {
            const val = (activeHw.completions || {})[st.id] || 'pending';
            return `
              <div class="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-6 h-6 rounded-lg bg-calm-tealSoft text-calm-tealDark font-black text-xs flex items-center justify-center shrink-0">${i + 1}</span>
                  <span class="font-extrabold text-sm text-calm-ink truncate" data-no-i18n="1">${escapeHtml(st.name)}</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <button type="button" onclick="setHomeworkStudentStatus('${escapeHtml(activeHw.id)}','${escapeHtml(st.id)}','done');"
                    class="smart-btn px-2.5 py-1 rounded-lg text-xs font-black ${val === 'done' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}">${escapeHtml(t('تەواو'))}</button>
                  <button type="button" onclick="setHomeworkStudentStatus('${escapeHtml(activeHw.id)}','${escapeHtml(st.id)}','late');"
                    class="smart-btn px-2.5 py-1 rounded-lg text-xs font-black ${val === 'late' ? 'bg-amber-500 text-white' : 'bg-white border border-slate-200 text-slate-600'}">${escapeHtml(t('دواکەوتوو'))}</button>
                  <button type="button" onclick="setHomeworkStudentStatus('${escapeHtml(activeHw.id)}','${escapeHtml(st.id)}','pending');"
                    class="smart-btn px-2.5 py-1 rounded-lg text-xs font-black ${val === 'pending' ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}">${escapeHtml(t('نەیهێناوە'))}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;
  refreshLucideIcons();
}

/* ==================== 5. GRADES & EXAMS MANAGEMENT PAGE ==================== */
let activeExamId = null;

function createExamRecord(ev) {
  if (ev) ev.preventDefault();
  const s = ensureSaasState();
  const title = (document.getElementById('exam-title-input')?.value || '').trim();
  const classId = document.getElementById('exam-class-select')?.value || getActiveClass()?.id;
  const date = document.getElementById('exam-date-input')?.value || getTodayIsoDate();
  const maxScore = Math.max(1, Number(document.getElementById('exam-max-input')?.value) || 20);
  if (!title) return;

  const ex = {
    id: 'ex_' + Math.random().toString(36).slice(2, 9),
    classId,
    title,
    date,
    maxScore,
    scores: {},
    createdAt: Date.now()
  };
  s.exams.unshift(ex);
  activeExamId = ex.id;
  document.getElementById('exam-create-form')?.reset();
  const clsTitle = (appState.classes.find(c => c.id === classId)?.title) || '';
  logActivity('grades', 'graduation-cap', 'تۆمارکردنی تاقیکردنەوەی نوێ', `${title} (${clsTitle})`);
  saveState();
  playUiClick('success');
  renderGradesPage();
  renderHomeDashboard();
  showToast('تاقیکردنەوە دروست کرا ✓');
}

function updateStudentExamScore(examId, studentId, rawVal) {
  const s = ensureSaasState();
  const ex = s.exams.find(x => x.id === examId);
  if (!ex) return;
  if (!ex.scores) ex.scores = {};
  if (rawVal === '' || rawVal === null) {
    delete ex.scores[studentId];
  } else {
    const num = Math.max(0, Math.min(Number(ex.maxScore) || 100, Number(rawVal)));
    ex.scores[studentId] = num;
  }
  saveState();
  renderExamStatsAndChart(ex);
  renderHomeDashboard();
}

function deleteExamRecord(examId) {
  const s = ensureSaasState();
  const ex = s.exams.find(x => x.id === examId);
  if (!ex) return;
  openConfirmModal(t('سڕینەوەی تاقیکردنەوە'), `${t('دڵنیایت لە سڕینەوەی')} «${ex.title}»؟`, () => {
    s.exams = s.exams.filter(x => x.id !== examId);
    if (activeExamId === examId) activeExamId = s.exams[0]?.id || null;
    saveState();
    renderGradesPage();
    renderHomeDashboard();
    showToast('تاقیکردنەوە سڕایەوە');
  });
}

function exportExamGradesCsv(examId) {
  const s = ensureSaasState();
  const ex = s.exams.find(x => x.id === examId);
  if (!ex) return;
  const cls = appState.classes.find(c => c.id === ex.classId);
  if (!cls) return;
  const csvEsc = PolekemVault.csv;
  const lines = [[t('ناوی قوتابی'), t('نمرە'), t('کۆی گشتی'), '%'].map(csvEsc).join(',')];
  cls.students.forEach(st => {
    const sc = ex.scores ? ex.scores[st.id] : '';
    const pct = (sc !== '' && sc !== undefined) ? Math.round((Number(sc) / (Number(ex.maxScore) || 100)) * 100) + '%' : '—';
    lines.push([st.name, sc ?? '', ex.maxScore, pct].map(csvEsc).join(','));
  });
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `polakam-grades-${ex.date || 'exam'}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('نمرەکان بە Excel (CSV) دابەزێنران ✓');
}

function renderExamStatsAndChart(ex) {
  const statsEl = document.getElementById('exam-stats-summary');
  const chartEl = document.getElementById('exam-svg-chart');
  if (!ex || !statsEl || !chartEl) return;
  const cls = appState.classes.find(c => c.id === ex.classId);
  const stus = cls ? cls.students : [];
  const maxS = Math.max(1, Number(ex.maxScore) || 100);
  const vals = stus.map(st => ({ name: st.name, val: ex.scores ? ex.scores[st.id] : undefined }))
    .filter(x => x.val !== undefined && x.val !== '' && !Number.isNaN(Number(x.val)));

  if (vals.length === 0) {
    statsEl.innerHTML = `<div class="col-span-3 text-center text-xs font-bold text-calm-muted py-2">${escapeHtml(t('نمرە بۆ قوتابییان بنووسە بۆ بینینی تێکڕا و گراف'))}</div>`;
    chartEl.innerHTML = '';
    return;
  }

  const nums = vals.map(x => Number(x.val));
  const avg = (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1);
  const avgPct = Math.round((Number(avg) / maxS) * 100);
  const hi = Math.max(...nums);
  const lo = Math.min(...nums);

  statsEl.innerHTML = `
    <div class="rounded-xl bg-calm-tealSoft/60 p-3 text-center">
      <div class="text-xl font-black text-saas-blue tabular-nums">${avg} <span class="text-xs opacity-70">(${avgPct}%)</span></div>
      <div class="text-[11px] font-bold text-calm-muted">${escapeHtml(t('تێکڕای پۆل'))}</div>
    </div>
    <div class="rounded-xl bg-emerald-50 p-3 text-center">
      <div class="text-xl font-black text-emerald-600 tabular-nums">${hi} / ${maxS}</div>
      <div class="text-[11px] font-bold text-calm-muted">${escapeHtml(t('بەرزترین نمرە'))}</div>
    </div>
    <div class="rounded-xl bg-amber-50 p-3 text-center">
      <div class="text-xl font-black text-amber-600 tabular-nums">${lo} / ${maxS}</div>
      <div class="text-[11px] font-bold text-calm-muted">${escapeHtml(t('نزمترین نمرە'))}</div>
    </div>
  `;

  // Clean distribution bars (Excellent >=85%, Good 70-84%, Average 50-69%, Needs Support <50%)
  const buckets = [
    { label: '85–100%', color: '#14B8A6', count: nums.filter(n => (n / maxS) * 100 >= 85).length },
    { label: '70–84%', color: '#2563EB', count: nums.filter(n => (n / maxS) * 100 >= 70 && (n / maxS) * 100 < 85).length },
    { label: '50–69%', color: '#F59E0B', count: nums.filter(n => (n / maxS) * 100 >= 50 && (n / maxS) * 100 < 70).length },
    { label: '< 50%', color: '#EF4444', count: nums.filter(n => (n / maxS) * 100 < 50).length }
  ];
  const maxC = Math.max(1, ...buckets.map(b => b.count));

  chartEl.innerHTML = `
    <div class="grid grid-cols-4 gap-3 items-end h-28 pt-4 px-2">
      ${buckets.map(b => {
        const hPct = Math.max(8, Math.round((b.count / maxC) * 100));
        return `
          <div class="flex flex-col items-center gap-1 h-full justify-end">
            <span class="text-xs font-black text-calm-ink tabular-nums">${b.count}</span>
            <div class="w-full max-w-[46px] rounded-t-xl transition-all duration-300" style="height:${hPct}%; background:${b.color}"></div>
            <span dir="ltr" class="text-[10px] font-bold text-calm-muted">${b.label}</span>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderGradesPage() {
  const s = ensureSaasState();
  const clsSel = document.getElementById('exam-class-select');
  if (clsSel) {
    const prev = clsSel.value || appState.activeClassId;
    clsSel.innerHTML = appState.classes.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.title)}</option>`).join('');
    if (appState.classes.some(c => c.id === prev)) clsSel.value = prev;
  }
  const dtInp = document.getElementById('exam-date-input');
  if (dtInp && !dtInp.value) dtInp.value = getTodayIsoDate();

  const listEl = document.getElementById('exams-list-container');
  const editorEl = document.getElementById('exam-scores-container');
  if (!listEl || !editorEl) return;

  if (s.exams.length === 0) {
    listEl.innerHTML = `<div class="py-10 text-center text-xs font-bold text-calm-muted">${escapeHtml(t('هێشتا هیچ تاقیکردنەوەیەک دروست نەکراوە'))}</div>`;
    editorEl.innerHTML = `<div class="py-12 text-center text-xs sm:text-sm font-bold text-calm-muted">${escapeHtml(t('تاقیکردنەوەیەکی نوێ دروست بکە بۆ تۆمارکردنی نمرەی قوتابییان'))}</div>`;
    return;
  }

  if (!activeExamId || !s.exams.some(e => e.id === activeExamId)) activeExamId = s.exams[0].id;

  listEl.innerHTML = s.exams.map(ex => {
    const cls = appState.classes.find(c => c.id === ex.classId);
    const isSel = ex.id === activeExamId;
    const entered = Object.keys(ex.scores || {}).length;
    return `
      <div onclick="activeExamId='${escapeHtml(ex.id)}'; renderGradesPage();"
        class="cursor-pointer rounded-2xl border p-3.5 transition ${isSel ? 'border-saas-blue bg-calm-tealSoft/35 shadow-sm' : 'border-slate-200 bg-white hover:border-saas-blue/40'}">
        <div class="flex items-center justify-between gap-2">
          <span class="font-black text-sm text-calm-ink truncate" data-no-i18n="1">${escapeHtml(ex.title)}</span>
          <span class="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-black tabular-nums">${ex.maxScore}</span>
        </div>
        <div class="text-[11px] font-bold text-calm-muted mt-1 flex items-center justify-between">
          <span data-no-i18n="1">${escapeHtml(cls ? cls.title : '—')}</span>
          <span dir="ltr">${escapeHtml(ex.date || '')} • ${entered}/${cls ? cls.students.length : 0}</span>
        </div>
      </div>
    `;
  }).join('');

  const ex = s.exams.find(x => x.id === activeExamId);
  const cls = appState.classes.find(c => c.id === ex.classId);
  const stus = cls ? cls.students : [];

  editorEl.innerHTML = `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h3 class="text-lg font-black text-calm-ink" data-no-i18n="1">${escapeHtml(ex.title)}</h3>
          <div class="text-xs font-bold text-calm-muted" data-no-i18n="1">${escapeHtml(cls ? cls.title : '—')} • ${escapeHtml(t('نمرەی کۆتایی'))}: ${ex.maxScore}</div>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="exportExamGradesCsv('${escapeHtml(ex.id)}');" class="smart-btn px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs">⬇ Excel</button>
          <button type="button" onclick="deleteExamRecord('${escapeHtml(ex.id)}');" class="smart-btn p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
        </div>
      </div>

      <div id="exam-stats-summary" class="grid grid-cols-3 gap-2.5"></div>
      <div id="exam-svg-chart" class="rounded-2xl bg-slate-50 border border-slate-200/80 p-3"></div>

      ${stus.length === 0 ? `<div class="py-8 text-center text-xs font-bold text-calm-muted">${escapeHtml(t('هیچ قوتابییەک لەم پۆلەدا نییە'))}</div>` : `
        <div class="space-y-2 max-h-[340px] overflow-y-auto pe-1">
          ${stus.map((st, idx) => {
            const val = ex.scores && ex.scores[st.id] !== undefined ? ex.scores[st.id] : '';
            return `
              <div class="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200/80">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-6 h-6 rounded-lg bg-calm-tealSoft text-calm-tealDark font-black text-xs flex items-center justify-center shrink-0">${idx + 1}</span>
                  <span class="font-extrabold text-sm text-calm-ink truncate" data-no-i18n="1">${escapeHtml(st.name)}</span>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <input type="number" dir="ltr" min="0" max="${ex.maxScore}" step="0.5" value="${escapeHtml(val)}"
                    oninput="updateStudentExamScore('${escapeHtml(ex.id)}','${escapeHtml(st.id)}', this.value);"
                    placeholder="—" class="w-20 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-center font-black text-sm outline-none focus:border-saas-blue" />
                  <span class="text-xs font-bold text-calm-muted">/ ${ex.maxScore}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;
  renderExamStatsAndChart(ex);
  refreshLucideIcons();
}

/* ==================== 6. REWARDS & GAMIFICATION SUB-VIEWS ==================== */
let activeGamificationSubTab = 'grid';

function setGamificationSubTab(tab) {
  activeGamificationSubTab = tab;
  ['grid', 'leaderboard', 'challenges', 'history'].forEach(k => {
    const b = document.getElementById('gam-tab-' + k);
    const p = document.getElementById('gam-panel-' + k);
    if (b) {
      b.className = k === tab
        ? 'smart-btn px-3.5 py-1.5 rounded-xl bg-saas-blue text-white font-black text-xs sm:text-sm shadow-xs'
        : 'smart-btn px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm';
    }
    if (p) p.classList.toggle('hidden', k !== tab);
  });
  renderGamificationSubViews();
}

function recordRewardHistory(cls, stu, delta) {
  const s = ensureSaasState();
  s.rewardsHistory.unshift({
    id: 'rw_' + Math.random().toString(36).slice(2, 8),
    classId: cls.id,
    className: cls.title,
    studentId: stu.id,
    studentName: stu.name,
    delta,
    timestamp: Date.now()
  });
  if (s.rewardsHistory.length > 60) s.rewardsHistory = s.rewardsHistory.slice(0, 60);
}

function createWeeklyChallenge(ev) {
  if (ev) ev.preventDefault();
  const s = ensureSaasState();
  const title = (document.getElementById('challenge-title-input')?.value || '').trim();
  const targetPoints = Math.max(1, Number(document.getElementById('challenge-target-input')?.value) || 50);
  const reward = (document.getElementById('challenge-reward-input')?.value || '').trim();
  if (!title) return;
  s.challenges.unshift({
    id: 'ch_' + Math.random().toString(36).slice(2, 8),
    classId: getActiveClass()?.id || '',
    title,
    targetPoints,
    reward,
    createdAt: Date.now()
  });
  document.getElementById('challenge-create-form')?.reset();
  logActivity('challenge', 'target', 'ئاڵنگاریی هەفتانەی نوێ', title);
  saveState();
  playUiClick('success');
  renderGamificationSubViews();
  showToast('ئاڵنگاریی نوێ زیاد کرا ✓');
}

function deleteWeeklyChallenge(id) {
  const s = ensureSaasState();
  s.challenges = s.challenges.filter(c => c.id !== id);
  saveState();
  renderGamificationSubViews();
}

function renderGamificationSubViews() {
  const cls = getActiveClass();
  const s = ensureSaasState();
  if (!cls) return;

  // 1. Leaderboard & Achievement Badges
  const lbWrap = document.getElementById('gam-leaderboard-list');
  if (lbWrap) {
    const sorted = [...cls.students].sort((a, b) => (Number(b.points) || 0) - (Number(a.points) || 0));
    if (sorted.length === 0) {
      lbWrap.innerHTML = `<div class="py-10 text-center text-xs font-bold text-calm-muted">${escapeHtml(t('هیچ قوتابییەک نییە'))}</div>`;
    } else {
      lbWrap.innerHTML = sorted.map((st, idx) => {
        const tierCls = idx === 0
          ? 'border-amber-400 bg-amber-50/70'
          : idx === 1
            ? 'border-slate-300 bg-slate-50'
            : idx === 2
              ? 'border-orange-300 bg-orange-50/60'
              : 'border-slate-200 bg-white';
        const rankBadge = idx === 0
          ? 'bg-amber-400 text-slate-900'
          : idx === 1
            ? 'bg-slate-400 text-white'
            : idx === 2
              ? 'bg-orange-400 text-white'
              : 'bg-slate-100 text-slate-600';
        const badges = getStudentBadges(st);
        return `
          <div class="rounded-2xl border-2 ${tierCls} px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <span class="w-8 h-8 rounded-xl ${rankBadge} font-black text-sm flex items-center justify-center shrink-0">${idx + 1}</span>
              <div class="min-w-0">
                <div class="font-black text-sm sm:text-base text-calm-ink truncate" data-no-i18n="1">${escapeHtml(st.name)}</div>
                <div class="flex flex-wrap gap-1 mt-0.5">
                  ${badges.map(b => `<span class="px-2 py-0.5 rounded-md bg-white border border-amber-200 text-[10px] font-black text-amber-800">${escapeHtml(t(b.label))}</span>`).join('')}
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="px-3 py-1 rounded-xl bg-saas-blue text-white font-black text-xs tabular-nums">${Number(st.points) || 0} ${escapeHtml(t('خاڵ'))}</span>
              <button type="button" onclick="onCertStudentSelectChange('${escapeHtml(st.id)}'); switchTab('star');" class="smart-btn p-2 rounded-xl bg-white border border-slate-200 text-amber-600 hover:bg-amber-50" title="${escapeHtml(t('بڕوانامە'))}">
                <i data-lucide="award" class="w-4 h-4"></i>
              </button>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // 2. Weekly Challenges
  const chWrap = document.getElementById('gam-challenges-list');
  if (chWrap) {
    const classPts = cls.students.reduce((a, st) => a + (Number(st.points) || 0), 0);
    if (s.challenges.length === 0) {
      chWrap.innerHTML = `<div class="py-8 text-center text-xs font-bold text-calm-muted">${escapeHtml(t('هێشتا هیچ ئاڵنگارییەک دروست نەکراوە'))}</div>`;
    } else {
      chWrap.innerHTML = s.challenges.map(ch => {
        const pct = Math.min(100, Math.round((classPts / Math.max(1, ch.targetPoints)) * 100));
        const done = pct >= 100;
        return `
          <div class="rounded-2xl border ${done ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-white'} p-4 space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="font-black text-sm text-calm-ink" data-no-i18n="1">${escapeHtml(ch.title)}</div>
                ${ch.reward ? `<div class="text-xs font-bold text-amber-700 mt-0.5" data-no-i18n="1">${escapeHtml(t('پاداشت'))}: ${escapeHtml(ch.reward)}</div>` : ''}
              </div>
              <button type="button" onclick="deleteWeeklyChallenge('${escapeHtml(ch.id)}');" class="text-rose-500 hover:text-rose-700 p-1"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
            </div>
            <div class="flex items-center gap-2.5">
              <div class="flex-1 h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div class="h-full rounded-full ${done ? 'bg-emerald-500' : 'bg-gradient-to-l from-saas-blue to-saas-teal'}" style="width:${pct}%"></div>
              </div>
              <span class="text-xs font-black text-calm-ink tabular-nums">${classPts}/${ch.targetPoints} (${pct}%)</span>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // 3. Rewards History
  const histWrap = document.getElementById('gam-history-list');
  if (histWrap) {
    if (s.rewardsHistory.length === 0) {
      histWrap.innerHTML = `<div class="py-8 text-center text-xs font-bold text-calm-muted">${escapeHtml(t('هێشتا هیچ تۆمارێکی پاداشت نییە'))}</div>`;
    } else {
      histWrap.innerHTML = s.rewardsHistory.slice(0, 25).map(r => `
        <div class="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
          <div class="min-w-0">
            <span class="font-black text-calm-ink" data-no-i18n="1">${escapeHtml(r.studentName)}</span>
            <span class="text-calm-muted font-bold ms-2" data-no-i18n="1">${escapeHtml(r.className)}</span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="px-2 py-0.5 rounded-lg font-black ${r.delta > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">${r.delta > 0 ? '+' : ''}${r.delta}</span>
            <span class="text-[11px] font-bold text-calm-muted">${escapeHtml(formatTimeAgo(r.timestamp))}</span>
          </div>
        </div>
      `).join('');
    }
  }
  refreshLucideIcons();
}

/* ==================== 7. CLASSROOM ACTIVITIES HUB (QUICK PICKER + ALL TOOLS) ==================== */
function quickPickRandomStudent() {
  const cls = getActiveClass();
  const out = document.getElementById('activities-quick-picker-result');
  if (!cls || cls.students.length === 0) {
    showToast('هیچ قوتابییەک لەم پۆلەدا نییە');
    return;
  }
  const picked = cls.students[Math.floor(Math.random() * cls.students.length)];
  if (out) {
    out.textContent = picked.name;
    out.classList.remove('animate-pop');
    void out.offsetWidth;
    out.classList.add('animate-pop');
  }
  playWinFanfare();
}

function renderActivitiesHub() {
  const cls = getActiveClass();
  const sub = document.getElementById('activities-class-badge');
  if (sub && cls) sub.textContent = `${cls.title} • ${cls.students.length} ${t('قوتابی')}`;
  refreshLucideIcons();
}

/* ==================== 8. REPORTS & ANALYTICS PAGE ==================== */
function renderReportsAnalyticsPage() {
  const container = document.getElementById('reports-analytics-content');
  if (!container) return;

  const s = ensureSaasState();
  const tk = typeof ensureToolkitState === 'function' ? ensureToolkitState() : {};
  const today = getTodayIsoDate();
  const attToday = getGlobalAttendanceSummaryForDate(today);
  const totalStudents = appState.classes.reduce((a, c) => a + c.students.length, 0);
  const totalPoints = appState.classes.reduce((a, c) => a + c.students.reduce((x, st) => x + (Number(st.points) || 0), 0), 0);
  const avgPerf = getGlobalAveragePerformancePct();

  // Class comparison rows
  const classStats = appState.classes.map(c => {
    const pts = c.students.reduce((a, st) => a + (Number(st.points) || 0), 0);
    const hwPct = getClassHomeworkCompletionPct(c.id);
    const perfPct = getClassAveragePerformancePct(c.id);
    return { title: c.title, count: c.students.length, pts, hwPct, perfPct };
  });
  const maxPts = Math.max(1, ...classStats.map(x => x.pts));

  // Total recorded attendance days across active class
  const activeCls = getActiveClass();
  const clsAttObj = (tk.attendance && activeCls && tk.attendance[activeCls.id]) || {};
  let sumP = 0, sumA = 0, sumL = 0;
  Object.values(clsAttObj).forEach(dayRec => {
    Object.values(dayRec || {}).forEach(r => {
      if (r.status === 'present') sumP++;
      else if (r.status === 'absent') sumA++;
      else if (r.status === 'late') sumL++;
    });
  });
  const totalAttMarks = sumP + sumA + sumL;
  const attRate = totalAttMarks > 0 ? Math.round(((sumP + sumL) / totalAttMarks) * 100) : null;

  container.innerHTML = `
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      <div class="saas-card p-4">
        <div class="text-xs font-bold text-calm-muted">${escapeHtml(t('کۆی قوتابییان'))}</div>
        <div class="text-2xl font-black text-calm-ink mt-1 tabular-nums">${totalStudents}</div>
      </div>
      <div class="saas-card p-4">
        <div class="text-xs font-bold text-calm-muted">${escapeHtml(t('ڕێژەی ئامادەبوون'))}</div>
        <div class="text-2xl font-black text-teal-600 mt-1 tabular-nums">${attRate !== null ? attRate + '%' : '—'}</div>
      </div>
      <div class="saas-card p-4">
        <div class="text-xs font-bold text-calm-muted">${escapeHtml(t('تێکڕای ئاستی تاقیکردنەوە'))}</div>
        <div class="text-2xl font-black text-saas-blue mt-1 tabular-nums">${avgPerf !== null ? avgPerf + '%' : '—'}</div>
      </div>
      <div class="saas-card p-4">
        <div class="text-xs font-bold text-calm-muted">${escapeHtml(t('کۆی خاڵەکانی هاندان'))}</div>
        <div class="text-2xl font-black text-amber-500 mt-1 tabular-nums">${totalPoints}</div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <!-- Class Comparison Chart -->
      <div class="lg:col-span-7 saas-card p-5 space-y-4">
        <div class="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <h3 class="text-base font-black text-calm-ink">${escapeHtml(t('بەراوردی پۆلەکان'))}</h3>
          <button type="button" onclick="openReportModal('all');" class="smart-btn px-3 py-1.5 rounded-xl bg-calm-tealSoft text-calm-tealDark font-black text-xs">${escapeHtml(t('چاپکردنی ڕاپۆرت'))}</button>
        </div>
        <div class="space-y-3">
          ${classStats.map(cs => {
            const w = Math.max(cs.pts > 0 ? 6 : 0, Math.round((cs.pts / maxPts) * 100));
            return `
              <div class="space-y-1.5">
                <div class="flex items-center justify-between text-xs font-extrabold">
                  <span class="text-calm-ink" data-no-i18n="1">${escapeHtml(cs.title)} (${cs.count})</span>
                  <span class="text-calm-muted tabular-nums">${cs.pts} ${escapeHtml(t('خاڵ'))} • ${cs.perfPct !== null ? cs.perfPct + '%' : '—'}</span>
                </div>
                <div class="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div class="h-full rounded-full bg-gradient-to-l from-saas-blue to-saas-teal" style="width:${w}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Attendance & Homework Breakdown -->
      <div class="lg:col-span-5 saas-card p-5 space-y-4">
        <h3 class="text-base font-black text-calm-ink pb-3 border-b border-slate-100">${escapeHtml(t('پوختەی ئامادەبوون و ئەرکەکان'))}</h3>
        <div class="space-y-3 text-xs font-bold">
          <div class="flex items-center justify-between p-3 rounded-xl bg-emerald-50">
            <span class="text-emerald-800">${escapeHtml(t('کۆی تۆماری ئامادەبوون'))}</span>
            <span class="font-black text-emerald-700 text-sm tabular-nums">${sumP}</span>
          </div>
          <div class="flex items-center justify-between p-3 rounded-xl bg-rose-50">
            <span class="text-rose-800">${escapeHtml(t('کۆی تۆماری نەهاتوو'))}</span>
            <span class="font-black text-rose-700 text-sm tabular-nums">${sumA}</span>
          </div>
          <div class="flex items-center justify-between p-3 rounded-xl bg-amber-50">
            <span class="text-amber-900">${escapeHtml(t('ئەرکە تەواونەکراوەکان'))}</span>
            <span class="font-black text-amber-700 text-sm tabular-nums">${getPendingHomeworkCount()}</span>
          </div>
          <div class="flex items-center justify-between p-3 rounded-xl bg-calm-tealSoft">
            <span class="text-calm-tealDark">${escapeHtml(t('ژمارەی تاقیکردنەوەکان'))}</span>
            <span class="font-black text-saas-blue text-sm tabular-nums">${s.exams.length}</span>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2 pt-2">
          <button type="button" onclick="exportClassReportCsv('all');" class="smart-btn py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs">⬇ Excel (${escapeHtml(t('پۆلەکان'))})</button>
          <button type="button" onclick="exportAttendanceCsv(true);" class="smart-btn py-2.5 rounded-xl bg-saas-blue hover:bg-saas-blueDark text-white font-black text-xs">⬇ Excel (${escapeHtml(t('ئامادەبوون'))})</button>
        </div>
      </div>
    </div>
  `;
  refreshLucideIcons();
}

/* ==================== 9. SETTINGS PAGE ==================== */
function renderSettingsPage() {
  const prof = appState.profile || {};
  const nm = document.getElementById('settings-prof-name');
  const sc = document.getElementById('settings-prof-school');
  if (nm) nm.textContent = prof.name || t('مامۆستا');
  if (sc) sc.textContent = [prof.school, prof.subject].filter(Boolean).join(' • ') || t('زانیارییەکانی مامۆستا');

  applyThemeMode(document.documentElement.classList.contains('dark') ? 'dark' : 'light', false);
  const postsLink = document.getElementById('settings-posts-card');
  if (postsLink) postsLink.classList.toggle('hidden', currentAppLang !== 'ckb');
  refreshLucideIcons();
}

function renderSaasAllViews() {
  renderNotificationsCenter();
  if (appState.activeTab === 'classes') renderClassesPage();
  else if (appState.activeTab === 'roster' && rosterViewMode === 'table') renderStudentsTable();
  else if (appState.activeTab === 'homework') renderHomeworkPage();
  else if (appState.activeTab === 'grades') renderGradesPage();
  else if (appState.activeTab === 'points') renderGamificationSubViews();
  else if (appState.activeTab === 'activities') renderActivitiesHub();
  else if (appState.activeTab === 'reports') renderReportsAnalyticsPage();
  else if (appState.activeTab === 'settings') renderSettingsPage();
}
