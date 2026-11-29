// Service worker: caches the app shell only (never API data, so company data is not stored offline).
const CACHE = 'cc-shell-20261129163737';
const SHELL = ['./', 'index.html', 'css/app.css?v=20261129163737', 'js/app.js?v=20261129163737', 'js/api.js?v=20261129163737', 'js/ui.js?v=20261129163737', 'js/bs.js?v=20261129163737', 'js/config.js?v=20261129163737', 'js/pages.js?v=20261129163737', 'js/admin.js?v=20261129163737', 'manifest.webmanifest', 'icons/icon.svg', 'vendor/supabase.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // Supabase calls go straight to network
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request)));
});
