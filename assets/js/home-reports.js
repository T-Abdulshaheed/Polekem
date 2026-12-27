/* =========================================================================
   4B. HOME DASHBOARD, TEACHER PROFILE & CLASS REPORTS
========================================================================= */
const PROFILE_AVATARS = ['👨‍🏫', '👩‍🏫', '🎓', '📚', '✏️', '🌟', '🏛️'];
let selectedProfileAvatar = '👨‍🏫';
let currentReportScope = 'active';

function updateHomeNoiseBadge(isActive) {
  const badge = document.getElementById('home-card-noise-badge');
  if (!badge) return;
  if (isActive) {
    badge.textContent = 'چالاک';
    badge.className = 'px-2 py-0.5 rounded-lg bg-rose-100 text-rose-700 text-[11px] font-black shrink-0';
  } else {
    badge.textContent = 'ئامادە';
    badge.className = 'px-2 py-0.5 rounded-lg bg-slate-200 text-slate-700 text-[11px] font-black shrink-0';
  }
}

function updateHomeWheelCard() {
  const cls = getActiveClass();
  if (!cls) return;
  const total = cls.students.length;
  const avail = getAvailableWheelStudents(cls).length;
  const badge = document.getElementById('home-card-wheel-badge');
  if (badge) badge.textContent = `${avail} / ${total}`;
}


let currentHomeSectionFilter = 'inclass';

function setHomeSectionFilter(cat) {
  currentHomeSectionFilter = cat === 'toolkit' ? 'toolkit' : 'inclass';
  const btnIn = document.getElementById('home-cat-inclass');
  const btnTk = document.getElementById('home-cat-toolkit');
  if (btnIn && btnTk) {
    const isTk = currentHomeSectionFilter === 'toolkit';
    btnIn.className = !isTk
      ? 'smart-btn px-3.5 py-1.5 rounded-xl bg-white text-calm-tealDark shadow-xs font-black text-xs sm:text-sm'
      : 'smart-btn px-3.5 py-1.5 rounded-xl text-slate-600 hover:text-calm-ink font-extrabold text-xs sm:text-sm';
    btnTk.className = isTk
      ? 'smart-btn px-3.5 py-1.5 rounded-xl bg-white text-calm-tealDark shadow-xs font-black text-xs sm:text-sm'
      : 'smart-btn px-3.5 py-1.5 rounded-xl text-slate-600 hover:text-calm-ink font-extrabold text-xs sm:text-sm';
  }
  document.querySelectorAll('[data-home-cat]').forEach(card => {
    const matches = card.getAttribute('data-home-cat') === currentHomeSectionFilter;
    // Respect Kurdish-only visibility for posts card
    if (card.id === 'home-card-posts' && currentAppLang !== 'ckb') {
      card.classList.add('hidden');
      return;
    }
    card.classList.toggle('hidden', !matches);
  });
}

function renderHomeRecentTools() {
  const wrap = document.getElementById('home-recent-wrap');
  const list = document.getElementById('home-recent-list');
  if (!wrap || !list) return;
  const rec = Array.isArray(appState.recentTabs) ? appState.recentTabs.filter(t => TAB_TITLES[t]) : [];
  if (rec.length === 0) {
    wrap.classList.add('hidden');
    return;
  }
  wrap.classList.remove('hidden');
  list.innerHTML = rec.map(tabKey => `
    <button type="button" onclick="playUiClick('tab'); switchTab('${escapeHtml(tabKey)}');"
      class="smart-btn flex items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-calm-tealSoft/55 hover:bg-calm-tealSoft border border-calm-teal/20 text-calm-tealDark font-black text-xs sm:text-sm transition">
      <span class="truncate">${escapeHtml(TAB_TITLES[tabKey])}</span>
      <span class="shrink-0 opacity-70">←</span>
    </button>
  `).join('');
}


