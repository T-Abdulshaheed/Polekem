/* =========================================================================
   11. MODERN STAR OF THE LESSON CERTIFICATE STUDIO (TOOL 7)
       - 4 Templates (Classic Gold, Modern Indigo, Playful Kids, Formal Navy)
       - High-Res Native Canvas Export (PNG / JPG, 1600x1131, 100% Offline)
       - School Logo Upload & Persistence
       - Batch Certificates (Top 3 Students / Winning Group)
       - Ready-Made Appreciation Presets (3 Languages, Gender-Aware)
========================================================================= */

const CERT_TEMPLATES = {
  classic: {
    outerCls: 'tpl-classic',
    accentHex: '#7E2E22',
    accentGrad: 'from-[#7E2E22] via-[#8F3527] to-[#692319]',
    accentText: '#FCF7EC',
    subHex: '#8B5A2B',
    nameHex: '#26110B',
    bodyHex: '#4D261C',
    ringStroke: '#C89236',
    medalGrad: 'from-[#FDE68A] via-[#C89236] to-[#7E2E22]',
    medalBg: 'from-[#FFFDF8] to-[#F7EBD3]',
    medalIcon: '#7E2E22',
    canvasBg1: '#FFFDF9',
    canvasBg2: '#F5E9D2',
    canvasBorder: '#7E2E22',
    canvasInner: '#C89236',
    canvasPillBg: '#7E2E22',
    canvasPillTx: '#FCF7EC'
  },
  modern: {
    outerCls: 'tpl-modern',
    accentHex: '#2563EB',
    accentGrad: 'from-[#2563EB] via-[#666CF0] to-[#1D4ED8]',
    accentText: '#FFFFFF',
    subHex: '#2563EB',
    nameHex: '#172B4D',
    bodyHex: '#475569',
    ringStroke: '#3B82F6',
    medalGrad: 'from-[#A5B4FC] via-[#2563EB] to-[#1D4ED8]',
    medalBg: 'from-[#FFFFFF] to-[#EFF6FF]',
    medalIcon: '#2563EB',
    canvasBg1: '#FFFFFF',
    canvasBg2: '#E9EDFF',
    canvasBorder: '#2563EB',
    canvasInner: '#A5B4FC',
    canvasPillBg: '#2563EB',
    canvasPillTx: '#FFFFFF'
  },
  kids: {
    outerCls: 'tpl-kids',
    accentHex: '#0284C7',
    accentGrad: 'from-[#0EA5E9] via-[#0284C7] to-[#0369A1]',
    accentText: '#FFFFFF',
    subHex: '#D97706',
    nameHex: '#0F172A',
    bodyHex: '#334155',
    ringStroke: '#F59E0B',
    medalGrad: 'from-[#FDE047] via-[#F59E0B] to-[#10B981]',
    medalBg: 'from-[#FFFFFF] to-[#FEF9C3]',
    medalIcon: '#D97706',
    canvasBg1: '#F0F9FF',
    canvasBg2: '#ECFDF5',
    canvasBorder: '#0284C7',
    canvasInner: '#F59E0B',
    canvasPillBg: '#0284C7',
    canvasPillTx: '#FFFFFF'
  },
  formal: {
    outerCls: 'tpl-formal',
    accentHex: '#1E293B',
    accentGrad: 'from-[#1E293B] via-[#334155] to-[#0F172A]',
    accentText: '#F8FAFC',
    subHex: '#9A6E24',
    nameHex: '#0F172A',
    bodyHex: '#334155',
    ringStroke: '#C89236',
    medalGrad: 'from-[#E2E8F0] via-[#C89236] to-[#1E293B]',
    medalBg: 'from-[#FFFFFF] to-[#F1F5F9]',
    medalIcon: '#1E293B',
    canvasBg1: '#FFFFFF',
    canvasBg2: '#F1F5F9',
    canvasBorder: '#1E293B',
    canvasInner: '#C89236',
    canvasPillBg: '#1E293B',
    canvasPillTx: '#FDE68A'
  }
};

