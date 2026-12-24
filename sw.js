// Zuerst aus dem Netz (immer neuste Fassung), ohne Internet aus dem Speicher
const LAGER = 'truhen-bonk';   // heisst absichtlich weiter wie früher: so ersetzt das Update die alte Fassung, statt daneben zu liegen
const DATEIEN = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maske-512.png', 'icon-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /version\.json$/.test(u.pathname)) return;
  const ausLager = () => caches.match(e.request, { ignoreSearch: true }).then(a => a || (e.request.mode === 'navigate' ? caches.match('./') : null)).then(a => a || Response.error());
  let ablage; const netz = fetch(e.request.url, { cache: 'no-cache' }).then(a => { if (a.ok) { const k = a.clone(); ablage = caches.open(LAGER).then(c => c.put(u.origin + u.pathname, k)); } return a; });
  e.waitUntil(netz.then(() => ablage).catch(() => {}));   // auch wenn schon aus dem Speicher gestartet wurde: das Update lädt fertig
  // Schlechtes Netz: nach 5 Sekunden aus dem Speicher starten
  const warten = new Promise(r => setTimeout(r, 5000)).then(ausLager).then(a => a.type === 'error' ? netz : a);
  e.respondWith(Promise.race([netz, warten]).then(a => a.ok ? a : ausLager().then(b => b.type === 'error' ? a : b)).catch(ausLager));
});