function toggleHomeMoreTools() {
  const row = document.getElementById('home-more-tools-row');
  const chev = document.getElementById('home-more-tools-chev');
  if (!row) return;
  const isHidden = row.classList.contains('hidden');
  row.classList.toggle('hidden', !isHidden);
  row.classList.toggle('grid', isHidden);
  if (chev) chev.classList.toggle('rotate-180', isHidden);
}

function renderHomeDashboard() {
  if (!appState || !Array.isArray(appState.classes) || appState.classes.length === 0) return;
  const cls = getActiveClass();
  const prof = appState.profile || {};
  const todayIso = typeof getTodayIsoDate === 'function' ? getTodayIsoDate() : new Date().toISOString().slice(0, 10);

  // 1. Welcome Section
  const avEl = document.getElementById('home-profile-avatar');
  const nameEl = document.getElementById('home-profile-name');
  const schoolEl = document.getElementById('home-profile-school');
  const subjectEl = document.getElementById('home-profile-subject');
  const noteEl = document.getElementById('home-profile-note');
  const dateEl = document.getElementById('home-today-date');
  const activeChip = document.getElementById('home-active-class-chip');

  if (avEl) avEl.textContent = prof.avatar || '👨‍🏫';
  if (nameEl) nameEl.textContent = (prof.name || '').trim() || t('مامۆستا');
  if (schoolEl) schoolEl.textContent = (prof.school || '').trim() || t('قوتابخانەکەت زیاد بکە');
  if (subjectEl) subjectEl.textContent = (prof.subject || '').trim() || t('وانە / پسپۆڕی');
  if (noteEl) {
    const noteTxt = (prof.note || '').trim();
    noteEl.textContent = noteTxt;
    noteEl.classList.toggle('hidden', !noteTxt);
  }
  if (dateEl) {
    const now = new Date();
    if (currentAppLang === 'ckb') {
      const kuDays = ['یەکشەممە', 'دووشەممە', 'سێشەممە', 'چوارشەممە', 'پێنجشەممە', 'هەینی', 'شەممە'];
      const kuMonths = ['کانوونی دووەم', 'شوبات', 'ئازار', 'نیسان', 'ئایار', 'حوزەیران', 'تەممووز', 'ئاب', 'ئەیلوول', 'تشرینی یەکەم', 'تشرینی دووەم', 'کانوونی یەکەم'];
      dateEl.dir = 'rtl';
      dateEl.textContent = `${kuDays[now.getDay()]}، ${now.getDate()}ی ${kuMonths[now.getMonth()]}ی ${now.getFullYear()}`;
    } else {
      const locale = currentAppLang === 'en' ? 'en-US' : 'ar-IQ';
      dateEl.dir = currentAppLang === 'en' ? 'ltr' : 'rtl';
      dateEl.textContent = now.toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }
  }
  if (activeChip) activeChip.textContent = cls.title;

  // 2. 6 Real-Data Statistics Cards
  let totalStudents = 0;
  let totalPoints = 0;
  let totalParts = 0;
  let totalEarnedBadges = 0;
  appState.classes.forEach(c => {
    (c.students || []).forEach(s => {
      totalStudents++;
      totalPoints += Number(s.points) || 0;
      totalParts += Number(s.participations) || 0;
      if (typeof getStudentBadges === 'function') totalEarnedBadges += getStudentBadges(s).length;
    });
  });

  const attSummary = typeof getGlobalAttendanceSummaryForDate === 'function'
    ? getGlobalAttendanceSummaryForDate(todayIso)
    : { present: 0, absent: 0, recorded: 0 };
  const pendingHw = typeof getPendingHomeworkCount === 'function' ? getPendingHomeworkCount() : 0;
  const avgPerf = typeof getGlobalAveragePerformancePct === 'function' ? getGlobalAveragePerformancePct() : null;

  const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
  setText('home-kpi-students', totalStudents);
  setText('home-kpi-present', attSummary.recorded > 0 ? attSummary.present : '—');
  setText('home-kpi-absent', attSummary.recorded > 0 ? attSummary.absent : '—');
  setText('home-kpi-classes', appState.classes.length);
  setText('home-kpi-pending-hw', pendingHw);
  setText('home-kpi-avg-perf', avgPerf !== null ? `${avgPerf}%` : '—');

  // Also update legacy IDs if present
  setText('home-kpi-points', totalPoints);
  setText('home-kpi-parts', totalParts);
  updateHomeWheelCard();

  // 3. My Classes Cards Grid (Real Data)
  const myClassesEl = document.getElementById('home-my-classes-grid');
  if (myClassesEl) {
    const subjFallback = (prof.subject || '').trim() || t('وانە / پسپۆڕی');
    const barColors = ['bg-saas-blue', 'bg-saas-teal', 'bg-amber-500', 'bg-indigo-500'];
    myClassesEl.innerHTML = appState.classes.map((c, idx) => {
      const isCurrent = c.id === cls.id;
      const hwPct = typeof getClassHomeworkCompletionPct === 'function' ? getClassHomeworkCompletionPct(c.id) : null;
      const perfPct = typeof getClassAveragePerformancePct === 'function' ? getClassAveragePerformancePct(c.id) : null;
      const cPts = (c.students || []).reduce((a, s) => a + (Number(s.points) || 0), 0);
      return `
        <div class="saas-card saas-card-hover p-4 flex flex-col justify-between gap-3 ${isCurrent ? 'border-saas-blue ring-1 ring-saas-blue/30' : ''}">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full ${barColors[idx % barColors.length]} shrink-0"></span>
                <h4 class="font-black text-sm sm:text-base text-calm-ink truncate" data-no-i18n="1">${escapeHtml(c.title)}</h4>
              </div>
              <div class="text-[11px] font-bold text-calm-muted mt-0.5 truncate" data-no-i18n="1">${escapeHtml(subjFallback)}</div>
            </div>
            <span class="px-2 py-0.5 rounded-lg bg-calm-tealSoft text-calm-tealDark font-black text-[11px] shrink-0">${c.students.length} ${escapeHtml(t('قوتابی'))}</span>
          </div>

          <div class="grid grid-cols-2 gap-2 text-[11px] font-bold">
            <div class="rounded-xl bg-slate-50 px-2.5 py-1.5 flex items-center justify-between">
              <span class="text-calm-muted">${escapeHtml(t('ئەرکەکان'))}</span>
              <span class="font-black text-teal-600 tabular-nums">${hwPct !== null ? hwPct + '%' : '—'}</span>
            </div>
            <div class="rounded-xl bg-slate-50 px-2.5 py-1.5 flex items-center justify-between">
              <span class="text-calm-muted">${escapeHtml(t('ئاست'))}</span>
              <span class="font-black text-saas-blue tabular-nums">${perfPct !== null ? perfPct + '%' : (cPts + ' ' + t('خاڵ'))}</span>
            </div>
          </div>

          <button type="button" onclick="switchClass('${escapeHtml(c.id)}'); switchTab('roster');"
            class="smart-btn w-full py-2 rounded-xl ${isCurrent ? 'bg-saas-blue text-white' : 'bg-calm-tealSoft hover:bg-saas-blue hover:text-white text-calm-tealDark'} font-black text-xs transition flex items-center justify-center gap-1.5">
            <span>${escapeHtml(t('کردنەوەی پۆل'))}</span>
            <i data-lucide="arrow-up-left" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      `;
    }).join('');
  }

  // 4. Today's Schedule Timeline (Real Timetable Data)
  const schedEl = document.getElementById('home-today-schedule');
  if (schedEl) {
    const tk = typeof ensureToolkitState === 'function' ? ensureToolkitState() : (appState.toolkit || {});
    const tt = tk.timetable || { daysCount: 5, periodsCount: 6, periodTimes: [], cells: {} };
    const jsDay = new Date().getDay(); // 0=Sun..6=Sat
    const dayOrder = tt.daysCount === 6 ? [6, 0, 1, 2, 3, 4] : [0, 1, 2, 3, 4];
    const rowIdx = dayOrder.indexOf(jsDay);
    const periods = [];
    if (rowIdx !== -1) {
      for (let pi = 0; pi < (tt.periodsCount || 6); pi++) {
        const cell = tt.cells && tt.cells[`${rowIdx}_${pi}`];
        if (cell && (cell.className || cell.subject)) {
          periods.push({
            num: pi + 1,
            time: (tt.periodTimes && tt.periodTimes[pi]) || `P${pi + 1}`,
            className: cell.className || '',
            subject: cell.subject || ''
          });
        }
      }
    }

    if (periods.length === 0) {
      schedEl.innerHTML = `
        <div class="py-8 text-center space-y-2.5">
          <div class="w-11 h-11 mx-auto rounded-2xl bg-slate-100 text-calm-muted flex items-center justify-center">
            <i data-lucide="calendar-clock" class="w-5 h-5"></i>
          </div>
          <div class="text-xs font-bold text-calm-muted">${escapeHtml(t('هیچ وانەیەک بۆ ئەمڕۆ لە خشتەکەتدا تۆمار نەکراوە'))}</div>
          <button type="button" onclick="playUiClick('tab'); switchTab('teacher-tools'); openToolkitView('timetable');"
            class="smart-btn px-3.5 py-1.5 rounded-xl bg-calm-tealSoft hover:bg-saas-blue hover:text-white text-calm-tealDark font-black text-xs transition">
            ${escapeHtml(t('ڕێکخستنی خشتەی هەفتانە'))}
          </button>
        </div>
      `;
    } else {
      schedEl.innerHTML = `<div class="space-y-2.5 relative">${periods.map(p => `
        <div class="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
          <span dir="ltr" class="px-2.5 py-1 rounded-lg bg-saas-blue text-white font-black text-[11px] tabular-nums shrink-0">${escapeHtml(p.time)}</span>
          <div class="min-w-0 flex-1">
            <div class="font-black text-xs sm:text-sm text-calm-ink truncate" data-no-i18n="1">${escapeHtml(p.className || p.subject)}</div>
            ${p.className && p.subject ? `<div class="text-[11px] font-bold text-calm-muted truncate" data-no-i18n="1">${escapeHtml(p.subject)}</div>` : ''}
          </div>
          <span class="text-[10px] font-black px-2 py-0.5 rounded-md bg-white border border-slate-200 text-calm-muted shrink-0">${escapeHtml(t('وانەی'))} ${p.num}</span>
        </div>
      `).join('')}</div>`;
    }
  }

  // 5. Recent Activities Feed (100% Real System Activity Log)
  const actEl = document.getElementById('home-recent-activities');
  if (actEl) {
    const logs = (appState.saas && Array.isArray(appState.saas.activityLog)) ? appState.saas.activityLog.slice(0, 6) : [];
    if (logs.length === 0) {
      actEl.innerHTML = `
        <div class="py-8 text-center space-y-2">
          <div class="w-11 h-11 mx-auto rounded-2xl bg-slate-100 text-calm-muted flex items-center justify-center">
            <i data-lucide="activity" class="w-5 h-5"></i>
          </div>
          <div class="text-xs font-bold text-calm-muted">${escapeHtml(t('هێشتا هیچ چالاکییەک تۆمار نەکراوە؛ چالاکییەکانی ئەمڕۆت لێرە دەردەکەون'))}</div>
        </div>
      `;
    } else {
      actEl.innerHTML = logs.map(item => `
        <div class="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/75">
          <span class="w-8 h-8 rounded-xl bg-calm-tealSoft text-saas-blue flex items-center justify-center shrink-0">
            <i data-lucide="${escapeHtml(item.icon || 'activity')}" class="w-4 h-4"></i>
          </span>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-black text-calm-ink truncate">${escapeHtml(t(item.title))}</div>
            <div class="text-[11px] font-semibold text-calm-muted truncate" data-no-i18n="1">${escapeHtml(item.detail || '')}</div>
          </div>
          <span class="text-[10px] font-bold text-calm-muted shrink-0">${escapeHtml(formatTimeAgo(item.timestamp))}</span>
        </div>
      `).join('');
    }
  }

  // 6. Gamification Overview (Top Students, Points, Badges, Latest Rewards)
  setText('home-gam-total-points', totalPoints);
  setText('home-gam-badges-count', totalEarnedBadges);

  const podiumClassEl = document.getElementById('home-podium-class-name');
  if (podiumClassEl) podiumClassEl.textContent = cls.title;

  const sortedActive = [...(cls.students || [])].sort((a, b) => (Number(b.points) || 0) - (Number(a.points) || 0));
  const top3El = document.getElementById('home-top3-list');
  if (top3El) {
    const top3 = sortedActive.slice(0, 3);
    if (top3.length === 0) {
      top3El.innerHTML = `<div class="py-6 text-center text-xs font-bold text-calm-muted">${escapeHtml(t('هیچ قوتابییەک لەم پۆلەدا تۆمار نەکراوە'))}</div>`;
    } else {
      const rankPill = [
        'bg-amber-400 text-slate-900',
        'bg-slate-400 text-white',
        'bg-orange-400 text-white'
      ];
      top3El.innerHTML = top3.map((stu, idx) => `
        <button type="button" onclick="openStudentProfileModal('${escapeHtml(stu.id)}');"
          class="smart-btn w-full text-start rounded-xl border border-slate-200/85 bg-slate-50/75 hover:bg-white hover:border-saas-blue/40 px-3 py-2.5 flex items-center justify-between gap-2 transition">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-7 h-7 rounded-lg ${rankPill[idx]} font-black text-xs flex items-center justify-center shrink-0">${idx + 1}</span>
            <div class="min-w-0">
              <div class="font-black text-xs sm:text-sm text-calm-ink truncate" data-no-i18n="1">${escapeHtml(stu.name)}</div>
              <div class="text-[10px] font-bold text-calm-muted">${Number(stu.participations) || 0} ${escapeHtml(t('بەشداری'))}</div>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-lg bg-calm-tealSoft text-calm-tealDark font-black text-xs shrink-0 tabular-nums">${Number(stu.points) || 0} ${escapeHtml(t('خاڵ'))}</span>
        </button>
      `).join('');
    }
  }

  const latestRwEl = document.getElementById('home-gam-latest-rewards');
  if (latestRwEl) {
    const rws = (appState.saas && Array.isArray(appState.saas.rewardsHistory)) ? appState.saas.rewardsHistory.slice(0, 3) : [];
    if (rws.length === 0) {
      latestRwEl.innerHTML = `<div class="text-[11px] font-semibold text-calm-muted">${escapeHtml(t('هێشتا هیچ پاداشتێک نەدراوە'))}</div>`;
    } else {
      latestRwEl.innerHTML = rws.map(r => `
        <div class="flex items-center justify-between text-xs py-1">
          <span class="font-bold text-calm-ink truncate" data-no-i18n="1">${escapeHtml(r.studentName)}</span>
          <span class="font-black ${r.delta > 0 ? 'text-emerald-600' : 'text-rose-600'} tabular-nums">${r.delta > 0 ? '+' : ''}${r.delta}</span>
        </div>
      `).join('');
    }
  }

  if (typeof renderNotificationsCenter === 'function') renderNotificationsCenter();
  refreshLucideIcons();
}

