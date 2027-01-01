// Start immer sofort aus dem Speicher. Jede Fassung hat ihr eigenes sw.js (Kennung hier unten): Der Browser merkt das beim Öffnen und lädt die neue Fassung im Hintergrund
const BUILD = 'ca94a59b9bd4';
const LAGER = 'truhen-bonk';   // heisst absichtlich weiter wie früher: so ersetzt das Update die alte Fassung, statt daneben zu liegen
const DATEIEN = ['manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maske-512.png', 'icon-180.png'];
// Erst wenn alles da ist und die Seite wirklich zu dieser Kennung gehört, wird der Speicher ersetzt. Sonst bleibt die alte Fassung, und der Browser versucht es später nochmals
async function holen() {
  const stopp = new AbortController(), uhr = setTimeout(() => stopp.abort(), 240000);
  try {
    const hol = async d => { const a = await fetch(new Request(d, { cache: 'no-cache', signal: stopp.signal })); if (!a.ok) throw Error(d + ': ' + a.status); return a; };
    const seite = await (await hol('./')).text(); if (!seite.includes("const BUILD = '" + BUILD + "'") || !seite.trimEnd().endsWith('</html>')) throw Error('Seite passt noch nicht zu ' + BUILD);
    const rest = await Promise.all(DATEIEN.map(async d => { const a = await hol(d); return [d, new Response(await a.blob(), { headers: { 'content-type': a.headers.get('content-type') || '' } })]; }));
    const c = await caches.open(LAGER); for (const [d, a] of rest) await c.put(d, a);
    await c.put('./', new Response(seite, { headers: { 'content-type': 'text/html; charset=utf-8' } })); await c.put('fassung', new Response(BUILD));
  } finally { clearTimeout(uhr); }
}
self.addEventListener('install', e => e.waitUntil(holen().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), start = new URL('./', location).pathname;
  if (e.request.method !== 'GET' || u.origin !== location.origin || /(version\.json|sw\.js)$/.test(u.pathname)) return;
  const seite = e.request.mode === 'navigate' && (u.pathname === start || u.pathname === start + 'index.html');
  e.respondWith(caches.open(LAGER).then(c => c.match(seite ? './' : e.request, { ignoreSearch: true })).catch(() => null).then(a => a || fetch(e.request)));
});
