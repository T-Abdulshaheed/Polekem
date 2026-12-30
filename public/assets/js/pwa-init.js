/* =========================================================================
   12. EMBEDDED PWA MANIFEST & OFFICIAL APP ICON
========================================================================= */
let deferredInstallPrompt = null;


async function initPwaSupport() {
  const modalIcon = document.getElementById('pwa-modal-icon');
  if (modalIcon) modalIcon.src = './assets/icons/icon-512.png';

  // Register real Service Worker for Android Chrome & iOS Safari PWA installability
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (isStandalone) {
    const banner = document.getElementById('pwa-installed-banner');
    const label = document.getElementById('pwa-install-label');
    if (banner) banner.classList.remove('hidden');
    if (label) label.textContent = 'ئەپ دامەزراوە';
  }
}

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstallPrompt = e;
  document.getElementById('pwa-direct-install-btn').classList.remove('hidden');
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  document.getElementById('pwa-install-label').textContent = 'ئەپ دامەزراوە';
  document.getElementById('pwa-installed-banner').classList.remove('hidden');
  closePwaModal();
  showToast('پۆلەکەم وەک ئەپڵیکەیشن دامەزرا!');
});

function handleInstallClick() {
  if (deferredInstallPrompt) {
    triggerDeferredInstall();
    return;
  }
  document.getElementById('pwa-modal').classList.remove('hidden');
}

async function triggerDeferredInstall() {
  if (!deferredInstallPrompt) return;
  try {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    closePwaModal();
  } catch (err) {
    document.getElementById('pwa-modal').classList.remove('hidden');
  }
}

function closePwaModal() {
  document.getElementById('pwa-modal').classList.add('hidden');
}

/* =========================================================================
   13. UTILITIES, KEYBOARD SHORTCUTS & INITIALIZATION
========================================================================= */
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

document.getElementById('class-modal-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    submitClassModal();
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeClassModal();
    closeConfirmModal();
    closePwaModal();
    closeAuthModal();
    closeNavDrawer();
    closeLangMenus();
    if (typeof closeBatchCertModal === "function") closeBatchCertModal();
    if (typeof closeTimetableCellEditor === "function") closeTimetableCellEditor();
    if (typeof closeStudentProfileModal === "function") closeStudentProfileModal();
    if (!document.getElementById('cert-fullscreen-overlay').classList.contains('hidden')) {
      closeFullscreenCertificate();
    }
  }
});

window.addEventListener('resize', () => {
  if (appState.activeTab === 'wheel') {
    resizeAndDrawWheel();
  }
});

initAppI18n();

initPwaSupport();
window.startTeacherSession = function (uid) {
  loadState(uid);
  __suppressCloudSync=true;
  try {
  initNoiseSegments();

  updateOfflineIndicatorUI();
  updateSoundUI();
  updateFullscreenUI();
  updateTimerUI();
  refreshActiveClassViews();
  if (currentAppLang !== 'ckb') {
    syncCertDefaultsForLanguage('ckb', currentAppLang);
    renderStarCertificatePreview();
  }
  syncPostsVisibilityForLang(true);
  switchTab('home');
  translateSubtree(document.body);
  applyThemeMode(getSavedTheme(), false);
  if (typeof renderNotificationsCenter === 'function') renderNotificationsCenter();
  refreshLucideIcons();
  } finally { __suppressCloudSync=false; }
};


function updateOfflineIndicatorUI() {
  const pill = document.getElementById('offline-status-pill');
  if (!pill) return;
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  pill.classList.toggle('hidden', !isOffline);
  pill.classList.toggle('inline-flex', isOffline);
}

window.addEventListener('online', () => {
  updateOfflineIndicatorUI();
  if (typeof showToast === 'function') showToast('پەیوەندیی ئینتەرنێت گەڕایەوە ✓');
});

window.addEventListener('offline', () => {
  updateOfflineIndicatorUI();
  if (typeof showToast === 'function') showToast('ئینتەرنێت پچڕا — داتاکانت لەسەر ئامێرەکە پاشەکەوت دەکرێن');
});