const CERT_PRESETS = {
  excellence: {
    ckb: {
      title: 'ئەستێرەی وانە',
      male: 'وەک ڕێزلێنانێک بۆ زیرەکی و بەشداریی چالاکانەی کوڕە قوتابیی سەرکەوتوومان لە وانەی ئەمڕۆدا',
      female: 'وەک ڕێزلێنانێک بۆ زیرەکی و بەشداریی چالاکانەی کچە قوتابیی سەرکەوتوومان لە وانەی ئەمڕۆدا'
    },
    ar: {
      title: 'نجم الدرس',
      male: 'تقديرًا لذكاء ومشاركة طالبنا المتميز الفاعلة في درس اليوم',
      female: 'تقديرًا لذكاء ومشاركة طالبتنا المتميزة الفاعلة في درس اليوم'
    },
    en: {
      title: 'Star of the Lesson',
      male: "In recognition of our outstanding student's brilliance and active participation in today's lesson",
      female: "In recognition of our outstanding student's brilliance and active participation in today's lesson"
    }
  },
  behavior: {
    ckb: {
      title: 'بڕوانامەی باشترین ڕەفتار',
      male: 'وەک ڕێزلێنانێک بۆ ڕەوشتی بەرز، هێمنی و ڕێزگرتن لە مامۆستا و هاوڕێکانی لە ناو پۆلدا',
      female: 'وەک ڕێزلێنانێک بۆ ڕەوشتی بەرز، هێمنی و ڕێزگرتن لە مامۆستا و هاوڕێکانی لە ناو پۆلدا'
    },
    ar: {
      title: 'شهادة حسن السلوك',
      male: 'تقديرًا لأخلاقه الرفيعة وهدوئه واحترامه لمعلميه وزملائه داخل الصف',
      female: 'تقديرًا لأخلاقها الرفيعة وهدوئها واحترامها لمعلميها وزميلاتها داخل الصف'
    },
    en: {
      title: 'Exemplary Conduct Award',
      male: 'In appreciation of exemplary manners, kindness, and respect in the classroom',
      female: 'In appreciation of exemplary manners, kindness, and respect in the classroom'
    }
  },
  participation: {
    ckb: {
      title: 'ئەستێرەی بەشداریی چالاک',
      male: 'بۆ هەوڵدان، دەستبەرزکردنەوە و بەشداریی بەردەوام و چالاکانەی لە چالاکییەکانی وانەدا',
      female: 'بۆ هەوڵدان، دەستبەرزکردنەوە و بەشداریی بەردەوام و چالاکانەی لە چالاکییەکانی وانەدا'
    },
    ar: {
      title: 'نجم المشاركة الفاعلة',
      male: 'تقديرًا لتفاعله المستمر وحماسه الرائع في أنشطة ومناقشات الحصة',
      female: 'تقديرًا لتفاعلها المستمر وحماسها الرائع في أنشطة ومناقشات الحصة'
    },
    en: {
      title: 'Active Participation Star',
      male: 'For enthusiastic participation, thoughtful answers, and energy during class activities',
      female: 'For enthusiastic participation, thoughtful answers, and energy during class activities'
    }
  },
  competition: {
    ckb: {
      title: 'پاڵەوانی پێشبڕکێی پۆل',
      male: 'پیرۆزبایی سەرکەوتن و بەدەستهێنانی پلەی پێشەنگ لە پێشبڕکێی زانستیی پۆلدا',
      female: 'پیرۆزبایی سەرکەوتن و بەدەستهێنانی پلەی پێشەنگ لە پێشبڕکێی زانستیی پۆلدا'
    },
    ar: {
      title: 'بطل مسابقة الصف',
      male: 'مبارك تفوقه وفوزه بالمركز الأول في المسابقة الصفية بجدارة',
      female: 'مبارك تفوقها وفوزها بالمركز الأول في المسابقة الصفية بجدارة'
    },
    en: {
      title: 'Classroom Quiz Champion',
      male: 'Congratulations on winning top honors in our classroom competition!',
      female: 'Congratulations on winning top honors in our classroom competition!'
    }
  },
  homework: {
    ckb: {
      title: 'ئەستێرەی ئەرکی ماڵەوە',
      male: 'وەک پێزانینێک بۆ ڕێکوپێکی، خاوێنی و جێبەجێکردنی تەواوی ئەرکەکانی ماڵەوە لە کاتی خۆیدا',
      female: 'وەک پێزانینێک بۆ ڕێکوپێکی، خاوێنی و جێبەجێکردنی تەواوی ئەرکەکانی ماڵەوە لە کاتی خۆیدا'
    },
    ar: {
      title: 'نجم الواجب المنزلي',
      male: 'تقديرًا لالتزامه وإتقانه في أداء واجباته المنزلية بترتيب وتميّز',
      female: 'تقديرًا لالتزامها وإتقانها في أداء واجباتها المنزلية بترتيب وتميّز'
    },
    en: {
      title: 'Homework Excellence Award',
      male: 'In recognition of neat, thorough, and consistent completion of homework assignments',
      female: 'In recognition of neat, thorough, and consistent completion of homework assignments'
    }
  }
};

function getStudentRank(cls, studentId) {
  const sorted = [...cls.students].sort((a, b) => (b.points || 0) - (a.points || 0));
  const idx = sorted.findIndex(s => s.id === studentId);
  return idx === -1 ? '١' : String(idx + 1);
}

function updateCertTemplatePickerUI() {
  const activeTpl = appState.cert.template || 'classic';
  document.querySelectorAll('.cert-tpl-btn').forEach(btn => {
    const isAct = btn.dataset.certTpl === activeTpl;
    btn.classList.toggle('border-calm-teal', isAct);
    btn.classList.toggle('ring-2', isAct);
    btn.classList.toggle('ring-calm-teal/25', isAct);
    btn.classList.toggle('border-slate-200', !isAct);
    btn.classList.remove('border-calm-sienna');
  });
}

function setCertTemplate(tplKey) {
  if (!CERT_TEMPLATES[tplKey]) tplKey = 'classic';
  appState.cert.template = tplKey;
  updateCertTemplatePickerUI();
  saveState();
  renderStarCertificatePreview();
}

function updateCertPresetUI() {
  const activeKey = appState.cert.presetKey || 'excellence';
  document.querySelectorAll('.cert-preset-btn').forEach(btn => {
    const isAct = btn.dataset.certPreset === activeKey;
    btn.className = isAct
      ? 'cert-preset-btn smart-btn px-2.5 py-1 rounded-xl bg-calm-tealSoft text-calm-tealDark text-xs font-extrabold border border-calm-teal/30'
      : 'cert-preset-btn smart-btn px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold border border-transparent';
  });
}

function applyCertPreset(presetKey) {
  const preset = CERT_PRESETS[presetKey];
  if (!preset) return;
  const langPack = preset[currentAppLang] || preset.ckb;
  appState.cert.presetKey = presetKey;
  const gender = appState.cert.gender === 'female' ? 'female' : 'male';

  const titleEl = document.getElementById('cert-title-input');
  const sentEl = document.getElementById('cert-sentence-input');
  if (titleEl) titleEl.value = langPack.title;
  if (sentEl) sentEl.value = langPack[gender];

  updateCertPresetUI();
  renderStarCertificatePreview();
}

function updateCertLogoPreviewUI() {
  const thumb = document.getElementById('cert-logo-thumb');
  const rmBtn = document.getElementById('cert-logo-remove-btn');
  const logo = appState.cert.schoolLogo || '';
  if (thumb) {
    if (logo) {
      thumb.src = logo;
      thumb.classList.remove('hidden');
    } else {
      thumb.src = '';
      thumb.classList.add('hidden');
    }
  }
  if (rmBtn) rmBtn.classList.toggle('hidden', !logo);
}

