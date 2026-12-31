/* ===== Das Duell: Leitung zwischen zwei Geräten =====
   WebRTC über PeerJS (98_duell_peer.js). Der öffentliche Vermittler von PeerJS bringt die beiden nur zusammen, danach reden die Geräte direkt miteinander.
   Es gibt genau eine Art Nachricht: der ganze eigene Stand, mehrmals je Sekunde. Geht etwas verloren oder bricht die Leitung kurz ab, ist mit der nächsten alles wieder da.
   Was vom anderen kommt, ist fremd: duPruefe lässt nur bekannte Felder mit erlaubten Werten durch */
const DU_NETZ = { vor: 'cheststorm-duell-', takt: 150, still: 6000, neu: 3000, weg: 60000, opt: null };   // opt: eigener Vermittler (Tests)
const duNetz = { P: null, K: null, code: '', wirt: false, stand: 'aus', fehler: '', zuletzt: 0, versuch: 0, uhr: 0 };
const DU_ZEICHEN = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // ohne I, L, O, 0, 1
const duCodeNeu = () => { const a = new Uint32Array(6); crypto.getRandomValues(a); return [...a].map(n => DU_ZEICHEN[n % DU_ZEICHEN.length]).join(''); };
const duCodeRein = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
const duCodeGut = s => s.length === 6 && [...s].every(z => DU_ZEICHEN.includes(z));
const duDa = () => !!(duNetz.K && duNetz.K.open && Date.now() - duNetz.zuletzt < DU_NETZ.still) || du.bot;

function duNetzAn(code, wirt) { duNetzAus(); Object.assign(duNetz, { code, wirt, stand: 'sucht', fehler: '', zuletzt: 0, versuch: Date.now() }); duPeerAuf(); duNetz.uhr = setInterval(duTakt, DU_NETZ.takt); }
function duNetzAus() { clearInterval(duNetz.uhr); duNetz.uhr = 0; const P = duNetz.P; duNetz.P = duNetz.K = null; duNetz.stand = 'aus'; if (P) try { P.destroy(); } catch (e) { /* schon weg */ } }
function duPeerAuf() {
  const alt = duNetz.P; duNetz.P = null; if (alt) try { alt.destroy(); } catch (e) { /* schon weg */ }
  let Peer; try { Peer = duPeerLaden(); } catch (e) { console.warn('Duell: ', e); } if (!Peer || typeof RTCPeerConnection === 'undefined') { duFehler('Dieser Browser kann keine Verbindung aufbauen'); return; }
  const o = { debug: 0, ...(DU_NETZ.opt || {}) }, P = duNetz.P = duNetz.wirt ? new Peer(DU_NETZ.vor + duNetz.code, o) : new Peer(o), ich = () => duNetz.P === P;
  P.on('open', () => { if (!ich()) return; duNetz.fehler = ''; if (duNetz.wirt) { if (!duNetz.K) duNetz.stand = 'wartet'; } else duRuf(); duLobbyZeigen(); });
  P.on('connection', K => { if (!ich() || !duNetz.wirt) return K.close(); const da = duNetz.K && duNetz.K.open && Date.now() - duNetz.zuletzt < DU_NETZ.still, pid = K.metadata && K.metadata.pid; if (da && !(du.er && pid === du.er.pid)) { K.on('open', () => { K.send({ voll: 1 }); setTimeout(() => K.close(), 400); }); return; } duLeitung(K); });
  P.on('error', e => { if (!ich()) return; const t = e && e.type;
    if (t === 'unavailable-id' && duNetz.wirt && !du.er && !du.neuerCode) { du.neuerCode = true; duNetz.code = duCodeNeu(); duPeerAuf(); duLobbyZeigen(); return; }
    if (t === 'peer-unavailable') duFehler('Diesen Raum gibt es nicht (mehr). Stimmt der Code?'); else if (t === 'network' || t === 'server-error' || t === 'socket-error' || t === 'socket-closed') duFehler('Der Vermittler antwortet nicht. Ich versuche es weiter …'); else if (t === 'browser-incompatible') duFehler('Dieser Browser kann keine Verbindung aufbauen'); });
}
function duFehler(s) { duNetz.fehler = s; duLobbyZeigen(); }
function duRuf() { const P = duNetz.P; if (!P || P.destroyed || P.disconnected) return; duLeitung(P.connect(DU_NETZ.vor + duNetz.code, { reliable: true, serialization: 'json', metadata: { pid: duMerk().pid } })); }
function duLeitung(K) {
  const alt = duNetz.K; duNetz.K = K; if (alt && alt !== K) try { alt.close(); } catch (e) { /* schon weg */ }
  K.on('open', () => { if (duNetz.K !== K) return; duNetz.zuletzt = Date.now(); duNetz.stand = 'da'; duNetz.fehler = ''; duSende(); duLobbyZeigen(); });
  K.on('data', d => { if (duNetz.K !== K) return; if (d && d.voll) { duNetzAus(); duFehler('In diesem Raum sind schon zwei Spieler'); return; } const E = duPruefe(d); if (!E) return; duNetz.zuletzt = Date.now(); duNetz.stand = 'da'; duKommt(E); });
  K.on('close', () => { if (duNetz.K === K) { duNetz.K = null; duNetz.stand = 'weg'; duNetz.versuch = Date.now(); duLobbyZeigen(); } });
}
function duSende() { const K = duNetz.K; if (K && K.open) try { K.send(duStand()); } catch (e) { /* gleich nochmals */ } }
/* Läuft auch, wenn das Bild steht (Fenster offen): Uhr, Senden, neu verbinden */
function duTakt() {
  duUhr(); if (du.bot) { duBotTakt(); return; } const jetzt = Date.now(); if (duDa()) { duSende(); return; }
  if (duNetz.K && duNetz.K.open) duSende();   // vielleicht schläft nur der andere
  if (duNetz.stand === 'da') { duNetz.stand = 'weg'; duLobbyZeigen(); } if (jetzt - duNetz.versuch < DU_NETZ.neu) return; duNetz.versuch = jetzt; const P = duNetz.P;
  if (!P || P.destroyed) duPeerAuf(); else if (P.disconnected) { try { P.reconnect(); } catch (e) { duPeerAuf(); } } else if (!duNetz.wirt && P.open && !(duNetz.K && !duNetz.K.open && jetzt - (duNetz.K.duAb || (duNetz.K.duAb = jetzt)) < 9000)) duRuf();
}

