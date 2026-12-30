const CACHE_NAME = 'polakam-pwa-v13.1';
const CORE_ASSETS = [
  './offline.html',
  './assets/js/board.js',
  './assets/js/vault.js',
  './assets/js/firebase-config.js',
  './assets/js/firebase-sync.js',
  './assets/js/safeguards.js',
  './app.html',
  './index.html',
  './arena.html',
  './manifest.webmanifest',
  './assets/css/app.css',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/js/tailwind-config.js',
  './assets/js/i18n.js',
  './assets/js/core.js',
  './assets/js/navigation.js',
  './assets/js/home-reports.js',
  './assets/js/classroom-tools.js',
  './assets/js/lesson-activities.js',
  './assets/js/star-certificate.js',
  './assets/js/teacher-toolkit.js',
  './assets/js/saas-modules.js',
  './assets/js/pwa-init.js'
];

const assetURLs = new Set(CORE_ASSETS.map(path => new URL(path,self.registration.scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(CORE_ASSETS)));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys
    .filter(k=>k.startsWith('polakam-pwa-') && k!==CACHE_NAME)
    .map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).catch(async()=> (await caches.open(CACHE_NAME)).match('./offline.html')));
  }else if(assetURLs.has(req.url)){
    event.respondWith(fetch(req).catch(async()=> (await (await caches.open(CACHE_NAME)).match(req))||Response.error()));
  }
});