function handleCertLogoUpload(event) {
  const file = event?.target?.files?.[0];
  if (!file) return;
  if(!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size>5000000) {
    event.target.value='';showToast('PNG, JPEG, WebP · Max 5 MB');return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 220;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * scale));
      c.height = Math.max(1, Math.round(img.height * scale));
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, c.width, c.height);
      appState.cert.schoolLogo = c.toDataURL('image/png');
      saveState();
      updateCertLogoPreviewUI();
      renderStarCertificatePreview();
      showToast('لۆگۆی قوتابخانە زیاد کرا ✓');
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function removeCertLogo() {
  appState.cert.schoolLogo = '';
  saveState();
  updateCertLogoPreviewUI();
  renderStarCertificatePreview();
  showToast('لۆگۆی قوتابخانە لابرا');
}

function syncCertificateFormWithClass() {
  const cls = getActiveClass();
  const select = document.getElementById('cert-student-select');

  if (cls.students.length === 0) {
    select.innerHTML = `<option value="">قوتابییەک هەڵبژێرە</option>`;
    if (!appState.cert.name) {
      appState.cert.name = 'ناوی قوتابی';
    }
  } else {
    select.innerHTML = cls.students.map(s =>
      `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)} (${s.points || 0} خاڵ)</option>`
    ).join('');

    const exists = cls.students.some(s => s.id === appState.cert.studentId);
    if (!exists) {
      autoPickTopStudentForCert(false);
    } else {
      select.value = appState.cert.studentId;
    }
  }

  setCertGender(appState.cert.gender || 'male', false, false);
  updateCertTemplatePickerUI();
  updateCertPresetUI();
  updateCertLogoPreviewUI();

  document.getElementById('cert-name-input').value = appState.cert.name || '';
  document.getElementById('cert-points-input').value = appState.cert.points ?? '0';
  document.getElementById('cert-part-input').value = appState.cert.participations ?? '0';
  document.getElementById('cert-rank-input').value = appState.cert.rank ?? '١';
  document.getElementById('cert-show-points').checked = appState.cert.showPoints !== false;
  document.getElementById('cert-show-part').checked = appState.cert.showParticipations !== false;
  document.getElementById('cert-show-rank').checked = appState.cert.showRank !== false;
  document.getElementById('cert-title-input').value = appState.cert.title || 'ئەستێرەی وانە';
  document.getElementById('cert-sentence-input').value = appState.cert.sentence || DEFAULT_CERT_SENTENCE_MALE;
  document.getElementById('cert-sig-input').value = appState.cert.signature || 'مامۆستا عبدالشهید';
  document.getElementById('cert-date-input').value = appState.cert.date || new Date().toLocaleDateString('ar-IQ');
}

function autoPickTopStudentForCert(notify = true) {
  const cls = getActiveClass();
  if (cls.students.length === 0) return;
  const sorted = [...cls.students].sort((a, b) => (b.points || 0) - (a.points || 0));
  const top = sorted[0];
  appState.cert.studentId = top.id;
  appState.cert.name = top.name;
  appState.cert.points = String(top.points || 0);
  appState.cert.participations = String(top.participations || 0);
  appState.cert.rank = '١';

  document.getElementById('cert-student-select').value = top.id;
  document.getElementById('cert-name-input').value = top.name;
  document.getElementById('cert-points-input').value = String(top.points || 0);
  document.getElementById('cert-part-input').value = String(top.participations || 0);
  document.getElementById('cert-rank-input').value = '١';
  renderStarCertificatePreview();
  if (notify) showToast(`بەرزترین خاڵ دیاری کرا: ${top.name}`);
}

function onCertStudentSelectChange(studentId) {
  playUiClick('action');
  const cls = getActiveClass();
  const stu = cls.students.find(s => s.id === studentId);
  if (!stu) return;
  appState.cert.studentId = stu.id;
  appState.cert.name = stu.name;
  appState.cert.points = String(stu.points || 0);
  appState.cert.participations = String(stu.participations || 0);
  appState.cert.rank = getStudentRank(cls, stu.id);

  document.getElementById('cert-name-input').value = appState.cert.name;
  document.getElementById('cert-points-input').value = appState.cert.points;
  document.getElementById('cert-part-input').value = appState.cert.participations;
  document.getElementById('cert-rank-input').value = appState.cert.rank;
  renderStarCertificatePreview();
}

function setCertGender(gender, updateSentence = true, redraw=true) {
  appState.cert.gender = gender === 'female' ? 'female' : 'male';
  const mBtn = document.getElementById('cert-gender-m');
  const fBtn = document.getElementById('cert-gender-f');
  const sentenceEl = document.getElementById('cert-sentence-input');
  const cur = (sentenceEl.value || '').trim();

  const presetKey = appState.cert.presetKey || 'excellence';
  const presetObj = (CERT_PRESETS[presetKey] || CERT_PRESETS.excellence)[currentAppLang] || CERT_PRESETS.excellence.ckb;
  const allPresetSentences = Object.values(CERT_PRESETS).flatMap(p =>
    Object.values(p).flatMap(l => [l.male, l.female])
  );

  if (appState.cert.gender === 'female') {
    fBtn.className = 'py-1.5 rounded-lg text-xs font-black transition bg-calm-teal text-white shadow-xs';
    mBtn.className = 'py-1.5 rounded-lg text-xs font-black transition text-slate-700 hover:bg-white';
    if (updateSentence && (!cur || allPresetSentences.includes(cur))) {
      sentenceEl.value = presetObj.female;
    }
  } else {
    mBtn.className = 'py-1.5 rounded-lg text-xs font-black transition bg-calm-teal text-white shadow-xs';
    fBtn.className = 'py-1.5 rounded-lg text-xs font-black transition text-slate-700 hover:bg-white';
    if (updateSentence && (!cur || allPresetSentences.includes(cur))) {
      sentenceEl.value = presetObj.male;
    }
  }
  if(redraw)renderStarCertificatePreview();
}