/* ---------- Der eigene Stand und was vom anderen durchkommt ---------- */
function duStand() {
  const L = du.L, Z = L && L.merk.duell, F = du.fin, o = { v: DU.v, pid: duMerk().pid, name: duMerk().name, fig: duFigur(), nr: du.nr, bereit: !!du.bereit, ph: Z ? Z.ph : 'lobby', alter: Z ? Math.round((Date.now() - Z.ab) / 1000) : 0, auf: du.auf || 0 };
  if (Z) Object.assign(o, { x: Math.round(L.x), y: Math.round(L.y), stufe: L.stufe, raum: Z.geschafft, wo: Z.wo, hp: Math.round(100 * L.hp / L.hpMax), w: Z.meine || null, f: F ? { p: F.p, z: F.z, e: !!F.e, n: F.n } : null }); return o;
}
const duZahl = (v, a, b, sonst = a) => typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, v)) : sonst;
function duPruefe(d) {
  if (!d || typeof d !== 'object' || d.v !== DU.v || typeof d.pid !== 'string' || !/^[a-z0-9]{8,24}$/.test(d.pid) || d.pid === duMerk().pid) { if (d && typeof d === 'object' && typeof d.v === 'number' && d.v !== DU.v) duFehler('Ihr habt verschiedene Versionen. Bitte ladet beide das Spiel neu.'); return null; }
  const E = { pid: d.pid, name: duName(d.name), fig: typeof d.fig === 'string' && Object.prototype.hasOwnProperty.call(FIG, d.fig) && FIGUREN.includes(FIG[d.fig]) ? d.fig : ARENA_GRATIS[0], nr: Math.floor(duZahl(d.nr, 0, 1e6)), bereit: d.bereit === true, ph: ['lobby', 'halle', 'raum', 'bau', 'kampf', 'warten'].includes(d.ph) ? d.ph : 'lobby', alter: duZahl(d.alter, 0, 1e5), auf: Math.floor(duZahl(d.auf, 0, 1e6)), x: duZahl(d.x, 0, KARTE_GRUND, KARTE_GRUND / 2), y: duZahl(d.y, 0, KARTE_GRUND, KARTE_GRUND / 2), stufe: Math.floor(duZahl(d.stufe, 1, 999)), raum: Math.floor(duZahl(d.raum, 0, 999)), wo: Math.floor(duZahl(d.wo, -1, 7)), hp: Math.round(duZahl(d.hp, 0, 100)), w: null, f: null };
  if (d.w) E.w = duWellenPruefe(d.w); if (d.f && typeof d.f === 'object') E.f = { p: duZahl(d.f.p, 0, 1), z: Math.round(duZahl(d.f.z, 0, 1e7)), e: d.f.e === true, n: Math.floor(duZahl(d.f.n, 0, 3)) }; return E;
}
/* Drei Wellen [[Art, Anzahl], …]. Nur Gegner und Bosse, die es im Duell gibt, höchstens ein Boss und DU.voll Punkte je Welle */
function duWellenPruefe(w) {
  if (!Array.isArray(w) || w.length !== 3) return null;
  return w.map(l => { let p = 0, boss = false; const aus = []; for (const q of Array.isArray(l) ? l.slice(0, 40) : []) { if (!Array.isArray(q) || typeof q[0] !== 'string') continue; const D = duWare(q[0]); if (!D) continue; if (D.boss) { if (boss) continue; boss = true; aus.push([D.id, 1]); continue; } const n = Math.min(Math.floor(duZahl(q[1], 0, 200)), Math.floor((DU.voll - p) / D.p + 1e-6)); if (n > 0) { p += n * D.p; aus.push([D.id, n]); } } return aus; });
}