function renderProfileAvatarPicker() {
  const wrap = document.getElementById('profile-avatar-picker');
  if (!wrap) return;
  wrap.innerHTML = PROFILE_AVATARS.map(av => {
    const active = av === selectedProfileAvatar;
    return `
      <button type="button" onclick="selectProfileAvatar('${av}');"
        class="smart-btn w-11 h-11 rounded-2xl text-2xl flex items-center justify-center border-2 transition ${
          active
            ? 'border-calm-teal bg-calm-tealSoft scale-105 shadow-xs'
            : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
        }">${av}</button>
    `;
  }).join('');
}

function selectProfileAvatar(av) {
  playUiClick('action');
  selectedProfileAvatar = av;
  renderProfileAvatarPicker();
}

function openProfileModal() {
  const prof = appState.profile || {};
  selectedProfileAvatar = prof.avatar || '👨‍🏫';
  renderProfileAvatarPicker();
  document.getElementById('profile-name-input').value = prof.name || '';
  document.getElementById('profile-school-input').value = prof.school || '';
  document.getElementById('profile-subject-input').value = prof.subject || '';
  document.getElementById('profile-note-input').value = prof.note || '';
  document.getElementById('profile-sync-sig-checkbox').checked = prof.syncSignature !== false;
  document.getElementById('profile-modal').classList.remove('hidden');
  document.getElementById('profile-name-input').focus();
}