function getCurrentCertData(overrideData = null) {
  const cls = getActiveClass();
  const base = {
    classTitle: cls.title,
    template: appState.cert.template || 'classic',
    schoolLogo: appState.cert.schoolLogo || '',
    name: (document.getElementById('cert-name-input')?.value || '').trim() || 'ناوی قوتابی',
    points: (document.getElementById('cert-points-input')?.value || '0').trim(),
    participations: (document.getElementById('cert-part-input')?.value || '0').trim(),
    rank: (document.getElementById('cert-rank-input')?.value || '١').trim(),
    showPoints: document.getElementById('cert-show-points')?.checked !== false,
    showParticipations: document.getElementById('cert-show-part')?.checked !== false,
    showRank: document.getElementById('cert-show-rank')?.checked !== false,
    title: (document.getElementById('cert-title-input')?.value || '').trim() || 'ئەستێرەی وانە',
    sentence: (document.getElementById('cert-sentence-input')?.value || '').trim() || DEFAULT_CERT_SENTENCE_MALE,
    signature: (document.getElementById('cert-sig-input')?.value || '').trim() || 'مامۆستا عبدالشهید',
    date: (document.getElementById('cert-date-input')?.value || '').trim()
  };

  if (!overrideData) {
    const oldCert=JSON.stringify(appState.cert);
    appState.cert = {
      ...appState.cert,
      name: base.name,
      points: base.points,
      participations: base.participations,
      rank: base.rank,
      showPoints: base.showPoints,
      showParticipations: base.showParticipations,
      showRank: base.showRank,
      title: base.title,
      sentence: base.sentence,
      signature: base.signature,
      date: base.date
    };
    if(oldCert!==JSON.stringify(appState.cert)) saveState();
  }

  return overrideData ? { ...base, ...overrideData } : base;
}

