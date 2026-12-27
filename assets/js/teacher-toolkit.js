/* =========================================================================
   18. TEACHER'S TOOLKIT HUB (4 INTEGRATED TOOLS, ZERO CLUTTER)
       1. Lesson Plan Designer (Daily / Weekly / Annual + Bloom's Taxonomy + A4 Print)
       2. Worksheet Designer (MCQ / T-F / Fill-in / Open + Answer Key + A4 Print)
       3. Daily Attendance & Homework Log (Active Class Sync + Excel CSV + A4 Print)
       4. Weekly Timetable & Curriculum Progress Notes (Editable Grid + A4 Print)
========================================================================= */

let currentToolkitView = 'hub'; // 'hub' | 'plans' | 'worksheets' | 'attendance' | 'timetable'
let currentAttendanceDate = new Date().toISOString().slice(0, 10);
let currentTimetableEditKey = null;

function ensureToolkitState() {
  if (!appState.toolkit || typeof appState.toolkit !== 'object') {
    appState.toolkit = createDefaultToolkitState();
  }
  const tk = appState.toolkit;
  if (!Array.isArray(tk.plans)) tk.plans = [];
  if (!Array.isArray(tk.worksheets)) tk.worksheets = [];
  if (!tk.attendance || typeof tk.attendance !== 'object') tk.attendance = {};
  if (!tk.timetable || typeof tk.timetable !== 'object') {
    tk.timetable = createDefaultToolkitState().timetable;
  }
  if (!Array.isArray(tk.timetable.periodTimes) || tk.timetable.periodTimes.length < 7) {
    tk.timetable.periodTimes = ['08:00', '08:50', '09:40', '10:35', '11:25', '12:15', '13:05'];
  }
  if (!tk.timetable.cells || typeof tk.timetable.cells !== 'object') tk.timetable.cells = {};
  if (!tk.progress || typeof tk.progress !== 'object') tk.progress = {};
  return tk;
}

function getToolkitSchoolLogo() {
  return (appState.cert && appState.cert.schoolLogo) || '';
}

function getToolkitTeacherMeta() {
  const prof = appState.profile || {};
  const cls = getActiveClass();
  return {
    teacherName: (prof.name || '').trim() || t('مامۆستا'),
    schoolName: (prof.school || '').trim(),
    subjectName: (prof.subject || '').trim(),
    classTitle: cls ? cls.title : ''
  };
}

function openToolkitView(viewName) {
  const allowed = ['hub', 'plans', 'worksheets', 'attendance', 'timetable'];
  currentToolkitView = allowed.includes(viewName) ? viewName : 'hub';

  allowed.forEach(v => {
    const el = document.getElementById('tk-view-' + v);
    if (el) el.classList.toggle('hidden', v !== currentToolkitView);
  });

  renderTeacherToolkit();
}

function renderTeacherToolkit() {
  ensureToolkitState();
  renderToolkitHub();
  if (currentToolkitView === 'plans') renderPlansTool();
  else if (currentToolkitView === 'worksheets') renderWorksheetTool();
  else if (currentToolkitView === 'attendance') renderAttendanceTool();
  else if (currentToolkitView === 'timetable') renderTimetableTool();
}

function renderToolkitHub() {
  const tk = ensureToolkitState();
  const cls = getActiveClass();
  const clsAtt = (cls && tk.attendance[cls.id]) || {};
  const todayRec = clsAtt[currentAttendanceDate] || {};
  const recordedCount = Object.keys(todayRec).length;
  const presentCount = Object.values(todayRec).filter(r => r && r.status === 'present').length;

  const progressCount = Object.values(tk.progress || {}).filter(p => p && (p.unit || p.page || p.note)).length;
  const filledCells = Object.values((tk.timetable && tk.timetable.cells) || {}).filter(c => c && (c.className || c.subject)).length;

  const plansBadge = document.getElementById('tk-hub-plans-badge');
  const wsBadge = document.getElementById('tk-hub-ws-badge');
  const attBadge = document.getElementById('tk-hub-att-badge');
  const ttBadge = document.getElementById('tk-hub-tt-badge');

  if (plansBadge) plansBadge.textContent = tk.plans.length > 0 ? `${tk.plans.length} پلان` : 'ئامادە';
  if (wsBadge) wsBadge.textContent = tk.worksheets.length > 0 ? `${tk.worksheets.length} لاپەڕە` : 'ئامادە';
  if (attBadge) {
    attBadge.textContent = recordedCount > 0 ? `${presentCount} / ${cls ? cls.students.length : recordedCount}` : 'ئامادە';
  }
  if (ttBadge) {
    ttBadge.textContent = (filledCells > 0 || progressCount > 0) ? `${filledCells} وانە` : 'ئامادە';
  }
}

/* Shared A4 Print Helper (Supports Portrait & Landscape dynamically) */
function printToolkitDoc(htmlContent, orientation = 'portrait') {
  const area = document.getElementById('toolkit-print-area');
  if (!area) return;

  let styleEl = document.getElementById('toolkit-print-page-style');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'toolkit-print-page-style';
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = `@media print { @page { size: A4 ${orientation === 'landscape' ? 'landscape' : 'portrait'}; margin: 10mm; } }`;

  area.innerHTML = htmlContent;
  area.classList.remove('hidden');
  document.body.classList.add('printing-toolkit-doc');

  const cleanup = () => {
    document.body.classList.remove('printing-toolkit-doc');
    area.classList.add('hidden');
    area.innerHTML = '';
    if (styleEl) styleEl.textContent = '';
  };
  window.addEventListener('afterprint', cleanup, { once: true });

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.print();
        setTimeout(cleanup, 1200);
      }, 160);
    });
  });
}

/* =========================================================================
   TOOL 1: LESSON PLAN DESIGNER (DAILY / WEEKLY / ANNUAL + BLOOM'S TAXONOMY)
========================================================================= */
const BLOOM_VERBS = {
  ckb: [
    { level: 'بیرکەوتنەوە', text: 'قوتابی بتوانێت پێناسەی بابەتەکە بکات و خاڵە سەرەکییەکان بژمێرێت.' },
    { level: 'تێگەیشتن', text: 'قوتابی بتوانێت بە وشەی خۆی بیرۆکە سەرەکییەکان ڕوون بکاتەوە.' },
    { level: 'جێبەجێکردن', text: 'قوتابی بتوانێت یاساکان لەسەر نموونە و ڕاهێنانی نوێ جێبەجێ بکات.' },
    { level: 'شیکردنەوە', text: 'قوتابی بتوانێت بەراورد لە نێوان چەمکەکاندا بکات و جیاوازییەکان دەستنیشان بکات.' },
    { level: 'هەڵسەنگاندن', text: 'قوتابی بتوانێت بڕیار بدات و ڕای خۆی بە بەڵگەوە بسەلمێنێت.' },
    { level: 'داهێنان', text: 'قوتابی بتوانێت نموونە یان پڕۆژەیەکی بچووکی نوێ دیزاین بکات.' }
  ],
  ar: [
    { level: 'التذكر', text: 'أن يعرّف الطالب المفاهيم الأساسية ويعدد عناصر الدرس.' },
    { level: 'الفهم', text: 'أن يشرح الطالب الأفكار الرئيسة بأسلوبه الخاص.' },
    { level: 'التطبيق', text: 'أن يطبّق الطالب القواعد على أمثلة وتدريبات جديدة.' },
    { level: 'التحليل', text: 'أن يقارن الطالب بين المفاهيم ويميّز أوجه الشبه والاختلاف.' },
    { level: 'التقويم', text: 'أن يناقش الطالب الحلول ويبرر اختياره بالدليل.' },
    { level: 'الابتكار', text: 'أن يصمّم الطالب نموذجًا أو نشاطًا إبداعيًا مرتبطًا بالدرس.' }
  ],
  en: [
    { level: 'Remember', text: 'Students will define key concepts and list main elements of the lesson.' },
    { level: 'Understand', text: 'Students will explain core ideas in their own words.' },
    { level: 'Apply', text: 'Students will apply rules to solve new examples and exercises.' },
    { level: 'Analyze', text: 'Students will compare concepts and identify key differences.' },
    { level: 'Evaluate', text: 'Students will justify solutions with clear reasoning.' },
    { level: 'Create', text: 'Students will design a short original example or mini-project.' }
  ]
};

const WEEK_DAYS_LABELS = {
  ckb: ['یەکشەممە', 'دووشەممە', 'سێشەممە', 'چوارشەممە', 'پێنجشەممە', 'شەممە'],
  ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'السبت'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday']
};

