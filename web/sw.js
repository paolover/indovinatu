/* Rende il gioco utilizzabile senza rete. Se modificate i file, cambiate il numero di versione. */
const V = 'indovinatu-6';
const FILE = ['./', 'index.html', 'app.js', 'domande.js', 'domande-en.js', 'img/erba.webp', 'img/ghiaia.webp', 'img/atlante.webp', 'img/stella.webp', 'manifest.webmanifest', 'icone/icona-180.png', 'icone/icona-192.png', 'icone/icona-512.png', 'icone/icona-maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x.indexOf('indovinatu-') === 0).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || /\.apk$/.test(e.request.url)) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(n => {
    if (n.ok || n.type === 'opaque') { const c = n.clone(); e.waitUntil(caches.open(V).then(x => x.put(e.request, c))); }
    return n;
  })));
});