function buildCertificateHtml(large = false, overrideData = null) {
  const d = getCurrentCertData(overrideData);
  const tpl = CERT_TEMPLATES[d.template] || CERT_TEMPLATES.classic;

  const capsules = [];
  if (d.showPoints) {
    capsules.push(`
      <div class="cert-capsule inline-flex items-center gap-2 ${large ? 'px-5 py-2.5 text-lg sm:text-xl' : 'px-3.5 py-1.5 text-xs sm:text-sm'} rounded-full font-extrabold" style="color:${tpl.bodyHex}">
        <span class="${large ? 'w-7 h-7' : 'w-5 h-5'} rounded-full bg-amber-100 text-[#B45309] inline-flex items-center justify-center shrink-0">
          <svg class="${large ? 'w-4 h-4' : 'w-3 h-3'}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/></svg>
        </span>
        <span class="opacity-75">خاڵەکان:</span>
        <span class="font-black" style="color:${tpl.accentHex}">${escapeHtml(d.points)}</span>
      </div>
    `);
  }
  if (d.showParticipations) {
    capsules.push(`
      <div class="cert-capsule inline-flex items-center gap-2 ${large ? 'px-5 py-2.5 text-lg sm:text-xl' : 'px-3.5 py-1.5 text-xs sm:text-sm'} rounded-full font-extrabold" style="color:${tpl.bodyHex}">
        <span class="${large ? 'w-7 h-7' : 'w-5 h-5'} rounded-full bg-emerald-100 text-emerald-700 inline-flex items-center justify-center shrink-0">
          <svg class="${large ? 'w-4 h-4' : 'w-3 h-3'}" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
        </span>
        <span class="opacity-75">بەشداری:</span>
        <span class="font-black" style="color:${tpl.accentHex}">${escapeHtml(d.participations)}</span>
      </div>
    `);
  }
  if (d.showRank) {
    capsules.push(`
      <div class="cert-capsule inline-flex items-center gap-2 ${large ? 'px-5 py-2.5 text-lg sm:text-xl' : 'px-3.5 py-1.5 text-xs sm:text-sm'} rounded-full font-extrabold" style="color:${tpl.bodyHex}">
        <span class="${large ? 'w-7 h-7' : 'w-5 h-5'} rounded-full bg-slate-100 inline-flex items-center justify-center shrink-0" style="color:${tpl.accentHex}">
          <svg class="${large ? 'w-4 h-4' : 'w-3 h-3'}" fill="none" stroke="currentColor" stroke-width="2.3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 21h8m-4-4v4m-5-9a5 5 0 0010 0V5H7v7z"/></svg>
        </span>
        <span class="opacity-75">پلە:</span>
        <span class="font-black" style="color:${tpl.accentHex}">${escapeHtml(d.rank)}</span>
      </div>
    `);
  }

  const schoolLogoHtml = d.schoolLogo ? `
    <div class="absolute ${large ? 'top-6 right-8 w-16 h-16 sm:w-20 sm:h-20' : 'top-4 right-5 w-11 h-11 sm:w-13 sm:h-13'} z-20 rounded-2xl bg-white/95 p-1.5 shadow-sm border border-black/10 flex items-center justify-center">
      <img src="${d.schoolLogo}" alt="School Logo" class="w-full h-full object-contain" />
    </div>
  ` : '';

  return `
    <div class="modern-cert-outer ${tpl.outerCls} font-cert ${large ? 'w-full h-full flex flex-col' : ''}">
      <div class="modern-cert-inner ${large ? 'flex-1 min-h-0 w-full flex flex-col justify-between px-6 py-5 sm:px-14 sm:py-8' : 'px-5 py-6 sm:px-9 sm:py-7'} text-center">
        ${schoolLogoHtml}

        <!-- Subtle Modern Geometric Watermark Background -->
        <svg class="pointer-events-none select-none absolute inset-0 w-full h-full opacity-[0.07]" viewBox="0 0 900 560" preserveAspectRatio="xMidYMid slice" fill="none">
          <circle cx="450" cy="280" r="245" stroke="${tpl.accentHex}" stroke-width="1.5" stroke-dasharray="6 8" />
          <circle cx="450" cy="280" r="195" stroke="${tpl.ringStroke}" stroke-width="1.5" />
          <circle cx="450" cy="280" r="300" stroke="${tpl.ringStroke}" stroke-width="1" />
          <path d="M0 95 Q225 40 450 95 T900 95" stroke="${tpl.accentHex}" stroke-width="1.2" />
          <path d="M0 465 Q225 520 450 465 T900 465" stroke="${tpl.accentHex}" stroke-width="1.2" />
        </svg>

        <!-- Soft Modern Corner Brackets -->
        <div class="cert-bracket tr"></div>
        <div class="cert-bracket tl"></div>
        <div class="cert-bracket br"></div>
        <div class="cert-bracket bl"></div>

        <!-- Foreground Content -->
        <div class="relative z-10 flex flex-col items-center ${large ? 'flex-1 min-h-0 w-full justify-between' : ''}">
          <!-- Top Group: Medal + Class Tag + Title Badge -->
          <div class="flex flex-col items-center">
            <div class="relative flex items-center justify-center ${large ? 'mb-2 sm:mb-3' : 'mb-2.5'}">
              <div class="relative ${large ? 'w-16 h-16 sm:w-24 sm:h-24' : 'w-14 h-14'} rounded-full bg-gradient-to-br ${tpl.medalGrad} p-[3px] shadow-lg">
                <div class="w-full h-full rounded-full bg-gradient-to-b ${tpl.medalBg} flex items-center justify-center">
                  <svg class="${large ? 'w-9 h-9 sm:w-14 sm:h-14' : 'w-7 h-7'}" style="color:${tpl.medalIcon}" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.2l2.78 5.98 6.57.76-4.86 4.46 1.3 6.46L12 16.65l-5.79 3.21 1.3-6.46-4.86-4.46 6.57-.76L12 2.2z" />
                  </svg>
                </div>
              </div>
            </div>

            <div class="${large ? 'text-sm sm:text-lg mb-2' : 'text-[11px] sm:text-xs mb-2'} font-extrabold tracking-wide uppercase" style="color:${tpl.subHex}">
              بڕوانامەی ڕێزلێنان • ${escapeHtml(d.classTitle)}
            </div>

            <div class="inline-flex items-center gap-3 bg-gradient-to-l ${tpl.accentGrad} rounded-2xl border border-white/25 shadow-md ${large ? 'px-10 sm:px-14 py-2 sm:py-3 font-black' : 'px-7 py-1.5 text-xl sm:text-3xl mb-3.5 font-black'}" style="color:${tpl.accentText}; ${large ? 'font-size: clamp(1.6rem, 3.6vw, 3.4rem);' : ''}">
              <span class="w-2.5 h-2.5 rounded-full bg-[#FDE68A]"></span>
              <span data-no-i18n="1">${escapeHtml(d.title)}</span>
              <span class="w-2.5 h-2.5 rounded-full bg-[#FDE68A]"></span>
            </div>
          </div>

          <!-- Middle Group: Student Name + Appreciation + Capsules -->
          <div class="flex flex-col items-center justify-center w-full ${large ? 'my-auto py-2' : ''}">
            <div class="inline-flex flex-col items-center my-1 max-w-full">
              <div data-no-i18n="1" class="${large ? 'px-6 pb-2' : 'text-2xl sm:text-4xl px-4 pb-1.5'} font-black tracking-tight break-words leading-tight" style="color:${tpl.nameHex}; ${large ? 'font-size: clamp(2.1rem, 5.2vw, 4.75rem);' : ''}">
                ${escapeHtml(d.name)}
              </div>
              <div class="cert-name-underline w-full ${large ? 'min-w-[280px] sm:min-w-[420px]' : 'min-w-[170px]'}"></div>
            </div>

            <p data-no-i18n="1" class="${large ? 'mt-3 sm:mt-5 mb-4 sm:mb-6 max-w-4xl' : 'text-sm sm:text-base mt-3 mb-4 max-w-xl'} font-bold leading-relaxed" style="color:${tpl.bodyHex}; ${large ? 'font-size: clamp(1.05rem, 2vw, 1.75rem);' : ''}">
              ${escapeHtml(d.sentence)}
            </p>

            ${capsules.length > 0 ? `
              <div class="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 ${large ? 'mb-2' : 'mb-5'}">
                ${capsules.join('')}
              </div>
            ` : ''}
          </div>

          <!-- Modern Footer: Signature | Seal | Date -->
          <div class="w-full pt-3 sm:pt-4 border-t border-black/10 grid grid-cols-3 items-center gap-2 shrink-0">
            <div class="cert-footer-sig text-right">
              <div class="${large ? 'text-xs sm:text-base' : 'text-[10px] sm:text-xs'} font-bold" style="color:${tpl.subHex}">واژۆی مامۆستا</div>
              <div data-no-i18n="1" class="${large ? 'text-lg sm:text-2xl mt-0.5' : 'text-xs sm:text-base'} font-black" style="color:${tpl.nameHex}">${escapeHtml(d.signature)}</div>
            </div>

            <div class="flex justify-center">
              <div class="${large ? 'w-14 h-14 sm:w-16 sm:h-16' : 'w-10 h-10'} rounded-full border-2 border-dashed bg-white/90 flex items-center justify-center shadow-inner" style="border-color:${tpl.ringStroke}; color:${tpl.accentHex}">
                <svg class="${large ? 'w-7 h-7 sm:w-8 sm:h-8' : 'w-5 h-5'}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
            </div>

            <div class="cert-footer-date text-left">
              <div class="${large ? 'text-xs sm:text-base' : 'text-[10px] sm:text-xs'} font-bold" style="color:${tpl.subHex}">ڕێکەوت</div>
              <div data-no-i18n="1" class="${large ? 'text-lg sm:text-2xl mt-0.5' : 'text-xs sm:text-base'} font-black" style="color:${tpl.nameHex}" dir="ltr">${escapeHtml(d.date)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderStarCertificatePreview() {
  const el = document.getElementById('cert-live-preview');
  if (el) el.innerHTML = buildCertificateHtml(false);
}

/* =========================================================================
   11B. HIGH-RES NATIVE CANVAS IMAGE EXPORT (PNG / JPG — 1600x1131, OFFLINE)
========================================================================= */
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapCanvasLines(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const w of words) {
    const test = current ? current + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function loadImgAsync(src) {
  return new Promise(resolve => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function renderCertificateToCanvas(overrideData = null) {
  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch (_) {}
  }

  const d = getCurrentCertData(overrideData);
  const tpl = CERT_TEMPLATES[d.template] || CERT_TEMPLATES.classic;
  const isRtl = document.documentElement.dir !== 'ltr';

  const W = 1600;
  const H = 1131; // A4 Landscape ratio
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.direction = isRtl ? 'rtl' : 'ltr';

  // 1. Background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, tpl.canvasBg1);
  bg.addColorStop(1, tpl.canvasBg2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Outer Frame & Inner Accent Border
  roundRectPath(ctx, 36, 36, W - 72, H - 72, 42);
  ctx.lineWidth = 10;
  ctx.strokeStyle = tpl.canvasBorder;
  ctx.stroke();

  roundRectPath(ctx, 64, 64, W - 128, H - 128, 28);
  ctx.lineWidth = 4;
  ctx.strokeStyle = tpl.canvasInner;
  if (d.template === 'kids') ctx.setLineDash([14, 10]);
  ctx.stroke();
  ctx.setLineDash([]);

  // 3. Subtle geometric circles watermark
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = tpl.canvasBorder;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(W / 2, H / 2, 340, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = tpl.canvasInner;
  ctx.beginPath(); ctx.arc(W / 2, H / 2, 420, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  // 4. Optional School Logo in Top Corner
  if (d.schoolLogo) {
    const logoImg = await loadImgAsync(d.schoolLogo);
    if (logoImg) {
      const box = 132;
      const lx = isRtl ? (W - 104 - box) : 104;
      const ly = 96;
      roundRectPath(ctx, lx, ly, box, box, 24);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.stroke();
      const pad = 14;
      const scale = Math.min((box - pad * 2) / logoImg.width, (box - pad * 2) / logoImg.height);
      const dw = logoImg.width * scale;
      const dh = logoImg.height * scale;
      ctx.drawImage(logoImg, lx + (box - dw) / 2, ly + (box - dh) / 2, dw, dh);
    }
  }

  // 5. Top Star Medal Emblem
  const mx = W / 2, my = 185, mr = 64;
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, Math.PI * 2);
  ctx.fillStyle = tpl.canvasInner;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(mx, my, mr - 6, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  // 5-point Star
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 === 0 ? 36 : 16;
    const sx = mx + Math.cos(ang) * rad;
    const sy = my + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fillStyle = tpl.medalIcon;
  ctx.fill();

  // 6. Subtitle Class Tag
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = tpl.subHex;
  ctx.font = '800 28px "Noto Sans Arabic", "Inter", Tahoma, sans-serif';
  const subtitleTxt = t(`بڕوانامەی ڕێزلێنان • ${d.classTitle}`);
  ctx.fillText(subtitleTxt, W / 2, 286);

  // 7. Title Badge Pill
  ctx.font = '900 54px "Noto Sans Arabic", "Inter", Tahoma, sans-serif';
  const titleW = Math.min(W - 260, Math.max(460, ctx.measureText(d.title).width + 130));
  roundRectPath(ctx, (W - titleW) / 2, 324, titleW, 96, 26);
  ctx.fillStyle = tpl.canvasPillBg;
  ctx.fill();
  ctx.fillStyle = tpl.canvasPillTx;
  ctx.fillText(d.title, W / 2, 374);

  // 8. Prominent Student Name + Tapered Underline
  ctx.fillStyle = tpl.nameHex;
  ctx.font = '900 84px "Noto Sans Arabic", "Inter", Tahoma, sans-serif';
  ctx.fillText(d.name, W / 2, 520);

  const lineW = Math.min(820, Math.max(420, ctx.measureText(d.name).width + 120));
  const uGrad = ctx.createLinearGradient((W - lineW) / 2, 0, (W + lineW) / 2, 0);
  uGrad.addColorStop(0, 'rgba(0,0,0,0)');
  uGrad.addColorStop(0.2, tpl.canvasInner);
  uGrad.addColorStop(0.5, tpl.canvasBorder);
  uGrad.addColorStop(0.8, tpl.canvasInner);
  uGrad.addColorStop(1, 'rgba(0,0,0,0)');
  roundRectPath(ctx, (W - lineW) / 2, 578, lineW, 8, 4);
  ctx.fillStyle = uGrad;
  ctx.fill();

  // 9. Appreciation Statement (wrapped cleanly)
  ctx.fillStyle = tpl.bodyHex;
  ctx.font = '700 34px "Noto Sans Arabic", "Inter", Tahoma, sans-serif';
  const lines = wrapCanvasLines(ctx, d.sentence, W - 320).slice(0, 3);
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, W / 2, 650 + idx * 50);
  });

  // 10. Metric Capsules
  const capItems = [];
  if (d.showPoints) capItems.push(`${t('خاڵەکان:')} ${d.points}`);
  if (d.showParticipations) capItems.push(`${t('بەشداری:')} ${d.participations}`);
  if (d.showRank) capItems.push(`${t('پلە:')} ${d.rank}`);

  if (capItems.length > 0) {
    ctx.font = '800 28px "Noto Sans Arabic", "Inter", Tahoma, sans-serif';
    const gap = 24;
    const widths = capItems.map(txt => ctx.measureText(txt).width + 64);
    const totalW = widths.reduce((a, b) => a + b, 0) + gap * (capItems.length - 1);
    let curX = (W - totalW) / 2;
    const capY = 805;
    capItems.forEach((txt, idx) => {
      const cw = widths[idx];
      roundRectPath(ctx, curX, capY, cw, 60, 30);
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = tpl.canvasInner;
      ctx.stroke();
      ctx.fillStyle = tpl.accentHex;
      ctx.fillText(txt, curX + cw / 2, capY + 32);
      curX += cw + gap;
    });
  }

  // 11. Footer Line, Signature, Center Seal & Date
  ctx.beginPath();
  ctx.moveTo(120, 918);
  ctx.lineTo(W - 120, 918);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.stroke();

  // Center Seal
  ctx.beginPath();
  ctx.arc(W / 2, 988, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = tpl.canvasInner;
  ctx.setLineDash([7, 5]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = tpl.accentHex;
  ctx.font = '900 34px "Vazirmatn", sans-serif';
  ctx.fillText('✓', W / 2, 991);

  // Signature & Date (respecting RTL/LTR)
  const sigX = isRtl ? W - 140 : 140;
  const dateX = isRtl ? 140 : W - 140;

  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.fillStyle = tpl.subHex;
  ctx.font = '700 24px "Noto Sans Arabic", "Inter", Tahoma, sans-serif';
  ctx.fillText(t('واژۆی مامۆستا'), sigX, 962);
  ctx.fillStyle = tpl.nameHex;
  ctx.font = '900 34px "Noto Sans Arabic", "Inter", Tahoma, sans-serif';
  ctx.fillText(d.signature, sigX, 1008);

  ctx.textAlign = isRtl ? 'left' : 'right';
  ctx.fillStyle = tpl.subHex;
  ctx.font = '700 24px "Noto Sans Arabic", "Inter", Tahoma, sans-serif';
  ctx.fillText(t('ڕێکەوت'), dateX, 962);
  ctx.fillStyle = tpl.nameHex;
  ctx.font = '900 32px "Noto Sans Arabic", "Inter", Tahoma, sans-serif';
  ctx.fillText(d.date, dateX, 1008);

  return { canvas, studentName: d.name };
}

async function downloadCertificateImage(format = 'png', overrideData = null, silent = false) {
  const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const ext = format === 'jpeg' ? 'jpg' : 'png';
  const { canvas, studentName } = await renderCertificateToCanvas(overrideData);
  const dataUrl = canvas.toDataURL(mime, 0.95);
  const safeName = String(studentName || 'student').replace(/[\\/:*?"<>|]/g, '').trim() || 'student';
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `polakam-certificate-${safeName}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (!silent) showToast(`بڕوانامە بە فۆرماتی ${ext.toUpperCase()} دابەزێنرا ✓`);
}