function closeProfileModal() {
  const modal = document.getElementById('profile-modal');
  if (modal) modal.classList.add('hidden');
}

function saveTeacherProfile(e) {
  if (e) e.preventDefault();
  const name = document.getElementById('profile-name-input').value.trim() || 'مامۆستا';
  const school = document.getElementById('profile-school-input').value.trim();
  const subject = document.getElementById('profile-subject-input').value.trim();
  const note = document.getElementById('profile-note-input').value.trim();
  const syncSignature = document.getElementById('profile-sync-sig-checkbox').checked;

  appState.profile = {
    name,
    school,
    subject,
    note,
    avatar: selectedProfileAvatar,
    syncSignature
  };

  if (syncSignature) {
    appState.cert.signature = name;
    const sigEl = document.getElementById('cert-sig-input');
    if (sigEl) sigEl.value = name;
  }

  saveState();
  closeProfileModal();
  renderHomeDashboard();
  renderStarCertificatePreview();
  playUiClick('success');
  showToast('زانیارییەکانی مامۆستا پاشەکەوت کران ✓');
}

function setReportScope(scope) {
  currentReportScope = scope === 'all' ? 'all' : 'active';
  const actBtn = document.getElementById('report-scope-active-btn');
  const allBtn = document.getElementById('report-scope-all-btn');
  if (actBtn && allBtn) {
    const isAll = currentReportScope === 'all';
    actBtn.className = !isAll
      ? 'px-3 py-1.5 rounded-lg text-xs font-black bg-white text-calm-tealDark shadow-xs transition'
      : 'px-3 py-1.5 rounded-lg text-xs font-extrabold text-slate-600 hover:text-calm-ink transition';
    allBtn.className = isAll
      ? 'px-3 py-1.5 rounded-lg text-xs font-black bg-white text-calm-tealDark shadow-xs transition'
      : 'px-3 py-1.5 rounded-lg text-xs font-extrabold text-slate-600 hover:text-calm-ink transition';
  }
  renderFullReportContent();
}