function createNewPlanObject(type = 'daily') {
  const meta = getToolkitTeacherMeta();
  const today = new Date().toISOString().slice(0, 10);
  const id = 'pln_' + Math.random().toString(36).slice(2, 9);
  return {
    id,
    type, // 'daily' | 'weekly' | 'annual'
    title: '',
    subject: meta.subjectName || '',
    className: meta.classTitle || '',
    date: today,
    duration: '45',
    // Daily fields
    objectives: '',
    materials: '',
    warmup: '',
    presentation: '',
    activity: '',
    assessment: '',
    homework: '',
    // Weekly rows (Sun-Thu)
    weekRange: '',
    weeklyRows: [0, 1, 2, 3, 4].map(dayIdx => ({ dayIdx, topic: '', activity: '', homework: '' })),
    // Annual rows
    academicYear: '2026 - 2027',
    annualRows: [
      { period: 'تشرینی یەکەم / أكتوبر', unit: '', objectives: '', notes: '' },
      { period: 'تشرینی دووەم / نوفمبر', unit: '', objectives: '', notes: '' },
      { period: 'کانوونی یەکەم / ديسمبر', unit: '', objectives: '', notes: '' }
    ],
    updatedAt: Date.now()
  };
}

function getActivePlan() {
  const tk = ensureToolkitState();
  if (tk.plans.length === 0) {
    const first = createNewPlanObject('daily');
    tk.plans.push(first);
    tk.activePlanId = first.id;
    saveState();
  }
  let p = tk.plans.find(x => x.id === tk.activePlanId);
  if (!p) {
    p = tk.plans[0];
    tk.activePlanId = p.id;
  }
  return p;
}

function createAndSelectNewPlan(type = null) {
  const tk = ensureToolkitState();
  const current = getActivePlan();
  const nextType = type || (current ? current.type : 'daily');
  const p = createNewPlanObject(nextType);
  tk.plans.unshift(p);
  tk.activePlanId = p.id;
  saveState();
  renderPlansTool();
  renderToolkitHub();
  showToast('پلانی نوێ دروست کرا ✓');
}

function selectSavedPlan(planId) {
  const tk = ensureToolkitState();
  if (tk.plans.some(x => x.id === planId)) {
    tk.activePlanId = planId;
    saveState();
    renderPlansTool();
  }
}

function duplicateActivePlan() {
  const tk = ensureToolkitState();
  const cur = getActivePlan();
  const copy = JSON.parse(JSON.stringify(cur));
  copy.id = 'pln_' + Math.random().toString(36).slice(2, 9);
  copy.title = (copy.title || t('پلانی بێ ناونیشان')) + ' (2)';
  copy.updatedAt = Date.now();
  tk.plans.unshift(copy);
  tk.activePlanId = copy.id;
  saveState();
  renderPlansTool();
  renderToolkitHub();
  showToast('کۆپیی پلانەکە دروست کرا ✓');
}

function deleteActivePlan() {
  const tk = ensureToolkitState();
  if (tk.plans.length <= 1) {
    const fresh = createNewPlanObject(getActivePlan().type);
    tk.plans = [fresh];
    tk.activePlanId = fresh.id;
    saveState();
    renderPlansTool();
    showToast('پلانەکە پاک کرایەوە');
    return;
  }
  const cur = getActivePlan();
  openConfirmModal('سڕینەوەی پلان', 'دڵنیایت لە سڕینەوەی ئەم پلانە؟', () => {
    tk.plans = tk.plans.filter(x => x.id !== cur.id);
    tk.activePlanId = tk.plans[0].id;
    saveState();
    renderPlansTool();
    renderToolkitHub();
    showToast('پلانەکە سڕایەوە');
  });
}

function setActivePlanType(type) {
  const p = getActivePlan();
  p.type = type;
  p.updatedAt = Date.now();
  saveState();
  renderPlansTool();
}

function updateActivePlanField(field, val) {
  const p = getActivePlan();
  p[field] = val;
  p.updatedAt = Date.now();
  saveState();
  renderPlanSavedSelect();
  renderPlanLivePreview();
}

function appendBloomObjective(idx) {
  const list = BLOOM_VERBS[currentAppLang] || BLOOM_VERBS.ckb;
  const item = list[idx];
  if (!item) return;
  const p = getActivePlan();
  const prev = (p.objectives || '').trim();
  p.objectives = prev ? `${prev}\n• ${item.text}` : `• ${item.text}`;
  p.updatedAt = Date.now();
  saveState();
  const ta = document.getElementById('tk-plan-objectives');
  if (ta) ta.value = p.objectives;
  renderPlanLivePreview();
}

function updateWeeklyPlanRow(rowIdx, field, val) {
  const p = getActivePlan();
  if (!Array.isArray(p.weeklyRows)) p.weeklyRows = [0,1,2,3,4].map(d => ({ dayIdx: d, topic: '', activity: '', homework: '' }));
  if (!p.weeklyRows[rowIdx]) return;
  p.weeklyRows[rowIdx][field] = val;
  p.updatedAt = Date.now();
  saveState();
  renderPlanLivePreview();
}

function addAnnualPlanRow() {
  const p = getActivePlan();
  if (!Array.isArray(p.annualRows)) p.annualRows = [];
  p.annualRows.push({ period: '', unit: '', objectives: '', notes: '' });
  p.updatedAt = Date.now();
  saveState();
  renderPlansTool();
}

function removeAnnualPlanRow(idx) {
  const p = getActivePlan();
  if (!Array.isArray(p.annualRows) || p.annualRows.length <= 1) return;
  p.annualRows.splice(idx, 1);
  p.updatedAt = Date.now();
  saveState();
  renderPlansTool();
}

function updateAnnualPlanRow(idx, field, val) {
  const p = getActivePlan();
  if (!p.annualRows || !p.annualRows[idx]) return;
  p.annualRows[idx][field] = val;
  p.updatedAt = Date.now();
  saveState();
  renderPlanLivePreview();
}

function renderPlanSavedSelect() {
  const tk = ensureToolkitState();
  const sel = document.getElementById('tk-plan-select');
  if (!sel) return;
  const typeTags = { daily: t('ڕۆژانە'), weekly: t('هەفتانە'), annual: t('ساڵانە') };
  sel.innerHTML = tk.plans.map(p => {
    const label = `${(p.title || t('پلانی بێ ناونیشان'))} (${typeTags[p.type] || p.type})`;
    return `<option value="${escapeHtml(p.id)}" ${p.id === tk.activePlanId ? 'selected' : ''}>${escapeHtml(label)}</option>`;
  }).join('');
}

function renderPlansTool() {
  const p = getActivePlan();
  renderPlanSavedSelect();

  // Type tabs highlight
  ['daily', 'weekly', 'annual'].forEach(tp => {
    const b = document.getElementById('tk-plan-type-' + tp);
    if (!b) return;
    const act = p.type === tp;
    b.className = act
      ? 'smart-btn px-3.5 py-1.5 rounded-xl bg-calm-teal text-white font-black text-xs sm:text-sm shadow-xs'
      : 'smart-btn px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm';
  });

  // Populate common inputs
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
  setVal('tk-plan-title', p.title);
  setVal('tk-plan-subject', p.subject);
  setVal('tk-plan-class', p.className);
  setVal('tk-plan-date', p.date);
  setVal('tk-plan-duration', p.duration);

  // Toggle type-specific forms
  document.getElementById('tk-plan-form-daily')?.classList.toggle('hidden', p.type !== 'daily');
  document.getElementById('tk-plan-form-weekly')?.classList.toggle('hidden', p.type !== 'weekly');
  document.getElementById('tk-plan-form-annual')?.classList.toggle('hidden', p.type !== 'annual');

  if (p.type === 'daily') {
    setVal('tk-plan-objectives', p.objectives);
    setVal('tk-plan-materials', p.materials);
    setVal('tk-plan-warmup', p.warmup);
    setVal('tk-plan-presentation', p.presentation);
    setVal('tk-plan-activity', p.activity);
    setVal('tk-plan-assessment', p.assessment);
    setVal('tk-plan-homework', p.homework);

    const bloomWrap = document.getElementById('tk-bloom-pills');
    if (bloomWrap) {
      const list = BLOOM_VERBS[currentAppLang] || BLOOM_VERBS.ckb;
      bloomWrap.innerHTML = list.map((b, i) => `
        <button type="button" onclick="playUiClick('action'); appendBloomObjective(${i});"
          class="smart-btn px-2.5 py-1 rounded-lg bg-calm-tealSoft hover:bg-calm-teal hover:text-white text-calm-tealDark text-[11px] font-black transition" data-no-i18n="1">+ ${escapeHtml(b.level)}</button>
      `).join('');
    }
  } else if (p.type === 'weekly') {
    setVal('tk-plan-week-range', p.weekRange);
    const days = WEEK_DAYS_LABELS[currentAppLang] || WEEK_DAYS_LABELS.ckb;
    const rowsWrap = document.getElementById('tk-weekly-rows-editor');
    if (rowsWrap) {
      if (!Array.isArray(p.weeklyRows) || p.weeklyRows.length === 0) {
        p.weeklyRows = [0,1,2,3,4].map(d => ({ dayIdx: d, topic: '', activity: '', homework: '' }));
      }
      rowsWrap.innerHTML = p.weeklyRows.map((row, idx) => `
        <div class="rounded-2xl border border-slate-200 bg-slate-50/75 p-3 space-y-2">
          <div class="text-xs font-black text-calm-teal" data-no-i18n="1">${escapeHtml(days[row.dayIdx ?? idx] || '')}</div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input type="text" value="${escapeHtml(row.topic || '')}" oninput="updateWeeklyPlanRow(${idx}, 'topic', this.value);" placeholder="${escapeHtml(t('بابەتی وانە'))}"
              class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold outline-none focus:border-calm-teal" />
            <input type="text" value="${escapeHtml(row.activity || '')}" oninput="updateWeeklyPlanRow(${idx}, 'activity', this.value);" placeholder="${escapeHtml(t('ئامانج و چالاکی'))}"
              class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold outline-none focus:border-calm-teal" />
            <input type="text" value="${escapeHtml(row.homework || '')}" oninput="updateWeeklyPlanRow(${idx}, 'homework', this.value);" placeholder="${escapeHtml(t('ئەرکی ماڵەوە'))}"
              class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold outline-none focus:border-calm-teal" />
          </div>
        </div>
      `).join('');
    }
  } else if (p.type === 'annual') {
    setVal('tk-plan-academic-year', p.academicYear);
    const rowsWrap = document.getElementById('tk-annual-rows-editor');
    if (rowsWrap) {
      if (!Array.isArray(p.annualRows) || p.annualRows.length === 0) {
        p.annualRows = [{ period: '', unit: '', objectives: '', notes: '' }];
      }
      rowsWrap.innerHTML = p.annualRows.map((row, idx) => `
        <div class="rounded-2xl border border-slate-200 bg-slate-50/75 p-3 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-black text-calm-teal">#${idx + 1}</span>
            ${p.annualRows.length > 1 ? `<button type="button" onclick="playUiClick('warn'); removeAnnualPlanRow(${idx});" class="text-rose-600 text-xs font-black hover:underline">✕</button>` : ''}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input type="text" value="${escapeHtml(row.period || '')}" oninput="updateAnnualPlanRow(${idx}, 'period', this.value);" placeholder="${escapeHtml(t('مانگ یان وەرز'))}"
              class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold outline-none focus:border-calm-teal" />
            <input type="text" value="${escapeHtml(row.unit || '')}" oninput="updateAnnualPlanRow(${idx}, 'unit', this.value);" placeholder="${escapeHtml(t('یەکە / بەشەکان'))}"
              class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold outline-none focus:border-calm-teal" />
            <input type="text" value="${escapeHtml(row.objectives || '')}" oninput="updateAnnualPlanRow(${idx}, 'objectives', this.value);" placeholder="${escapeHtml(t('ئامانجە سەرەکییەکان'))}"
              class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold outline-none focus:border-calm-teal" />
            <input type="text" value="${escapeHtml(row.notes || '')}" oninput="updateAnnualPlanRow(${idx}, 'notes', this.value);" placeholder="${escapeHtml(t('تێبینی'))}"
              class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold outline-none focus:border-calm-teal" />
          </div>
        </div>
      `).join('');
    }
  }

  renderPlanLivePreview();
}