/* =========================================================================
   11C. BATCH CERTIFICATES STUDIO (TOP 3 STUDENTS / WINNING GROUP)
========================================================================= */
let batchCertMode = 'top3'; // 'top3' | 'group'

function openBatchCertModal() {
  const modal = document.getElementById('cert-batch-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  setBatchCertMode('top3');
}

function closeBatchCertModal() {
  const modal = document.getElementById('cert-batch-modal');
  if (modal) modal.classList.add('hidden');
}

function setBatchCertMode(mode) {
  batchCertMode = mode === 'group' ? 'group' : 'top3';
  const topBtn = document.getElementById('batch-mode-top3');
  const grpBtn = document.getElementById('batch-mode-group');
  const grpSel = document.getElementById('batch-group-select');

  if (topBtn && grpBtn) {
    topBtn.className = batchCertMode === 'top3'
      ? 'smart-btn px-4 py-2 rounded-xl bg-calm-teal text-white font-black text-xs sm:text-sm'
      : 'smart-btn px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm';
    grpBtn.className = batchCertMode === 'group'
      ? 'smart-btn px-4 py-2 rounded-xl bg-calm-teal text-white font-black text-xs sm:text-sm'
      : 'smart-btn px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm';
  }

  if (grpSel) {
    const cls = getActiveClass();
    const groups = Array.isArray(cls.groups) ? cls.groups : [];
    if (batchCertMode === 'group' && groups.length > 0) {
      grpSel.innerHTML = groups.map((members, idx) => {
        const theme = GROUP_THEMES[idx % GROUP_THEMES.length];
        return `<option value="${idx}">${escapeHtml(t(theme.name))} (${members.length})</option>`;
      }).join('');
      grpSel.classList.remove('hidden');
    } else {
      grpSel.classList.add('hidden');
    }
  }

  renderBatchCertPreview();
}

function getBatchCertItems() {
  const cls = getActiveClass();
  if (!cls || !Array.isArray(cls.students) || cls.students.length === 0) return [];

  if (batchCertMode === 'top3') {
    const sorted = [...cls.students].sort((a, b) => (Number(b.points) || 0) - (Number(a.points) || 0));
    return sorted.slice(0, 3).map((stu, idx) => ({
      name: stu.name,
      points: String(stu.points || 0),
      participations: String(stu.participations || 0),
      rank: String(idx + 1)
    }));
  }

  const groups = Array.isArray(cls.groups) ? cls.groups : [];
  if (groups.length === 0) return [];
  const selIdx = Number(document.getElementById('batch-group-select')?.value) || 0;
  const members = groups[selIdx] || [];
  return members.map(name => {
    const stu = cls.students.find(s => s.name === name);
    return {
      name,
      points: String(stu ? (stu.points || 0) : 0),
      participations: String(stu ? (stu.participations || 0) : 0),
      rank: stu ? getStudentRank(cls, stu.id) : '١'
    };
  });
}

function renderBatchCertPreview() {
  const listEl = document.getElementById('batch-cert-list');
  if (!listEl) return;
  const items = getBatchCertItems();

  if (items.length === 0) {
    listEl.innerHTML = `
      <div class="col-span-full py-12 text-center text-sm font-bold text-calm-muted">
        ${batchCertMode === 'group'
          ? 'هێشتا گرووپەکان دروست نەکراون؛ سەرەتا لە بەشی «گرووپەکان» دابەشکردن ئەنجام بدە.'
          : 'هیچ قوتابییەک لەم پۆلەدا تۆمار نەکراوە.'}
      </div>
    `;
    return;
  }

  listEl.innerHTML = items.map((item, idx) => `
    <div class="space-y-2">
      <div class="flex items-center justify-between px-1">
        <span class="text-xs font-black text-calm-ink" data-no-i18n="1">${idx + 1}. ${escapeHtml(item.name)}</span>
        <button type="button" onclick="downloadSingleBatchItem(${idx});" class="smart-btn px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-black">⬇ PNG</button>
      </div>
      <div class="pointer-events-none select-none">${buildCertificateHtml(false, item)}</div>
    </div>
  `).join('');
}

async function downloadSingleBatchItem(idx) {
  const items = getBatchCertItems();
  if (!items[idx]) return;
  await downloadCertificateImage('png', items[idx], false);
}

async function downloadAllBatchCertificates() {
  const items = getBatchCertItems();
  if (items.length === 0) {
    showToast('هیچ بڕوانامەیەک بۆ داگرتن نییە');
    return;
  }
  showToast(`خەریکی داگرتنی ${items.length} بڕوانامەیە...`);
  for (let i = 0; i < items.length; i++) {
    await downloadCertificateImage('png', items[i], true);
    await new Promise(r => setTimeout(r, 320));
  }
  showToast(`${items.length} بڕوانامە بە سەرکەوتوویی دابەزێنران ✓`);
}

function printBatchCertificates() {
  const items = getBatchCertItems();
  if (items.length === 0) {
    showToast('هیچ بڕوانامەیەک بۆ چاپکردن نییە');
    return;
  }
  const area = document.getElementById('cert-batch-print-area');
  if (!area) return;
  area.innerHTML = items.map(item =>
    `<div class="batch-print-page">${buildCertificateHtml(true, item)}</div>`
  ).join('');
  area.classList.remove('hidden');
  document.body.classList.add('printing-batch-certs');

  const cleanup = () => {
    document.body.classList.remove('printing-batch-certs');
    area.classList.add('hidden');
    area.innerHTML = '';
  };
  window.addEventListener('afterprint', cleanup, { once: true });

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.print();
        setTimeout(cleanup, 1200);
      }, 180);
    });
  });
}