function openReportModal(scope = 'active') {
  document.getElementById('report-modal').classList.remove('hidden');
  setReportScope(scope);
}

function closeReportModal() {
  const modal = document.getElementById('report-modal');
  if (modal) modal.classList.add('hidden');
}

function getPerformanceLabel(points, maxPts) {
  const p = Number(points) || 0;
  if (p <= 0) return { label: 'پێویستی بە هاندانە', cls: 'bg-slate-100 text-slate-600' };
  const ratio = maxPts > 0 ? p / maxPts : 0;
  if (ratio >= 0.75) return { label: 'نایاب', cls: 'bg-emerald-100 text-emerald-800' };
  if (ratio >= 0.45) return { label: 'زۆر باش', cls: 'bg-calm-tealSoft text-calm-tealDark' };
  return { label: 'باش', cls: 'bg-amber-100 text-amber-900' };
}

function renderFullReportContent() {
  const container = document.getElementById('report-printable-content');
  if (!container) return;

  const prof = appState.profile || {};
  const activeCls = getActiveClass();
  const isAll = currentReportScope === 'all';
  const targetClasses = isAll ? appState.classes : [activeCls];

  const rows = [];
  targetClasses.forEach(c => {
    (c.students || []).forEach(s => {
      rows.push({
        classTitle: c.title,
        name: s.name,
        points: Number(s.points) || 0,
        participations: Number(s.participations) || 0
      });
    });
  });

  rows.sort((a, b) => b.points - a.points || b.participations - a.participations);
  const totalStus = rows.length;
  const totalPts = rows.reduce((acc, r) => acc + r.points, 0);
  const totalParts = rows.reduce((acc, r) => acc + r.participations, 0);
  const avgPts = totalStus > 0 ? (totalPts / totalStus).toFixed(1) : '0.0';
  const maxPts = rows.length > 0 ? Math.max(...rows.map(r => r.points)) : 0;

  const locale = currentAppLang === 'en' ? 'en-GB' : 'ar-IQ';
  const todayStr = new Date().toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' });

  container.innerHTML = `
    <div class="space-y-5">
      <!-- Official Report Header -->
      <div class="rounded-2xl border-2 border-calm-teal/25 bg-gradient-to-l from-calm-tealSoft/45 via-white to-calm-beige/40 p-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div class="text-xs font-black text-calm-teal mb-1">پۆلەکەم</div>
            <h2 class="text-xl sm:text-2xl font-black text-calm-ink">${isAll ? 'ڕاپۆرتی گشتیی هەموو پۆلەکان' : 'ڕاپۆرتی فەرمیی پۆل'}</h2>
            ${!isAll ? `<div class="text-sm sm:text-base font-black text-calm-sienna mt-0.5" data-no-i18n="1">${escapeHtml(activeCls.title)}</div>` : ''}
          </div>
          <div class="text-xs font-bold text-slate-600 space-y-1">
            <div><span>مامۆستا:</span> <strong class="text-calm-ink" data-no-i18n="1">${escapeHtml(prof.name || t('مامۆستا'))}</strong></div>
            ${prof.school ? `<div><span>قوتابخانە:</span> <strong class="text-calm-ink" data-no-i18n="1">${escapeHtml(prof.school)}</strong></div>` : ''}
            ${prof.subject ? `<div><span>وانە:</span> <strong class="text-calm-ink" data-no-i18n="1">${escapeHtml(prof.subject)}</strong></div>` : ''}
            <div><span>ڕێکەوت:</span> <strong class="text-calm-ink" dir="ltr" data-no-i18n="1">${escapeHtml(todayStr)}</strong></div>
          </div>
        </div>
      </div>

      <!-- Summary Metrics -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-center">
          <div class="text-[11px] font-bold text-calm-muted">کۆی قوتابییان</div>
          <div class="text-2xl font-black text-calm-ink mt-0.5">${totalStus}</div>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-center">
          <div class="text-[11px] font-bold text-calm-muted">کۆی خاڵەکان</div>
          <div class="text-2xl font-black text-calm-teal mt-0.5">${totalPts}</div>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-center">
          <div class="text-[11px] font-bold text-calm-muted">تێکڕای خاڵ</div>
          <div class="text-2xl font-black text-amber-600 mt-0.5">${avgPts}</div>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 text-center">
          <div class="text-[11px] font-bold text-calm-muted">کۆی بەشدارییەکان</div>
          <div class="text-2xl font-black text-emerald-600 mt-0.5">${totalParts}</div>
        </div>
      </div>

      <!-- Ranked Student Table -->
      <div class="rounded-2xl border border-slate-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm border-collapse">
            <thead>
              <tr class="bg-calm-teal text-white text-xs sm:text-sm font-black">
                <th class="py-3 px-3 text-center w-16">ڕیزبەندی</th>
                <th class="py-3 px-3 text-start">ناوی قوتابی</th>
                ${isAll ? '<th class="py-3 px-3 text-start">پۆل</th>' : ''}
                <th class="py-3 px-3 text-center">خاڵەکان</th>
                <th class="py-3 px-3 text-center">بەشداری</th>
                <th class="py-3 px-3 text-center">ئاست</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${rows.length === 0 ? `
                <tr>
                  <td colspan="${isAll ? 6 : 5}" class="py-8 text-center text-calm-muted font-bold">هیچ قوتابییەک لەم پۆلەدا تۆمار نەکراوە</td>
                </tr>
              ` : rows.map((r, idx) => {
                const perf = getPerformanceLabel(r.points, maxPts);
                return `
                  <tr class="${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}">
                    <td class="py-2.5 px-3 text-center font-black text-calm-muted tabular-nums">${idx + 1}</td>
                    <td class="py-2.5 px-3 font-extrabold text-calm-ink" data-no-i18n="1">${escapeHtml(r.name)}</td>
                    ${isAll ? `<td class="py-2.5 px-3 font-bold text-slate-600 text-xs" data-no-i18n="1">${escapeHtml(r.classTitle)}</td>` : ''}
                    <td class="py-2.5 px-3 text-center font-black text-calm-teal tabular-nums">${r.points}</td>
                    <td class="py-2.5 px-3 text-center font-bold text-slate-700 tabular-nums">${r.participations}</td>
                    <td class="py-2.5 px-3 text-center">
                      <span class="inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-black ${perf.cls}">${perf.label}</span>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function printClassReport() {
  document.body.classList.add('printing-report');
  const cleanup = () => document.body.classList.remove('printing-report');
  window.addEventListener('afterprint', cleanup, { once: true });
  requestAnimationFrame(() => {
    setTimeout(() => {
      window.print();
      setTimeout(cleanup, 1000);
    }, 120);
  });
}

function exportClassReportCsv(scope = 'active') {
  const isAll = scope === 'all';
  const activeCls = getActiveClass();
  const targetClasses = isAll ? appState.classes : [activeCls];

  const rows = [];
  targetClasses.forEach(c => {
    (c.students || []).forEach(s => {
      rows.push({
        classTitle: c.title,
        name: s.name,
        points: Number(s.points) || 0,
        participations: Number(s.participations) || 0
      });
    });
  });

  rows.sort((a, b) => b.points - a.points || b.participations - a.participations);
  const maxPts = rows.length > 0 ? Math.max(...rows.map(r => r.points)) : 0;

  const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const headers = isAll
    ? [t('ڕیزبەندی'), t('ناوی قوتابی'), t('پۆل'), t('خاڵەکان'), t('بەشداری'), t('ئاست')]
    : [t('ڕیزبەندی'), t('ناوی قوتابی'), t('خاڵەکان'), t('بەشداری'), t('ئاست')];

  const lines = [headers.map(csvEsc).join(',')];
  rows.forEach((r, idx) => {
    const perf = t(getPerformanceLabel(r.points, maxPts).label);
    const cols = isAll
      ? [idx + 1, r.name, r.classTitle, r.points, r.participations, perf]
      : [idx + 1, r.name, r.points, r.participations, perf];
    lines.push(cols.map(csvEsc).join(','));
  });

  // UTF-8 BOM ensures Excel opens Kurdish/Arabic text cleanly
  const bom = '\uFEFF';
  const blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateTag = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = isAll ? `polakam-all-classes-${dateTag}.csv` : `polakam-class-report-${dateTag}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('ڕاپۆرت بە فۆرماتی Excel (CSV) دابەزێنرا ✓');
}
