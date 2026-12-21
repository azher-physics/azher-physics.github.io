// يحفظ نسخة من الموقع على الهاتف ليعمل حتى دون إنترنت
const CACHE = 'phy12-v2';
const FILES = ["./", "index.html", "manifest.webmanifest", "firebase.js", "firebase-config.js", "icons/icon-192.png", "icons/icon-512.png", "img/u1-a00.png", "img/u1-a06.png", "img/u1-a10.png", "img/u1-a14.png", "img/u1-a15.png", "img/u1-a19.png", "img/u1-a23.png", "img/u1-a28.png", "img/u1-a30.png", "img/u1-q00.png", "img/u1-q06.png", "img/u1-q10.png", "img/u1-q14.png", "img/u1-q15.png", "img/u1-q19.png", "img/u1-q23.png", "img/u1-q28.png", "img/u1-q30.png"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// الشبكة أولًا (لتصل التحديثات فورًا)، والنسخة المحفوظة عند انقطاع الإنترنت
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname.includes('firestore') || u.hostname.includes('googleapis.com') && u.pathname.includes('identitytoolkit')) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok && (u.origin === location.origin || /cdnjs|gstatic|fonts\.googleapis/.test(u.hostname))) {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy));
    }
    return res;
  }).catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