/* Lightweight celebratory confetti animation for fullscreen certificate */
let confettiRafId = null;

function launchCelebrationConfetti() {
  const canvas = document.getElementById('cert-confetti-canvas');
  if (!canvas) return;
  if (confettiRafId) cancelAnimationFrame(confettiRafId);

  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const palette = ['#FDE68A', '#F59E0B', '#2563EB', '#E11D48', '#10B981', '#FFFFFF', '#C89236'];
  const particles = Array.from({ length: 110 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height * 0.6,
    w: 6 + Math.random() * 7,
    h: 4 + Math.random() * 5,
    vx: (Math.random() - 0.5) * 3.2,
    vy: 2.2 + Math.random() * 4.2,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.2,
    color: palette[Math.floor(Math.random() * palette.length)],
    opacity: 0.95
  }));

  const start = performance.now();

  function tick(now) {
    const elapsed = now - start;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let alive = false;
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      if (elapsed > 2600) {
        p.opacity = Math.max(0, p.opacity - 0.018);
      }
      if (p.y < canvas.height + 30 && p.opacity > 0.02) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    }

    if (alive && elapsed < 5200) {
      confettiRafId = requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      confettiRafId = null;
    }
  }

  confettiRafId = requestAnimationFrame(tick);
}

let certTriggeredBrowserFs = false;

