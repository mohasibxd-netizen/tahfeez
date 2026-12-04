/* تِبيان v136 — © 2026 Moamen Hasib — جميع الحقوق محفوظة. يُمنع النسخ أو إعادة التوزيع دون إذن كتابي. */
const CACHE = 'tibyan-v136';
const FILES = ['./', 'index.html', 'student.html', 'student.webmanifest', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
  'fonts/Cairo-Bold.woff', 'fonts/Cairo-ExtraBold.woff',
  'fonts/Tajawal-Regular.woff', 'fonts/Tajawal-Medium.woff', 'fonts/Tajawal-Bold.woff', 'fonts/Tajawal-ExtraBold.woff',
  'fonts/Amiri-Bold.woff'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const h = new URL(e.request.url);
  if (h.origin !== location.origin && !/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(h.hostname)) return;
  // الصفحة الرئيسية: الشبكة أولًا عشان التحديثات تظهر فورًا، والكاش للعمل بدون إنترنت
  const isPage = e.request.mode === 'navigate' || h.pathname.endsWith('/') || h.pathname.endsWith('index.html');
  if (isPage) {
    e.respondWith(fetch(e.request).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request).then(res => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