function buildPlanPrintableHtml(p) {
  const meta = getToolkitTeacherMeta();
  const logo = getToolkitSchoolLogo();
  const days = WEEK_DAYS_LABELS[currentAppLang] || WEEK_DAYS_LABELS.ckb;
  const planHeading = p.type === 'daily'
    ? t('پلانی وانەی ڕۆژانە')
    : p.type === 'weekly'
      ? t('پلانی وانەی هەفتانە')
      : t('پلانی خوێندنی ساڵانە');

  const headerHtml = `
    <div class="flex items-center justify-between gap-4 pb-4 mb-4 border-b-2 border-calm-teal">
      <div class="flex items-center gap-3">
        ${logo ? `<img src="${logo}" alt="Logo" class="w-14 h-14 object-contain rounded-xl border border-slate-200 p-1 bg-white shrink-0" />` : ''}
        <div>
          ${meta.schoolName ? `<div class="text-xs font-extrabold text-calm-muted" data-no-i18n="1">${escapeHtml(meta.schoolName)}</div>` : ''}
          <h2 class="text-xl sm:text-2xl font-black text-calm-tealDark">${escapeHtml(planHeading)}</h2>
          ${p.title ? `<div class="text-sm font-black text-calm-ink mt-0.5" data-no-i18n="1">${escapeHtml(p.title)}</div>` : ''}
        </div>
      </div>
      <div class="text-xs font-bold text-slate-600 space-y-1 text-end">
        <div><span>${escapeHtml(t('مامۆستا:'))}</span> <strong class="text-calm-ink" data-no-i18n="1">${escapeHtml(meta.teacherName)}</strong></div>
        ${p.subject ? `<div><span>${escapeHtml(t('وانە:'))}</span> <strong class="text-calm-ink" data-no-i18n="1">${escapeHtml(p.subject)}</strong></div>` : ''}
        ${p.className ? `<div><span>${escapeHtml(t('پۆل'))}:</span> <strong class="text-calm-ink" data-no-i18n="1">${escapeHtml(p.className)}</strong></div>` : ''}
        <div><span>${escapeHtml(t('ڕێکەوت'))}:</span> <strong class="text-calm-ink" dir="ltr" data-no-i18n="1">${escapeHtml(p.type === 'annual' ? (p.academicYear || p.date) : (p.type === 'weekly' && p.weekRange ? p.weekRange : p.date))}</strong></div>
      </div>
    </div>
  `;

  let bodyHtml = '';
  if (p.type === 'daily') {
    const box = (label, content, accent = 'border-slate-200 bg-slate-50/70') => `
      <div class="rounded-2xl border ${accent} p-3.5">
        <div class="text-xs font-black text-calm-tealDark mb-1.5">${escapeHtml(label)}</div>
        <div class="text-xs sm:text-sm font-semibold text-calm-ink whitespace-pre-line leading-relaxed min-h-[24px]" data-no-i18n="1">${escapeHtml(content || '—')}</div>
      </div>
    `;
    bodyHtml = `
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3 text-xs font-bold">
        <div class="rounded-xl bg-calm-tealSoft/60 px-3 py-2 text-calm-tealDark"><strong>${escapeHtml(t('ماوەی وانە'))}:</strong> <span data-no-i18n="1">${escapeHtml(p.duration || '45')} ${escapeHtml(t('خولەک'))}</span></div>
        <div class="sm:col-span-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-slate-700"><strong>${escapeHtml(t('ئامرازە فێرکارییەکان'))}:</strong> <span data-no-i18n="1">${escapeHtml(p.materials || '—')}</span></div>
      </div>
      <div class="space-y-3">
        ${box(t('ئامانجە فێرکارییەکان'), p.objectives, 'border-calm-teal/30 bg-calm-tealSoft/25')}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${box(t('دەستپێک و ئامادەسازی'), p.warmup)}
          ${box(t('پێشکەشکردن و ڕوونکردنەوە'), p.presentation)}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${box(t('چالاکیی قوتابییان / گرووپ'), p.activity)}
          ${box(t('هەڵسەنگاندن و کۆتایی'), p.assessment)}
        </div>
        ${box(t('ئەرکی ماڵەوە'), p.homework, 'border-amber-200 bg-amber-50/50')}
      </div>
    `;
  } else if (p.type === 'weekly') {
    const rows = Array.isArray(p.weeklyRows) ? p.weeklyRows : [];
    bodyHtml = `
      <div class="rounded-2xl border border-slate-200 overflow-hidden">
        <table class="w-full text-xs sm:text-sm border-collapse">
          <thead>
            <tr class="bg-calm-teal text-white font-black">
              <th class="py-2.5 px-3 text-start w-28">${escapeHtml(t('ڕۆژ'))}</th>
              <th class="py-2.5 px-3 text-start">${escapeHtml(t('بابەتی وانە'))}</th>
              <th class="py-2.5 px-3 text-start">${escapeHtml(t('ئامانج و چالاکی'))}</th>
              <th class="py-2.5 px-3 text-start">${escapeHtml(t('ئەرکی ماڵەوە'))}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            ${rows.map((r, i) => `
              <tr class="${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}">
                <td class="py-2.5 px-3 font-black text-calm-tealDark" data-no-i18n="1">${escapeHtml(days[r.dayIdx ?? i] || '')}</td>
                <td class="py-2.5 px-3 font-bold text-calm-ink" data-no-i18n="1">${escapeHtml(r.topic || '—')}</td>
                <td class="py-2.5 px-3 font-semibold text-slate-700" data-no-i18n="1">${escapeHtml(r.activity || '—')}</td>
                <td class="py-2.5 px-3 font-semibold text-slate-700" data-no-i18n="1">${escapeHtml(r.homework || '—')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } else {
    const rows = Array.isArray(p.annualRows) ? p.annualRows : [];
    bodyHtml = `
      <div class="rounded-2xl border border-slate-200 overflow-hidden">
        <table class="w-full text-xs sm:text-sm border-collapse">
          <thead>
            <tr class="bg-calm-teal text-white font-black">
              <th class="py-2.5 px-3 text-start w-36">${escapeHtml(t('مانگ یان وەرز'))}</th>
              <th class="py-2.5 px-3 text-start">${escapeHtml(t('یەکە / بەشەکان'))}</th>
              <th class="py-2.5 px-3 text-start">${escapeHtml(t('ئامانجە سەرەکییەکان'))}</th>
              <th class="py-2.5 px-3 text-start">${escapeHtml(t('تێبینی'))}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            ${rows.map((r, i) => `
              <tr class="${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}">
                <td class="py-2.5 px-3 font-black text-calm-tealDark" data-no-i18n="1">${escapeHtml(r.period || '—')}</td>
                <td class="py-2.5 px-3 font-bold text-calm-ink" data-no-i18n="1">${escapeHtml(r.unit || '—')}</td>
                <td class="py-2.5 px-3 font-semibold text-slate-700" data-no-i18n="1">${escapeHtml(r.objectives || '—')}</td>
                <td class="py-2.5 px-3 font-semibold text-slate-700" data-no-i18n="1">${escapeHtml(r.notes || '—')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  return `
    <div class="tk-a4-sheet p-5 sm:p-7">
      ${headerHtml}
      ${bodyHtml}
      <div class="mt-6 pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-bold text-calm-muted">
        <span>${escapeHtml(t('واژۆی مامۆستا'))}: <strong class="text-calm-ink" data-no-i18n="1">${escapeHtml(meta.teacherName)}</strong></span>
        <span>${escapeHtml(t('واژۆی بەڕێوەبەر'))}: ____________________</span>
      </div>
    </div>
  `;
}

function renderPlanLivePreview() {
  const wrap = document.getElementById('tk-plan-preview');
  if (!wrap) return;
  wrap.innerHTML = buildPlanPrintableHtml(getActivePlan());
}

function printActivePlan() {
  const p = getActivePlan();
  const orient = p.type === 'daily' ? 'portrait' : 'landscape';
  printToolkitDoc(buildPlanPrintableHtml(p), orient);
}

/* =========================================================================
   TOOL 2: WORKSHEET DESIGNER (MCQ / T-F / FILL / OPEN + ANSWER KEY + A4)
========================================================================= */
function createNewWorksheetObject() {
  const meta = getToolkitTeacherMeta();
  return {
    id: 'ws_' + Math.random().toString(36).slice(2, 9),
    title: '',
    subject: meta.subjectName || '',
    className: meta.classTitle || '',
    date: new Date().toISOString().slice(0, 10),
    difficulty: 'medium', // 'easy' | 'medium' | 'hard'
    instructions: '',
    showStudentBox: true,
    showAnswerKey: false,
    questions: [
      { id: 'q_' + Math.random().toString(36).slice(2, 7), type: 'mcq', prompt: '', options: ['', '', '', ''], answer: '', points: 2, lines: 2 }
    ],
    updatedAt: Date.now()
  };
}

function getActiveWorksheet() {
  const tk = ensureToolkitState();
  if (tk.worksheets.length === 0) {
    const first = createNewWorksheetObject();
    tk.worksheets.push(first);
    tk.activeWorksheetId = first.id;
    saveState();
  }
  let ws = tk.worksheets.find(x => x.id === tk.activeWorksheetId);
  if (!ws) {
    ws = tk.worksheets[0];
    tk.activeWorksheetId = ws.id;
  }
  return ws;
}

function createAndSelectNewWorksheet() {
  const tk = ensureToolkitState();
  const ws = createNewWorksheetObject();
  tk.worksheets.unshift(ws);
  tk.activeWorksheetId = ws.id;
  saveState();
  renderWorksheetTool();
  renderToolkitHub();
  showToast('لاپەڕەی کاری نوێ دروست کرا ✓');
}

function selectSavedWorksheet(wsId) {
  const tk = ensureToolkitState();
  if (tk.worksheets.some(x => x.id === wsId)) {
    tk.activeWorksheetId = wsId;
    saveState();
    renderWorksheetTool();
  }
}

function deleteActiveWorksheet() {
  const tk = ensureToolkitState();
  if (tk.worksheets.length <= 1) {
    const fresh = createNewWorksheetObject();
    tk.worksheets = [fresh];
    tk.activeWorksheetId = fresh.id;
    saveState();
    renderWorksheetTool();
    showToast('لاپەڕەکە پاک کرایەوە');
    return;
  }
  const cur = getActiveWorksheet();
  openConfirmModal('سڕینەوەی لاپەڕەی کار', 'دڵنیایت لە سڕینەوەی ئەم لاپەڕەی کارە؟', () => {
    tk.worksheets = tk.worksheets.filter(x => x.id !== cur.id);
    tk.activeWorksheetId = tk.worksheets[0].id;
    saveState();
    renderWorksheetTool();
    renderToolkitHub();
    showToast('لاپەڕەی کار سڕایەوە');
  });
}

function updateWorksheetField(field, val) {
  const ws = getActiveWorksheet();
  ws[field] = val;
  ws.updatedAt = Date.now();
  saveState();
  renderWorksheetSavedSelect();
  renderWorksheetLivePreview();
}

function addWorksheetQuestion(type) {
  const ws = getActiveWorksheet();
  if (!Array.isArray(ws.questions)) ws.questions = [];
  ws.questions.push({
    id: 'q_' + Math.random().toString(36).slice(2, 7),
    type,
    prompt: type === 'fill' ? '____________________' : '',
    options: type === 'mcq' ? ['', '', '', ''] : [],
    answer: '',
    points: 2,
    lines: 3
  });
  ws.updatedAt = Date.now();
  saveState();
  renderWorksheetQuestionsEditor();
  renderWorksheetLivePreview();
}

function updateWorksheetQuestion(idx, field, val) {
  const ws = getActiveWorksheet();
  if (!ws.questions || !ws.questions[idx]) return;
  ws.questions[idx][field] = val;
  ws.updatedAt = Date.now();
  saveState();
  renderWorksheetLivePreview();
}

function updateWorksheetQuestionOption(idx, optIdx, val) {
  const ws = getActiveWorksheet();
  if (!ws.questions || !ws.questions[idx]) return;
  if (!Array.isArray(ws.questions[idx].options)) ws.questions[idx].options = ['', '', '', ''];
  ws.questions[idx].options[optIdx] = val;
  ws.updatedAt = Date.now();
  saveState();
  renderWorksheetLivePreview();
}

function moveWorksheetQuestion(idx, dir) {
  const ws = getActiveWorksheet();
  const target = idx + dir;
  if (!ws.questions || target < 0 || target >= ws.questions.length) return;
  const tmpQ = ws.questions[idx];
  ws.questions[idx] = ws.questions[target];
  ws.questions[target] = tmpQ;
  ws.updatedAt = Date.now();
  saveState();
  renderWorksheetQuestionsEditor();
  renderWorksheetLivePreview();
}

function removeWorksheetQuestion(idx) {
  const ws = getActiveWorksheet();
  if (!ws.questions) return;
  ws.questions.splice(idx, 1);
  ws.updatedAt = Date.now();
  saveState();
  renderWorksheetQuestionsEditor();
  renderWorksheetLivePreview();
}

function renderWorksheetSavedSelect() {
  const tk = ensureToolkitState();
  const sel = document.getElementById('tk-ws-select');
  if (!sel) return;
  sel.innerHTML = tk.worksheets.map(w => `
    <option value="${escapeHtml(w.id)}" ${w.id === tk.activeWorksheetId ? 'selected' : ''}>${escapeHtml(w.title || t('لاپەڕەی کاری بێ ناونیشان'))}</option>
  `).join('');
}

function renderWorksheetTool() {
  const ws = getActiveWorksheet();
  renderWorksheetSavedSelect();

  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
  setVal('tk-ws-title', ws.title);
  setVal('tk-ws-subject', ws.subject);
  setVal('tk-ws-class', ws.className);
  setVal('tk-ws-date', ws.date);
  setVal('tk-ws-difficulty', ws.difficulty || 'medium');
  setVal('tk-ws-instructions', ws.instructions);

  const boxChk = document.getElementById('tk-ws-show-box');
  if (boxChk) boxChk.checked = ws.showStudentBox !== false;
  const keyChk = document.getElementById('tk-ws-show-key');
  if (keyChk) keyChk.checked = Boolean(ws.showAnswerKey);

  renderWorksheetQuestionsEditor();
  renderWorksheetLivePreview();
}

function renderWorksheetQuestionsEditor() {
  const ws = getActiveWorksheet();
  const wrap = document.getElementById('tk-ws-questions-editor');
  if (!wrap) return;
  const qs = Array.isArray(ws.questions) ? ws.questions : [];
  const typeNames = {
    mcq: t('هەڵبژاردن'),
    tf: t('ڕاست و هەڵە'),
    fill: t('بۆشایی پڕبکەرەوە'),
    open: t('پرسیاری کراوە')
  };
  const letters = ['A', 'B', 'C', 'D'];

  if (qs.length === 0) {
    wrap.innerHTML = `<div class="py-6 text-center text-xs font-bold text-calm-muted">${escapeHtml(t('لە دوگمەکانی سەرەوە پرسیار زیاد بکە'))}</div>`;
    return;
  }

  wrap.innerHTML = qs.map((q, idx) => `
    <div class="rounded-2xl border border-slate-200 bg-slate-50/75 p-3 space-y-2">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1.5">
          <span class="w-6 h-6 rounded-lg bg-calm-teal text-white text-xs font-black flex items-center justify-center">${idx + 1}</span>
          <span class="px-2 py-0.5 rounded-lg bg-calm-tealSoft text-calm-tealDark text-[11px] font-black">${escapeHtml(typeNames[q.type] || q.type)}</span>
        </div>
        <div class="flex items-center gap-1">
          <input type="number" min="0" max="100" value="${Number(q.points) || 0}" oninput="updateWorksheetQuestion(${idx}, 'points', Number(this.value) || 0);"
            title="${escapeHtml(t('نمرە'))}" class="w-14 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center text-xs font-black outline-none" />
          <button type="button" onclick="moveWorksheetQuestion(${idx}, -1);" class="w-7 h-7 rounded-lg bg-white border border-slate-200 text-xs font-black hover:bg-slate-100">↑</button>
          <button type="button" onclick="moveWorksheetQuestion(${idx}, 1);" class="w-7 h-7 rounded-lg bg-white border border-slate-200 text-xs font-black hover:bg-slate-100">↓</button>
          <button type="button" onclick="playUiClick('warn'); removeWorksheetQuestion(${idx});" class="w-7 h-7 rounded-lg bg-rose-50 text-rose-700 text-xs font-black hover:bg-rose-100">✕</button>
        </div>
      </div>

      <textarea rows="2" oninput="updateWorksheetQuestion(${idx}, 'prompt', this.value);" placeholder="${escapeHtml(t('دەقی پرسیار بنووسە...'))}"
        class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-bold outline-none focus:border-calm-teal resize-none">${escapeHtml(q.prompt || '')}</textarea>

      ${q.type === 'mcq' ? `
        <div class="grid grid-cols-2 gap-1.5">
          ${[0, 1, 2, 3].map(oi => `
            <input type="text" value="${escapeHtml((q.options && q.options[oi]) || '')}" oninput="updateWorksheetQuestionOption(${idx}, ${oi}, this.value);"
              placeholder="${letters[oi]}" class="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold outline-none focus:border-calm-teal" />
          `).join('')}
        </div>
      ` : ''}

      ${q.type === 'open' ? `
        <div class="flex items-center gap-2 text-xs font-bold text-slate-600">
          <span>${escapeHtml(t('ژمارەی دێڕی وەڵام'))}:</span>
          <select onchange="updateWorksheetQuestion(${idx}, 'lines', Number(this.value) || 2);" class="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-black">
            ${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${(Number(q.lines) || 2) === n ? 'selected' : ''}>${n}</option>`).join('')}
          </select>
        </div>
      ` : ''}

      <input type="text" value="${escapeHtml(q.answer || '')}" oninput="updateWorksheetQuestion(${idx}, 'answer', this.value);"
        placeholder="${escapeHtml(t('وەڵامی نموونەیی (بۆ کۆپیی مامۆستا - ئارەزوومەندانە)'))}"
        class="w-full rounded-lg border border-dashed border-emerald-300 bg-emerald-50/40 px-2.5 py-1 text-[11px] font-bold text-emerald-900 outline-none" />
    </div>
  `).join('');
}

function buildWorksheetPrintableHtml(ws) {
  const meta = getToolkitTeacherMeta();
  const logo = getToolkitSchoolLogo();
  const qs = Array.isArray(ws.questions) ? ws.questions : [];
  const totalPts = qs.reduce((acc, q) => acc + (Number(q.points) || 0), 0);
  const diffMap = {
    easy: { label: t('ئاسان'), cls: 'bg-emerald-100 text-emerald-800' },
    medium: { label: t('مامناوەند'), cls: 'bg-amber-100 text-amber-900' },
    hard: { label: t('پێشکەوتوو'), cls: 'bg-rose-100 text-rose-800' }
  };
  const diff = diffMap[ws.difficulty] || diffMap.medium;
  const optLetters = currentAppLang === 'en' ? ['A', 'B', 'C', 'D'] : ['أ', 'ب', 'ج', 'د'];

  return `
    <div class="tk-a4-sheet p-5 sm:p-8 space-y-5">
      <!-- Official Worksheet Header -->
      <div class="flex items-center justify-between gap-4 pb-4 border-b-2 border-calm-ink">
        <div class="flex items-center gap-3">
          ${logo ? `<img src="${logo}" alt="Logo" class="w-14 h-14 object-contain rounded-xl border border-slate-200 p-1 bg-white shrink-0" />` : ''}
          <div>
            ${meta.schoolName ? `<div class="text-xs font-extrabold text-calm-muted" data-no-i18n="1">${escapeHtml(meta.schoolName)}</div>` : ''}
            <h2 class="text-xl sm:text-2xl font-black text-calm-ink" data-no-i18n="1">${escapeHtml(ws.title || t('لاپەڕەی کار'))}</h2>
            <div class="flex flex-wrap items-center gap-2 mt-1">
              ${ws.subject ? `<span class="text-xs font-extrabold text-calm-teal" data-no-i18n="1">${escapeHtml(ws.subject)}</span>` : ''}
              <span class="px-2 py-0.5 rounded-md text-[10px] font-black ${diff.cls}">${escapeHtml(diff.label)}</span>
              ${ws.showAnswerKey ? `<span class="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-600 text-white">${escapeHtml(t('کۆپیی مامۆستا'))}</span>` : ''}
            </div>
          </div>
        </div>
        <div class="text-xs font-bold text-slate-600 space-y-1 text-end">
          <div><span>${escapeHtml(t('مامۆستا:'))}</span> <strong class="text-calm-ink" data-no-i18n="1">${escapeHtml(meta.teacherName)}</strong></div>
          ${ws.className ? `<div><span>${escapeHtml(t('پۆل'))}:</span> <strong class="text-calm-ink" data-no-i18n="1">${escapeHtml(ws.className)}</strong></div>` : ''}
          <div><span>${escapeHtml(t('ڕێکەوت'))}:</span> <strong dir="ltr" class="text-calm-ink" data-no-i18n="1">${escapeHtml(ws.date || '')}</strong></div>
        </div>
      </div>

      <!-- Student Name / Class / Score Box -->
      ${ws.showStudentBox !== false ? `
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl border-2 border-slate-200 bg-slate-50/70 px-4 py-3 text-xs sm:text-sm font-extrabold text-calm-ink">
          <div>${escapeHtml(t('ناوی قوتابی'))}: ______________________</div>
          <div>${escapeHtml(t('پۆل'))}: ____________</div>
          <div class="sm:text-end">${escapeHtml(t('نمرە'))}: _____ / <span class="text-calm-teal font-black">${totalPts}</span></div>
        </div>
      ` : ''}

      ${ws.instructions ? `
        <div class="rounded-xl bg-calm-tealSoft/50 border border-calm-teal/20 px-4 py-2.5 text-xs sm:text-sm font-bold text-calm-tealDark" data-no-i18n="1">
          ${escapeHtml(ws.instructions)}
        </div>
      ` : ''}

      <!-- Numbered Questions -->
      <div class="space-y-4">
        ${qs.map((q, idx) => `
          <div class="rounded-2xl border border-slate-200/90 p-4 space-y-2.5 break-inside-avoid">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-start gap-2.5">
                <span class="w-7 h-7 rounded-xl bg-calm-tealSoft text-calm-tealDark font-black text-xs flex items-center justify-center shrink-0 mt-0.5">${idx + 1}</span>
                <div class="text-sm sm:text-base font-extrabold text-calm-ink leading-relaxed whitespace-pre-line" data-no-i18n="1">${escapeHtml(q.prompt || '........................................')}</div>
              </div>
              ${Number(q.points) > 0 ? `<span class="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-black shrink-0">(${q.points})</span>` : ''}
            </div>

            ${q.type === 'mcq' ? `
              <div class="grid grid-cols-2 gap-2 pt-1 ps-9">
                ${(q.options || ['', '', '', '']).map((opt, oi) => `
                  <div class="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700">
                    <span class="w-6 h-6 rounded-full border-2 border-slate-300 inline-flex items-center justify-center text-[11px] font-black shrink-0">${optLetters[oi]}</span>
                    <span data-no-i18n="1">${escapeHtml(opt || '............')}</span>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            ${q.type === 'tf' ? `
              <div class="flex items-center gap-6 pt-1 ps-9 text-xs sm:text-sm font-black text-slate-700">
                <span class="inline-flex items-center gap-1.5"><span class="w-5 h-5 rounded-md border-2 border-slate-400 inline-block"></span> ${escapeHtml(t('ڕاست (✓)'))}</span>
                <span class="inline-flex items-center gap-1.5"><span class="w-5 h-5 rounded-md border-2 border-slate-400 inline-block"></span> ${escapeHtml(t('هەڵە (✗)'))}</span>
              </div>
            ` : ''}

            ${q.type === 'open' ? `
              <div class="ps-9 pt-1 space-y-1">
                ${Array.from({ length: Math.max(1, Number(q.lines) || 2) }, () => `<div class="tk-write-line"></div>`).join('')}
              </div>
            ` : ''}

            ${ws.showAnswerKey && q.answer ? `
              <div class="ms-9 mt-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black" data-no-i18n="1">
                ✓ ${escapeHtml(q.answer)}
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderWorksheetLivePreview() {
  const wrap = document.getElementById('tk-ws-preview');
  if (!wrap) return;
  wrap.innerHTML = buildWorksheetPrintableHtml(getActiveWorksheet());
}

function printActiveWorksheet() {
  printToolkitDoc(buildWorksheetPrintableHtml(getActiveWorksheet()), 'portrait');
}

/* =========================================================================
   TOOL 3: DAILY ATTENDANCE & HOMEWORK LOG (LINKED TO ACTIVE CLASS ROSTER)
========================================================================= */
function getAttendanceRecordFor(classId, dateStr) {
  const tk = ensureToolkitState();
  if (!tk.attendance[classId]) tk.attendance[classId] = {};
  if (!tk.attendance[classId][dateStr]) tk.attendance[classId][dateStr] = {};
  return tk.attendance[classId][dateStr];
}

function setAttendanceDate(dateStr) {
  if (!dateStr) return;
  currentAttendanceDate = dateStr;
  renderAttendanceTool();
  renderToolkitHub();
}

function shiftAttendanceDate(daysDelta) {
  const d = new Date(currentAttendanceDate + 'T12:00:00');
  d.setDate(d.getDate() + daysDelta);
  currentAttendanceDate = d.toISOString().slice(0, 10);
  renderAttendanceTool();
  renderToolkitHub();
}

function setStudentAttendanceStatus(studentId, status) {
  const cls = getActiveClass();
  if (!cls) return;
  const rec = getAttendanceRecordFor(cls.id, currentAttendanceDate);
  if (!rec[studentId]) rec[studentId] = { status: 'present', hw: 'done', note: '' };
  rec[studentId].status = status;
  saveState();
  playUiClick('action');
  renderAttendanceTool();
  renderToolkitHub();
  if (typeof renderHomeDashboard === 'function') renderHomeDashboard();
}

function setStudentHomeworkStatus(studentId, hw) {
  const cls = getActiveClass();
  if (!cls) return;
  const rec = getAttendanceRecordFor(cls.id, currentAttendanceDate);
  if (!rec[studentId]) rec[studentId] = { status: 'present', hw: 'done', note: '' };
  rec[studentId].hw = hw;
  saveState();
  playUiClick('action');
  renderAttendanceTool();
  renderToolkitHub();
}

function setStudentAttendanceNote(studentId, note) {
  const cls = getActiveClass();
  if (!cls) return;
  const rec = getAttendanceRecordFor(cls.id, currentAttendanceDate);
  if (!rec[studentId]) rec[studentId] = { status: 'present', hw: 'done', note: '' };
  rec[studentId].note = note;
  saveState();
}

function markAllStudentsAttendance(status) {
  const cls = getActiveClass();
  if (!cls || cls.students.length === 0) return;
  const rec = getAttendanceRecordFor(cls.id, currentAttendanceDate);
  cls.students.forEach(s => {
    if (!rec[s.id]) rec[s.id] = { status, hw: 'done', note: '' };
    else rec[s.id].status = status;
  });
  saveState();
  playUiClick('success');
  renderAttendanceTool();
  renderToolkitHub();
  if (typeof logActivity === 'function') logActivity('attendance', 'calendar-check', 'تۆمارکردنی ئامادەبوون', `${cls.title} • ${currentAttendanceDate}`);
  if (typeof renderHomeDashboard === 'function') renderHomeDashboard();
  showToast('هەموو قوتابییان وەک ئامادە تۆمار کران ✓');
}

function markAllStudentsHomework(hw) {
  const cls = getActiveClass();
  if (!cls || cls.students.length === 0) return;
  const rec = getAttendanceRecordFor(cls.id, currentAttendanceDate);
  cls.students.forEach(s => {
    if (!rec[s.id]) rec[s.id] = { status: 'present', hw, note: '' };
    else rec[s.id].hw = hw;
  });
  saveState();
  playUiClick('success');
  renderAttendanceTool();
  showToast('ئەرکی ماڵەوەی هەموو قوتابییان نوێ کرایەوە ✓');
}

function renderAttendanceTool() {
  const cls = getActiveClass();
  const tk = ensureToolkitState();
  if (!cls) return;

  const classLabel = document.getElementById('tk-att-class-label');
  if (classLabel) classLabel.textContent = cls.title;

  const dateInput = document.getElementById('tk-att-date');
  if (dateInput) dateInput.value = currentAttendanceDate;

  // Populate saved history dates dropdown for this class
  const histSel = document.getElementById('tk-att-history-select');
  const classDates = Object.keys(tk.attendance[cls.id] || {}).filter(d => Object.keys(tk.attendance[cls.id][d] || {}).length > 0).sort().reverse();
  if (histSel) {
    histSel.innerHTML = `<option value="">${escapeHtml(t('ڕۆژە تۆمارکراوەکان'))} (${classDates.length})</option>` +
      classDates.map(d => `<option value="${escapeHtml(d)}" ${d === currentAttendanceDate ? 'selected' : ''}>${escapeHtml(d)}</option>`).join('');
  }

  const rec = (tk.attendance[cls.id] && tk.attendance[cls.id][currentAttendanceDate]) || {};

  // Compute live KPIs
  let cPresent = 0, cAbsent = 0, cLate = 0, cHwDone = 0, cHwMiss = 0;
  cls.students.forEach(s => {
    const r = rec[s.id];
    if (!r) return;
    if (r.status === 'present') cPresent++;
    else if (r.status === 'absent') cAbsent++;
    else if (r.status === 'late') cLate++;
    if (r.hw === 'done') cHwDone++;
    else if (r.hw === 'missing') cHwMiss++;
  });

  const setNum = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v); };
  setNum('tk-att-kpi-present', cPresent);
  setNum('tk-att-kpi-absent', cAbsent);
  setNum('tk-att-kpi-late', cLate);
  setNum('tk-att-kpi-hwdone', cHwDone);
  setNum('tk-att-kpi-hwmiss', cHwMiss);

  const listWrap = document.getElementById('tk-att-list');
  if (!listWrap) return;

  if (cls.students.length === 0) {
    listWrap.innerHTML = `<div class="py-12 text-center text-sm font-bold text-calm-muted">${escapeHtml(t('هیچ قوتابییەک نییە؛ سەرەتا لە بەشی «لیستی قوتابییان» ناوەکان تۆمار بکە.'))}</div>`;
    return;
  }

  const attBtn = (sid, val, active, label, activeCls) => `
    <button type="button" onclick="setStudentAttendanceStatus('${escapeHtml(sid)}', '${val}');"
      class="smart-btn px-2.5 py-1.5 rounded-xl text-xs font-black border transition ${active ? activeCls : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}">
      ${escapeHtml(label)}
    </button>
  `;
  const hwBtn = (sid, val, active, label, activeCls) => `
    <button type="button" onclick="setStudentHomeworkStatus('${escapeHtml(sid)}', '${val}');"
      class="smart-btn px-2.5 py-1.5 rounded-xl text-xs font-black border transition ${active ? activeCls : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}">
      ${escapeHtml(label)}
    </button>
  `;

  listWrap.innerHTML = cls.students.map((stu, idx) => {
    const r = rec[stu.id] || { status: '', hw: '', note: '' };
    return `
      <div class="rounded-2xl border border-slate-200/90 bg-slate-50/70 hover:bg-white p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition">
        <div class="flex items-center gap-2.5 min-w-0 lg:w-48 shrink-0">
          <span class="w-7 h-7 rounded-xl bg-calm-tealSoft text-calm-tealDark font-black text-xs flex items-center justify-center shrink-0">${idx + 1}</span>
          <span class="font-black text-sm sm:text-base text-calm-ink truncate" data-no-i18n="1">${escapeHtml(stu.name)}</span>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-[11px] font-bold text-calm-muted me-1">${escapeHtml(t('ئامادەبوون'))}:</span>
          ${attBtn(stu.id, 'present', r.status === 'present', t('ئامادە'), 'bg-emerald-600 border-emerald-600 text-white shadow-xs')}
          ${attBtn(stu.id, 'absent', r.status === 'absent', t('نەهاتوو'), 'bg-rose-600 border-rose-600 text-white shadow-xs')}
          ${attBtn(stu.id, 'late', r.status === 'late', t('دواکەوتوو'), 'bg-amber-500 border-amber-500 text-white shadow-xs')}
          ${attBtn(stu.id, 'excused', r.status === 'excused', t('مۆڵەت'), 'bg-sky-600 border-sky-600 text-white shadow-xs')}
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-[11px] font-bold text-calm-muted me-1">${escapeHtml(t('ئەرک'))}:</span>
          ${hwBtn(stu.id, 'done', r.hw === 'done', t('تەواو'), 'bg-calm-teal border-calm-teal text-white shadow-xs')}
          ${hwBtn(stu.id, 'partial', r.hw === 'partial', t('ناتەواو'), 'bg-amber-500 border-amber-500 text-white shadow-xs')}
          ${hwBtn(stu.id, 'missing', r.hw === 'missing', t('نەیهێناوە'), 'bg-rose-600 border-rose-600 text-white shadow-xs')}
        </div>

        <input type="text" value="${escapeHtml(r.note || '')}" oninput="setStudentAttendanceNote('${escapeHtml(stu.id)}', this.value);"
          placeholder="${escapeHtml(t('تێبینی...'))}"
          class="lg:w-40 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold outline-none focus:border-calm-teal" />
      </div>
    `;
  }).join('');
}

function exportAttendanceCsv(allDates = false) {
  const cls = getActiveClass();
  const tk = ensureToolkitState();
  if (!cls || cls.students.length === 0) return;

  const statusLabels = { present: t('ئامادە'), absent: t('نەهاتوو'), late: t('دواکەوتوو'), excused: t('مۆڵەت') };
  const hwLabels = { done: t('تەواو'), partial: t('ناتەواو'), missing: t('نەیهێناوە') };
  const csvEsc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;

  const dates = allDates
    ? Object.keys(tk.attendance[cls.id] || {}).sort()
    : [currentAttendanceDate];

  if (dates.length === 0) {
    showToast('هیچ تۆمارێک بۆ دەرهێنان نییە');
    return;
  }

  const lines = [[t('ڕێکەوت'), t('پۆل'), t('ناوی قوتابی'), t('ئامادەبوون'), t('ئەرکی ماڵەوە'), t('تێبینی')].map(csvEsc).join(',')];
  dates.forEach(dt => {
    const rec = (tk.attendance[cls.id] && tk.attendance[cls.id][dt]) || {};
    cls.students.forEach(s => {
      const r = rec[s.id] || {};
      lines.push([
        dt,
        cls.title,
        s.name,
        statusLabels[r.status] || '—',
        hwLabels[r.hw] || '—',
        r.note || ''
      ].map(csvEsc).join(','));
    });
  });

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `polakam-attendance-${allDates ? 'all' : currentAttendanceDate}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('تۆماری ئامادەبوون بە Excel (CSV) دابەزێنرا ✓');
}

function printAttendanceSheet() {
  const cls = getActiveClass();
  const tk = ensureToolkitState();
  const meta = getToolkitTeacherMeta();
  const logo = getToolkitSchoolLogo();
  if (!cls) return;

  const rec = (tk.attendance[cls.id] && tk.attendance[cls.id][currentAttendanceDate]) || {};
  const statusLabels = { present: t('ئامادە'), absent: t('نەهاتوو'), late: t('دواکەوتوو'), excused: t('مۆڵەت') };
  const hwLabels = { done: t('تەواو'), partial: t('ناتەواو'), missing: t('نەیهێناوە') };

  const html = `
    <div class="tk-a4-sheet p-6 space-y-4">
      <div class="flex items-center justify-between pb-3 border-b-2 border-calm-teal">
        <div class="flex items-center gap-3">
          ${logo ? `<img src="${logo}" alt="Logo" class="w-12 h-12 object-contain" />` : ''}
          <div>
            ${meta.schoolName ? `<div class="text-xs font-bold text-calm-muted">${escapeHtml(meta.schoolName)}</div>` : ''}
            <h2 class="text-xl font-black text-calm-tealDark">${escapeHtml(t('تۆماری ئامادەبوون و ئەرکی ماڵەوە'))}</h2>
            <div class="text-sm font-black text-calm-ink">${escapeHtml(cls.title)}</div>
          </div>
        </div>
        <div class="text-xs font-bold text-slate-600 text-end">
          <div>${escapeHtml(t('مامۆستا:'))} <strong class="text-calm-ink">${escapeHtml(meta.teacherName)}</strong></div>
          <div>${escapeHtml(t('ڕێکەوت'))}: <strong dir="ltr" class="text-calm-ink">${escapeHtml(currentAttendanceDate)}</strong></div>
        </div>
      </div>

      <table class="w-full text-xs sm:text-sm border-collapse border border-slate-300">
        <thead>
          <tr class="bg-calm-teal text-white font-black">
            <th class="py-2 px-2.5 border border-slate-300 text-center w-12">#</th>
            <th class="py-2 px-3 border border-slate-300 text-start">${escapeHtml(t('ناوی قوتابی'))}</th>
            <th class="py-2 px-3 border border-slate-300 text-center">${escapeHtml(t('ئامادەبوون'))}</th>
            <th class="py-2 px-3 border border-slate-300 text-center">${escapeHtml(t('ئەرکی ماڵەوە'))}</th>
            <th class="py-2 px-3 border border-slate-300 text-start">${escapeHtml(t('تێبینی'))}</th>
          </tr>
        </thead>
        <tbody>
          ${cls.students.map((s, idx) => {
            const r = rec[s.id] || {};
            return `
              <tr class="${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}">
                <td class="py-2 px-2.5 border border-slate-200 text-center font-black">${idx + 1}</td>
                <td class="py-2 px-3 border border-slate-200 font-extrabold">${escapeHtml(s.name)}</td>
                <td class="py-2 px-3 border border-slate-200 text-center font-bold">${escapeHtml(statusLabels[r.status] || '—')}</td>
                <td class="py-2 px-3 border border-slate-200 text-center font-bold">${escapeHtml(hwLabels[r.hw] || '—')}</td>
                <td class="py-2 px-3 border border-slate-200 font-semibold">${escapeHtml(r.note || '')}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
  printToolkitDoc(html, 'portrait');
}

/* =========================================================================
   TOOL 4: WEEKLY TIMETABLE & CURRICULUM PROGRESS LOG
========================================================================= */
const TIMETABLE_PALETTE = [
  'bg-calm-tealSoft border-calm-teal/30 text-calm-tealDark',
  'bg-emerald-50 border-emerald-200 text-emerald-900',
  'bg-amber-50 border-amber-200 text-amber-900',
  'bg-sky-50 border-sky-200 text-sky-900',
  'bg-purple-50 border-purple-200 text-purple-900',
  'bg-rose-50 border-rose-200 text-rose-900'
];

function getTimetableCellStyle(className) {
  if (!className) return 'bg-slate-50/70 border-dashed border-slate-200 text-slate-400 hover:border-calm-teal/50';
  let hash = 0;
  for (let i = 0; i < className.length; i++) hash = (hash * 31 + className.charCodeAt(i)) % TIMETABLE_PALETTE.length;
  return TIMETABLE_PALETTE[Math.abs(hash) % TIMETABLE_PALETTE.length];
}

function setTimetableConfig(field, val) {
  const tk = ensureToolkitState();
  tk.timetable[field] = Number(val);
  saveState();
  renderTimetableTool();
}

function updateTimetablePeriodTime(pIdx, val) {
  const tk = ensureToolkitState();
  tk.timetable.periodTimes[pIdx] = val;
  saveState();
}

function openTimetableCellEditor(dayIdx, pIdx) {
  const tk = ensureToolkitState();
  const key = `${dayIdx}_${pIdx}`;
  currentTimetableEditKey = key;
  const cell = tk.timetable.cells[key] || { className: '', subject: '' };

  const days = WEEK_DAYS_LABELS[currentAppLang] || WEEK_DAYS_LABELS.ckb;
  const dayOrder = tk.timetable.daysCount === 6 ? [5, 0, 1, 2, 3, 4] : [0, 1, 2, 3, 4];
  const dayLabel = days[dayOrder[dayIdx]] || '';

  document.getElementById('tk-tt-modal-title').textContent = `${dayLabel} • ${t('وانەی')} ${pIdx + 1}`;
  document.getElementById('tk-tt-cell-class').value = cell.className || '';
  document.getElementById('tk-tt-cell-subject').value = cell.subject || (appState.profile?.subject || '');

  // Quick class suggestion chips
  const chips = document.getElementById('tk-tt-class-chips');
  if (chips) {
    chips.innerHTML = appState.classes.map(c => `
      <button type="button" onclick="document.getElementById('tk-tt-cell-class').value = '${escapeHtml(c.title).replace(/'/g, "\\'")}';"
        class="smart-btn px-2.5 py-1 rounded-lg bg-calm-tealSoft hover:bg-calm-teal hover:text-white text-calm-tealDark text-xs font-black transition" data-no-i18n="1">${escapeHtml(c.title)}</button>
    `).join('');
  }

  document.getElementById('tk-tt-cell-modal').classList.remove('hidden');
}

function closeTimetableCellEditor() {
  document.getElementById('tk-tt-cell-modal')?.classList.add('hidden');
  currentTimetableEditKey = null;
}

function saveTimetableCell(clearCell = false) {
  if (!currentTimetableEditKey) return;
  const tk = ensureToolkitState();
  if (clearCell) {
    delete tk.timetable.cells[currentTimetableEditKey];
  } else {
    const className = (document.getElementById('tk-tt-cell-class').value || '').trim();
    const subject = (document.getElementById('tk-tt-cell-subject').value || '').trim();
    if (!className && !subject) {
      delete tk.timetable.cells[currentTimetableEditKey];
    } else {
      tk.timetable.cells[currentTimetableEditKey] = { className, subject };
    }
  }
  saveState();
  closeTimetableCellEditor();
  renderTimetableTool();
  renderToolkitHub();
}

function updateClassProgress(classId, field, val) {
  const tk = ensureToolkitState();
  if (!tk.progress[classId]) tk.progress[classId] = { unit: '', page: '', note: '', updated: '' };
  tk.progress[classId][field] = val;
  tk.progress[classId].updated = new Date().toISOString().slice(0, 10);
  saveState();
  renderToolkitHub();
}

function renderTimetableTool() {
  const tk = ensureToolkitState();
  const tt = tk.timetable;
  const daysCount = tt.daysCount === 6 ? 6 : 5;
  const periodsCount = Math.max(4, Math.min(7, Number(tt.periodsCount) || 6));

  const dSel = document.getElementById('tk-tt-days-select');
  const pSel = document.getElementById('tk-tt-periods-select');
  if (dSel) dSel.value = String(daysCount);
  if (pSel) pSel.value = String(periodsCount);

  const days = WEEK_DAYS_LABELS[currentAppLang] || WEEK_DAYS_LABELS.ckb;
  const dayOrder = daysCount === 6 ? [5, 0, 1, 2, 3, 4] : [0, 1, 2, 3, 4];

  const gridWrap = document.getElementById('tk-tt-grid-wrap');
  if (gridWrap) {
    gridWrap.innerHTML = `
      <table class="w-full min-w-[640px] border-separate border-spacing-1.5 text-xs">
        <thead>
          <tr>
            <th class="p-2 rounded-xl bg-slate-100 text-calm-ink font-black w-24">${escapeHtml(t('ڕۆژ / وانە'))}</th>
            ${Array.from({ length: periodsCount }, (_, pi) => `
              <th class="p-2 rounded-xl bg-calm-tealSoft text-calm-tealDark font-black text-center">
                <div>${escapeHtml(t('وانەی'))} ${pi + 1}</div>
                <input type="text" dir="ltr" value="${escapeHtml(tt.periodTimes[pi] || '')}" oninput="updateTimetablePeriodTime(${pi}, this.value);"
                  class="mt-1 w-16 mx-auto block text-center rounded-md bg-white/90 border border-calm-teal/20 text-[10px] font-extrabold text-calm-muted outline-none" />
              </th>
            `).join('')}
          </tr>
        </thead>
        <tbody>
          ${dayOrder.map((dayRealIdx, dRowIdx) => `
            <tr>
              <td class="p-2.5 rounded-xl bg-slate-100 font-black text-calm-ink text-center" data-no-i18n="1">${escapeHtml(days[dayRealIdx])}</td>
              ${Array.from({ length: periodsCount }, (_, pi) => {
                const cell = tt.cells[`${dRowIdx}_${pi}`];
                const clsStyle = getTimetableCellStyle(cell && (cell.className || cell.subject));
                return `
                  <td class="p-0">
                    <button type="button" onclick="playUiClick('action'); openTimetableCellEditor(${dRowIdx}, ${pi});"
                      class="smart-btn w-full min-h-[62px] rounded-xl border p-2 flex flex-col items-center justify-center text-center transition ${clsStyle}">
                      ${cell && (cell.className || cell.subject) ? `
                        <span class="font-black text-xs leading-tight break-words" data-no-i18n="1">${escapeHtml(cell.className || cell.subject)}</span>
                        ${cell.className && cell.subject ? `<span class="text-[10px] font-bold opacity-80 mt-0.5 truncate max-w-full" data-no-i18n="1">${escapeHtml(cell.subject)}</span>` : ''}
                      ` : `<span class="text-base font-black opacity-50">+</span>`}
                    </button>
                  </td>
                `;
              }).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  // Render Curriculum Progress Log for all classes
  const progWrap = document.getElementById('tk-progress-list');
  if (progWrap) {
    progWrap.innerHTML = appState.classes.map(cls => {
      const pr = tk.progress[cls.id] || { unit: '', page: '', note: '', updated: '' };
      return `
        <div class="rounded-2xl border border-slate-200 bg-slate-50/75 p-4 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-black text-sm sm:text-base text-calm-ink" data-no-i18n="1">${escapeHtml(cls.title)}</span>
            ${pr.updated ? `<span dir="ltr" data-no-i18n="1" class="text-[11px] font-extrabold text-calm-muted">${escapeHtml(pr.updated)}</span>` : ''}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input type="text" value="${escapeHtml(pr.unit || '')}" oninput="updateClassProgress('${escapeHtml(cls.id)}', 'unit', this.value);"
              placeholder="${escapeHtml(t('بەش / بابەتی ئێستا'))}"
              class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-calm-teal" />
            <input type="text" value="${escapeHtml(pr.page || '')}" oninput="updateClassProgress('${escapeHtml(cls.id)}', 'page', this.value);"
              placeholder="${escapeHtml(t('دوایین لاپەڕە (بۆ نموونە: لاپەڕە ٤٢)'))}"
              class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-calm-teal" />
            <input type="text" value="${escapeHtml(pr.note || '')}" oninput="updateClassProgress('${escapeHtml(cls.id)}', 'note', this.value);"
              placeholder="${escapeHtml(t('تێبینیی وانەی داهاتوو...'))}"
              class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-calm-teal" />
          </div>
        </div>
      `;
    }).join('');
  }
}

function printWeeklyTimetable() {
  const tk = ensureToolkitState();
  const tt = tk.timetable;
  const meta = getToolkitTeacherMeta();
  const logo = getToolkitSchoolLogo();
  const daysCount = tt.daysCount === 6 ? 6 : 5;
  const periodsCount = Math.max(4, Math.min(7, Number(tt.periodsCount) || 6));
  const days = WEEK_DAYS_LABELS[currentAppLang] || WEEK_DAYS_LABELS.ckb;
  const dayOrder = daysCount === 6 ? [5, 0, 1, 2, 3, 4] : [0, 1, 2, 3, 4];

  const html = `
    <div class="tk-a4-sheet p-6 space-y-4">
      <div class="flex items-center justify-between pb-3 border-b-2 border-calm-teal">
        <div class="flex items-center gap-3">
          ${logo ? `<img src="${logo}" alt="Logo" class="w-12 h-12 object-contain" />` : ''}
          <div>
            ${meta.schoolName ? `<div class="text-xs font-bold text-calm-muted">${escapeHtml(meta.schoolName)}</div>` : ''}
            <h2 class="text-xl font-black text-calm-tealDark">${escapeHtml(t('خشتەی هەفتانەی وانەکان'))}</h2>
          </div>
        </div>
        <div class="text-xs font-bold text-slate-600 text-end">
          <div>${escapeHtml(t('مامۆستا:'))} <strong class="text-calm-ink">${escapeHtml(meta.teacherName)}</strong></div>
          ${meta.subjectName ? `<div>${escapeHtml(t('وانە:'))} <strong class="text-calm-ink">${escapeHtml(meta.subjectName)}</strong></div>` : ''}
        </div>
      </div>

      <table class="w-full border-collapse border border-slate-300 text-xs">
        <thead>
          <tr class="bg-calm-teal text-white font-black">
            <th class="p-2.5 border border-slate-300 w-28">${escapeHtml(t('ڕۆژ / وانە'))}</th>
            ${Array.from({ length: periodsCount }, (_, pi) => `
              <th class="p-2.5 border border-slate-300 text-center">
                <div>${escapeHtml(t('وانەی'))} ${pi + 1}</div>
                <div dir="ltr" class="text-[10px] opacity-85 font-bold">${escapeHtml(tt.periodTimes[pi] || '')}</div>
              </th>
            `).join('')}
          </tr>
        </thead>
        <tbody>
          ${dayOrder.map((dayRealIdx, dRowIdx) => `
            <tr>
              <td class="p-3 border border-slate-300 bg-slate-100 font-black text-center">${escapeHtml(days[dayRealIdx])}</td>
              ${Array.from({ length: periodsCount }, (_, pi) => {
                const cell = tt.cells[`${dRowIdx}_${pi}`];
                return `
                  <td class="p-2.5 border border-slate-300 text-center">
                    ${cell && (cell.className || cell.subject) ? `
                      <div class="font-black text-calm-ink">${escapeHtml(cell.className || cell.subject)}</div>
                      ${cell.className && cell.subject ? `<div class="text-[10px] font-bold text-calm-muted mt-0.5">${escapeHtml(cell.subject)}</div>` : ''}
                    ` : '<span class="text-slate-300">—</span>'}
                  </td>
                `;
              }).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
  printToolkitDoc(html, 'landscape');
}