function openFullscreenCertificate() {
  playWinFanfare();
  const stage = document.getElementById('cert-fullscreen-stage');
  stage.classList.remove('animate-pop');
  stage.innerHTML = buildCertificateHtml(true);
  const overlay = document.getElementById('cert-fullscreen-overlay');
  overlay.classList.remove('hidden');
  overlay.classList.add('flex');

  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      certTriggeredBrowserFs = true;
      document.documentElement.requestFullscreen().catch(() => {
        certTriggeredBrowserFs = false;
      });
    } else {
      certTriggeredBrowserFs = false;
    }
  } catch (err) {
    certTriggeredBrowserFs = false;
  }

  requestAnimationFrame(() => launchCelebrationConfetti());
}

function closeFullscreenCertificate() {
  playUiClick('action');
  if (confettiRafId) {
    cancelAnimationFrame(confettiRafId);
    confettiRafId = null;
  }
  const overlay = document.getElementById('cert-fullscreen-overlay');
  overlay.classList.add('hidden');
  overlay.classList.remove('flex');

  if (certTriggeredBrowserFs && document.fullscreenElement && document.exitFullscreen) {
    certTriggeredBrowserFs = false;
    document.exitFullscreen().catch(() => {});
  }
}

function printCertificate() {
  playUiClick('action');
  const overlay = document.getElementById('cert-fullscreen-overlay');
  const stage = document.getElementById('cert-fullscreen-stage');
  const wasOpen = !overlay.classList.contains('hidden');

  stage.classList.remove('animate-pop');
  stage.innerHTML = buildCertificateHtml(true);

  if (!wasOpen) {
    overlay.classList.remove('hidden');
    overlay.classList.add('flex');
  }

  const restoreAfterPrint = () => {
    if (!wasOpen) {
      overlay.classList.add('hidden');
      overlay.classList.remove('flex');
    }
  };

  window.addEventListener('afterprint', restoreAfterPrint, { once: true });

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.print();
      }, 180);
    });
  });
}
