/* ===== Das Duell: online zu zweit =====
   Zehn Minuten rüsten sich beide in ihrer Halle: Türen führen in Räume mit Wellen, zu Eliten (Ausrüstung) und zum Wächter. Jeder besiegte Gegner kommt in den eigenen Vorrat (Z.beute) und kann genau so oft in die drei Wellen. Münzen machen nur einen selbst stärker.
   Danach stellt jeder drei Wellen für den anderen zusammen, und beide kämpfen gleichzeitig. Wer alle drei schafft (bei beiden: der Schnellere), gewinnt; sonst, wer weiter kam.
   Faire Bedingungen: Jede Figur spielt auf Level 20, alle bekommen +30 % XP (DU.xp). Die Ultra-Form gilt, wenn man sie wirklich freigeschaltet hat. Werkstatt, Team, Sterne und Begleiter zählen nicht.
   Die Uhr ist die echte Uhr: Kartenwahl und Pause halten sie nicht an. Leitung: 98_duell_netz.js. Eigener Speicher: truhen-bonk-duell */
const DU = { v: 2, xp: 1.3, zeit: 600, bau: 90, kampf: 240, voll: 60, raumMal: .62, geld: 5, bossGeld: 110, tod: .2, stark: [6, 9, 12], boss: 30, tuer: .55, frei: 14, link: 'duell' };
const du = { ich: null, er: null, bot: false, nr: 0, bereit: false, L: null, fin: null, auf: 0, fig: null, neuerCode: false, gezaehlt: 0, start: false };
const DU_MERK = 'truhen-bonk-duell';
const duName = s => typeof s === 'string' ? s.replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 12) : '';
let duStandDa = null; function duMerk() {
  if (duStandDa) return duStandDa; let o = null; try { o = JSON.parse(localStorage.getItem(DU_MERK)); } catch (e) { /* leer oder gesperrt */ } if (!o || typeof o !== 'object') o = {};
  const z = v => Math.max(0, Math.floor(Number(v) || 0)), f = {}; if (o.freunde && typeof o.freunde === 'object') for (const k of Object.keys(o.freunde).slice(-60)) if (/^[a-z0-9]{8,24}$/.test(k)) { const q = o.freunde[k] || {}; f[k] = { s: z(q.s), n: z(q.n), u: z(q.u), name: duName(q.name) }; }
  return duStandDa = { pid: typeof o.pid === 'string' && /^[a-z0-9]{8,24}$/.test(o.pid) ? o.pid : [...crypto.getRandomValues(new Uint8Array(12))].map(b => (b % 36).toString(36)).join(''), name: duName(o.name), s: z(o.s), n: z(o.n), u: z(o.u), freunde: f };
}
const duMerken = () => { try { localStorage.setItem(DU_MERK, JSON.stringify(duMerk())); } catch (e) { /* gesperrt */ } };
const duErName = () => du.bot ? TX('Übungsgegner') : du.er && du.er.name || TX('Freund');
const duFigur = () => { const da = arenaKannWaehlen(); return du.fig && da.some(f => f.id === du.fig) ? du.fig : da.some(f => f.id === arenaFigurId()) ? arenaFigurId() : da[0].id; };
const duAn = L => !!(L && L === lauf && L.welt && L.welt.duell && L.merk.duell);
const duMin = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

/* ---------- Türen und Ware ---------- */
const duArten = i => { const W = ARENA_WELTEN[i % ARENA_WELTEN.length], l = (W.gegner || ['schloss', 'schluessel', 'helm', 'schwarm', 'werfer', 'wache', 'bombe']).filter(k => ARENA_ARTEN[k] && !ARENA_KEIN_GAST.includes(k) && ARENA_ARTEN[k].p > 0); return l.sort((a, b) => ARENA_ARTEN[a].p - ARENA_ARTEN[b].p); };
const duElite = i => { const e = ARENA_WELTEN[i % ARENA_WELTEN.length].elite; return e && ARENA_ARTEN[e] && !ARENA_KEIN_GAST.includes(e) ? e : 'elite'; };
let duTuerenDa = null; function duTueren() {   // sechs Räume mit Wellen, oben die Waffenschmiede, unten der Wächter
  if (duTuerenDa) return duTuerenDa; const m = KARTE_GRUND / 2, f = ['#ff8a2c', '#5fb4cc', '#8fdc6a', '#ffd23f', '#b98cff', '#ff7ab0'], ort = [[-1, -.62], [1, -.62], [-1, 0], [1, 0], [-1, .62], [1, .62]];
  return duTuerenDa = [...ort.map(([a, b], i) => { const W = ARENA_WELTEN[i % ARENA_WELTEN.length]; return { nr: i, art: 'wellen', welt: i % ARENA_WELTEN.length, name: W.name, f: W.farbe || f[i], x: m + a * 215, y: m + b * 330 }; }), { nr: 6, art: 'elite', welt: 0, name: 'Waffenschmiede', f: '#ffd23f', x: m, y: m - 270 }, { nr: 7, art: 'boss', welt: 0, name: 'Wächter', f: '#ff4a5e', x: m, y: m + 280 }];
}
/* Was in die letzten Wellen kann: { id, name, p (Punkte), n (Stück je Tipp), boss } */
let duWareDa = null; function duWaren() {
  if (duWareDa) return duWareDa; const M = duWareDa = new Map(), name = { schloss: 'Schloss', schluessel: 'Schlüssel', schleim: 'Schleim', kiste: 'Kiste', helm: 'Helm', schwarm: 'Schwarm', werfer: 'Werfer', wache: 'Wache', feder: 'Feder', laterne: 'Laterne', bombe: 'Bombe', elite: 'Mimik-Fürst', mineKaefer: 'Kohlekäfer', mineKumpel: 'Grubenkumpel', mineMaul: 'Maulwurf', mineOfen: 'Ofenkopf', mineBrocken: 'Steinbrocken', mineElite: 'Bohrkönig', wokCrevette: 'Crevette', wokTeig: 'Teigtasche', wokKugel: 'Kugelfisch', wokKrabbe: 'Krabbe', mo_irr: 'Irrlicht', mo_kroete: 'Moorkröte', mo_gucker: 'Moorgucker', mo_pilz: 'Pilzhut', vu_kaefer: 'Glutkäfer', vu_bock: 'Aschenbock', vu_huhn: 'Feuerhuhn', vu_splitter: 'Kristallauge', vu_golem: 'Lavagolem', vu_elite: 'Vulkanriese', r4stecker: 'Steckerling', r4anzug: 'Schutzanzug', r4spule: 'Spulenturm', r4magnet: 'Magnetmaul', r4fass: 'Giftfass', r4kern: 'Reaktorkern', z5motte: 'Zeitmotte', z5uhr: 'Sanduhr', z5mond: 'Mondgesicht', z5gestern: 'Schatten von gestern', z5saeule: 'Zeitsäule' };
  for (let i = 0; i < 6; i++) for (const id of ['helm', ...duArten(i), duElite(i)]) if (!M.has(id)) { const A = ARENA_ARTEN[id], e = arenaIstElite(id), n = e ? 1 : Math.max(1, Math.round(4 / A.p)); M.set(id, { id, name: (ARENA_NEUGEGNER[id] || {}).name || name[id] || id, p: A.p, n, elite: e }); }
  RUSH_FOLGE.slice(0, 12).forEach(id => { const D = ARENA_BOSSE.find(q => q.id === id); if (D) M.set(id, { id, name: D.name.replace('!', ''), p: DU.boss, n: 1, boss: true, D }); }); return M;
}
const duWare = id => duWaren().get(id) || null;
const duRest = (beute, plan, id) => (beute[id] || 0) - plan.reduce((a, l) => a + l.reduce((b, q) => b + (q[0] === id ? q[1] : 0), 0), 0);   // so viele sind noch übrig
function duBesiegt(L, id) { const Z = L.merk.duell; if (Z.ph !== 'raum' || !duWare(id)) return; if (!Z.beute[id] && Z.R) Z.R.neu.push(TX(duWare(id).name)); Z.beute[id] = (Z.beute[id] || 0) + 1; }

/* ---------- Welt ---------- */
const DUELL = {
  id: 'duell', duell: true, name: 'Das Duell', spruch: 'Online zu zweit. 10 Minuten rüsten, dann kämpft jeder gegen die 3 Wellen des anderen', farbe: '#5cffe0', gegner: ['helm', 'schwarm'], elite: 'elite', nr: 0, get mal() { return ARENA_WELTEN[0].mal; }, get wellen() { return ARENA_WELTEN[0].wellen; }, get endlos() { return ARENA_ENDLOS; },
  bild: () => duBild(), boden: () => duHallenBoden(),
  dinge(L) { L.merk.duell = { ph: 'halle', ab: Date.now(), bis: Date.now() + DU.zeit * 1000, wo: -1, geschafft: 0, weg: 0, kauf: {}, tote: 0, beute: {}, bossBild: {}, boss: RUSH_FOLGE[Math.floor(Math.random() * 3)], drin: null, seit: 0, sperre: null, R: null, meine: null, tot: false, sag: 0 }; L.atem = 1e9; L.segen.xp *= DU.xp; L.x = L.kx = KARTE_GRUND / 2; L.y = L.ky = KARTE_GRUND / 2 + 80; L.unverw = 3; },
  dingeSchritt(L, dt) { if (duAn(L)) duSchritt(L, dt); }, dingeMale(x, L, X, Y, t) { if (duAn(L)) duMale(x, L, X, Y, t); }
};
const DU_SCHMIEDE = { id: 'duSchmiede', name: 'Waffenschmiede', boden: () => duSchmiedeBoden() };
function duLeer(L) { for (const g of L.geg) g.tot = true; L.geg = []; L.kugeln = []; L.warn = []; L.zonen = []; L.feuer = []; L.boss = null; L.bossIntro = null; L.wrack = null; L.W = null; L.atem = 1e9; if (L.truhe) { L.truhe = null; L.offen++; } if (L.beute && L.beute.kisten) { L.offen += L.beute.kisten.length; L.beute.kisten = []; } for (const m of L.muenzen) if (!m.zu) { m.zu = true; m.ab = m.t; } if (typeof orbSaugen === 'function') orbSaugen(L); L.traenke = []; L.lupe = L.halt = 0; }
const duGeld = L => Math.max(0, Math.floor(L.pot - L.merk.duell.weg));
const duZahlen = (L, n) => { if (duGeld(L) < n) return false; L.merk.duell.weg += n; piep(880, .08); return true; };

function duHalle(L, tot) {
  const Z = L.merk.duell, T = duTueren()[Z.wo], m = KARTE_GRUND / 2; duLeer(L); Z.ph = 'halle'; Z.R = null; Z.wo = -1; Z.sperre = T || null; Z.seit = 0; L.unverw = 2; L.vx = L.vy = 0;
  if (T && !tot) { L.x = m + (T.x - m) * .62; L.y = m + (T.y - m) * .62; } else { L.x = m; L.y = m + 80; } L.kx = L.x; L.ky = L.y; arenaRingAn(L, L.x, L.y - 8, 10, 90, '#5cffe0', 5, .4);
  if (tot) { const n = Math.floor(duGeld(L) * DU.tod); Z.weg += n; Z.tote++; L.hp = Math.max(1, Math.round(L.hpMax * .5)); arenaRuf(L, 'Zurück in die Halle', '#ff8574', 26, 2, n ? '−' + n + TX(' Münzen') : ''); }
}
function duRein(L, T) {
  const Z = L.merk.duell; if (T.art === 'boss' && Z.geschafft < 3) { if (Date.now() - Z.sag > 2500) { Z.sag = Date.now(); arenaRuf(L, 'Noch verschlossen', '#ff9aa4', 24, 1.8, 'Schaff zuerst 3 Räume'); arenaTon('klonk'); } return; }
  duLeer(L); Z.ph = 'raum'; Z.wo = T.nr; L.x = L.kx = KARTE_GRUND / 2; L.y = L.ky = KARTE_GRUND / 2 + 150; L.vx = L.vy = 0; L.unverw = 1.5; duRaum(L);
}
/* Ein Raum: Punkte wie die passende Welle, etwas knapper, dafür dichter hintereinander */
function duRaum(L) {
  const Z = L.merk.duell, T = duTueren()[Z.wo], n = L.welle = Math.min(16, 1 + Z.geschafft), R = Z.R = { t: 0, rest: 0, haben: 0, offen: 0, arten: [], eliten: 0, boss: null, fertig: false, neu: [] }; L.stat.welle = n; L.hpK = L.auaK = 1; L.klein = L.misch = null; L.W = null;
  const p = arenaWelleVon(n, ARENA_WELTEN[0]).p * ARENA_HART.dichte * DU.raumMal; arenaTon('welle'); arenaBei(L, 'welle', n);
  if (T.art === 'boss') { R.boss = ARENA_BOSSE.find(D => D.id === Z.boss); arenaBossHer(L, R.boss); return; }
  R.arten = duArten(T.art === 'elite' ? Z.geschafft : T.welt); R.arten = R.arten.slice(0, Math.min(R.arten.length, 2 + Math.ceil(n / 2))); R.rest = T.art === 'elite' ? p * .4 : p; R.eliten = T.art === 'elite' ? 1 + (n > 5 ? 1 : 0) + (n > 10 ? 1 : 0) : 0; R.elite = duElite(Z.geschafft); R.tempo = R.rest / 11; R.haben = R.rest * .3;
  arenaRuf(L, TX(T.name), T.f, 28, 1.6, T.art === 'elite' ? 'Eliten tragen Ausrüstung' : TX('Raum ') + n);
}
function duHer(L, art, p) { if (L.geg.length >= (arenaSpar ? 50 : 70)) return null; const o = arenaOrt(L), g = arenaGegner(L, art, o[0], o[1], 0); g.wert = ARENA_ARTEN[art].p * DU.geld; g.duP = p; return g; }
function duSchritt(L, dt) {
  L.topf = 0;   // der Münztopf des Kerns wächst mit der Zeit, hier zahlt nur DU.geld
  const Z = L.merk.duell; if (Z.tot) { Z.tot = false; if (Z.ph === 'kampf') duRaus(L); else if (Z.ph === 'raum' || Z.ph === 'halle') duHalle(L, true); return; }
  if (Z.ph === 'halle') {
    if (L.hp < L.hpMax && (Z.heil = (Z.heil || 0) + dt) > .5) { Z.heil = 0; arenaHeilHp(L, L.hpMax * .02, true); }
    const m = KARTE_GRUND / 2, T = [...duTueren(), { nr: -2, x: m, y: m - 26 }].find(T => Math.hypot(T.x - L.x, (T.y - L.y) * 1.2) < 30) || null; if (Z.sperre && T !== Z.sperre) { if (!T || T.nr !== Z.sperre.nr) Z.sperre = null; }
    if (!T || Z.sperre && Z.sperre.nr === T.nr) { Z.drin = null; Z.seit = 0; } else if (!Z.drin || Z.drin.nr !== T.nr) { Z.drin = T; Z.seit = 0; } else if ((Z.seit += dt) > DU.tuer) { Z.seit = 0; Z.drin = null; Z.sperre = T; if (T.nr === -2) duLaden(L); else duRein(L, T); }
  } else if (Z.ph === 'raum') duRaumSchritt(L, dt); else if (Z.ph === 'kampf') duKampfSchritt(L, dt);
}
const duAusgang = [KARTE_GRUND / 2 - 70, KARTE_GRUND / 2 + 250], duWeiter = [KARTE_GRUND / 2 + 70, KARTE_GRUND / 2 + 250];
function duRaumSchritt(L, dt) {
  const Z = L.merk.duell, R = Z.R, T = duTueren()[Z.wo]; if (!R) return; R.t += dt;
  if (!R.fertig && !R.boss) {
    if (R.rest > 0) { R.haben = Math.min(14, R.haben + R.tempo * dt * (L.geg.length < 6 ? 2.2 : 1)); for (let i = 0; i < 6 && R.haben > 0 && R.rest > 0; i++) { const g = duHer(L, arenaLos(R.arten), 0); if (!g) break; R.haben -= g.p; R.rest -= g.p; } }
    if (R.eliten > 0 && R.t > 2.5 && !L.geg.some(g => g.elite && !g.tot)) { R.eliten--; if (duHer(L, R.elite, 0)) arenaTon('warn'); }
    if (R.rest <= 0 && !R.eliten && !L.geg.some(g => !g.tot && g.p > 0)) duRaumFertig(L);
  }
  const wer = R.fertig && T.art !== 'boss' && Math.hypot(duWeiter[0] - L.x, duWeiter[1] - L.y) < 28 ? 'weiter' : Math.hypot(duAusgang[0] - L.x, duAusgang[1] - L.y) < 28 ? 'raus' : null;
  if (!wer || L.truhe || L.beute && L.beute.kisten.length && R.fertig) Z.seit = 0; else if (Z.drin !== wer) Z.seit = 0; else if ((Z.seit += dt) > (wer === 'raus' && !R.fertig ? 1.3 : DU.tuer)) { Z.seit = 0; if (wer === 'raus') duHalle(L); else duRaum(L); } Z.drin = wer;
  if (R.fertig) for (const K of [L.truhe, ...(L.beute ? L.beute.kisten : [])]) if (K && !K.hoch && K.t > 1.1) { const a = L.x - K.x, b = L.y - K.y, d = Math.hypot(a, b) || 1, v = Math.min(d, 330 * dt); K.x += a / d * v; K.y += b / d * v; }
}
function duRaumFertig(L) {
  const Z = L.merk.duell, R = Z.R, neu = R.neu; R.fertig = true; Z.geschafft++;
  if (R.boss) { const l = RUSH_FOLGE.slice(0, 12).filter(k => duWare(k)); Z.boss = l[(l.indexOf(Z.boss) + 1 + Math.floor(Math.random() * 2)) % l.length]; }
  for (const m of L.muenzen) if (!m.zu) { m.zu = true; m.ab = m.t; } arenaHeilHp(L, L.hpMax * .12); arenaTon('geschafft'); arenaRuf(L, 'Raum geschafft!', '#7ce06a', 28, 2.2, neu.length ? TX('Neu für deine Wellen: ') + neu.slice(0, 3).join(', ') : '');
}

/* ---------- Die Uhr: läuft auch bei offenen Fenstern ---------- */
function duUhr() {
  const L = du.L; if (!L || lauf !== L || !L.merk.duell || L.ende) return; const Z = L.merk.duell, jetzt = Date.now(), E = du.er;
  if ((Z.ph === 'halle' || Z.ph === 'raum') && jetzt >= Z.bis) duBauen(L);
  else if (Z.ph === 'bau') { if (!Z.meine && jetzt >= Z.bis) duBauFertig(L); if (Z.meine && E && E.nr === du.nr && E.w) duKampf(L, E.w); }
  else if (Z.ph === 'kampf' && jetzt >= Z.bis) duRaus(L, true);
  if (E && E.auf === du.nr && du.nr) return duSchluss(L, 'sieg', 'auf');
  const F = du.fin, G = E && E.nr === du.nr ? E.f : null; if (F && Z.ph === 'kampf') { F.z = jetzt - Z.los; }
  if (F && G) {   // entschieden, sobald einer fertig ist und der andere ihn überholt hat oder nicht mehr einholen kann
    if (!F.e && G.e && (G.p < 1 ? F.p > G.p : F.z > G.z)) { F.e = true; if (G.p >= 1) F.z = Math.max(F.z, G.z + 1); } if (F.e && G.e) { const w = duVergleich(F, G); return duSchluss(L, w > 0 ? 'sieg' : w < 0 ? 'nieder' : 'gleich'); }
  }
  if (!du.bot && !duDa()) { if (!Z.fort) Z.fort = jetzt; if (jetzt - Z.fort > DU_NETZ.weg) duSchluss(L, 'weg'); } else if (!du.bot && E && (E.ph === 'lobby' || E.nr !== du.nr) && jetzt - Z.ab > 9000) { if (!Z.fort) Z.fort = jetzt; if (jetzt - Z.fort > 6000) duSchluss(L, 'weg'); } else Z.fort = 0;
}
const duVergleich = (a, b) => a.p >= 1 && b.p >= 1 ? Math.sign(b.z - a.z) : Math.abs(a.p - b.p) < .001 ? 0 : Math.sign(a.p - b.p);   // beide Geräte rechnen mit denselben Zahlen

/* ---------- Drei Wellen bauen ---------- */
function duKartenAuf(L) { L.gottWahl = L.grossWahl = L.paktWahl = null; for (let i = 0; i < 30 && (L.wahl || L.offen > 0); i++) { if (!L.wahl) { L.offen--; if (!arenaKartenZiehen(L, 'level')) continue; } if (L.wahl.fest < 0) arenaNehmen(L, arenaAutoWahl(L)); if (L.wahl && L.wahl.fest >= 0) arenaKarteWirkt(L); else L.wahl = null; } L.offen = 0; }
function duBauen(L) { const Z = L.merk.duell; duFensterZu(); duHalle(L); for (const m of L.muenzen) { L.pot += m.w; m.weg = true; } L.muenzen = []; duKartenAuf(L); Z.ph = 'bau'; Z.bis = Date.now() + DU.bau * 1000; Z.plan = [[], [], []]; Z.welle = 0; Z.meine = null; arenaTon('boss'); duBauFenster(L); }
function duBauFertig(L) { const Z = L.merk.duell; if (Z.meine) return; Z.meine = duWellenPruefe(Z.plan.map(l => [['helm', DU.frei], ...l])) || [[['helm', DU.frei]], [['helm', DU.frei]], [['helm', DU.frei]]]; duSende(); duBauFensterZeigen(L); }

/* ---------- Der Endkampf ---------- */
function duKampf(L, w) {
  const Z = L.merk.duell; duFensterZu(); duLeer(L); duKartenAuf(L); Z.ph = 'kampf'; Z.los = Date.now(); Z.bis = Z.los + DU.kampf * 1000; L.x = L.kx = L.y = L.ky = KARTE_GRUND / 2; L.hp = L.hpZeig = L.hpMax; L.schild = L.schildMax; L.unverw = 3; L.ohneKarten = true; L.pause = false; L.frisch = true;
  Z.K = { w, nr: -1, liste: [], pause: 2, alle: w.reduce((a, l) => a + l.reduce((b, [id, n]) => b + duWare(id).p * n, 0), 0), tot: 0 }; du.fin = { p: 0, z: 0, e: false, n: 0 }; arenaRuf(L, 'Endkampf!', '#ff5a4a', 34, 2, TX('Drei Wellen von ') + duErName());
}
function duKampfSchritt(L, dt) {
  const Z = L.merk.duell, K = Z.K, F = du.fin; L.offen = 0; L.truhe = null; if (L.beute) L.beute.kisten = []; if (F.e) return;
  if (K.pause > 0) { if ((K.pause -= dt) > 0) return; if (++K.nr > 2) return; L.welle = DU.stark[K.nr]; L.hpK = L.auaK = 1; const l = K.w[K.nr], B = l.find(q => duWare(q[0]).boss); K.liste = arenaMischeln(l.filter(q => !duWare(q[0]).boss).flatMap(([id, n]) => Array(n).fill(id))); K.tempo = K.liste.length / 13; K.haben = K.liste.length * .25; K.boss = !!B; arenaTon('welle'); arenaBei(L, 'welle', L.welle); arenaRuf(L, TX('Welle ') + (K.nr + 1) + ' / 3', '#ffffff', 32, 1.6); if (B) arenaBossHer(L, duWare(B[0]).D); return; }
  K.haben += K.tempo * dt * (L.geg.length < 6 ? 2 : 1); while (K.haben >= 1 && K.liste.length) { if (!duHer(L, K.liste[K.liste.length - 1], duWare(K.liste[K.liste.length - 1]).p)) break; K.liste.pop(); K.haben--; } K.haben = Math.min(K.haben, 8);
  if (!K.liste.length && !K.boss && !L.geg.some(g => !g.tot && g.duP)) { F.n = K.nr + 1; if (K.nr >= 2) { F.p = 1; F.z = Date.now() - Z.los; F.e = true; Z.ph = 'warten'; duLeer(L); L.offen = 0; L.unverw = 1e9; arenaTon('sieg'); arenaRuf(L, 'Alle 3 Wellen geschafft!', '#ffd23f', 28, 3); duSende(); return; } K.pause = 2.2; arenaHeilHp(L, L.hpMax * .25); arenaTon('geschafft'); }
}
const duPunkt = (L, p) => { const Z = L.merk.duell, F = du.fin; if (!Z.K || !F || F.e || !p) return; Z.K.tot += p; F.p = Math.min(.999, Z.K.tot / Z.K.alle); };
function duRaus(L, zeit) { const Z = L.merk.duell, F = du.fin; Z.ph = 'warten'; F.z = Date.now() - Z.los; F.e = true; duLeer(L); L.offen = 0; L.unverw = 1e9; L.hp = Math.max(1, L.hp); arenaRuf(L, zeit ? 'Zeit um!' : 'Umgehauen!', '#ff8574', 30, 2.5, TX('Geschafft: ') + Math.round(F.p * 100) + ' %'); duSende(); }

/* ---------- Schluss ---------- */
function duSchluss(L, wie, warum = '') {
  if (L.ende) return; duFensterZu(); const Z = L.merk.duell, E = du.er, M = duMerk(), zaehlt = !du.bot && E && wie !== 'weg' && du.gezaehlt !== du.nr; if (zaehlt) { du.gezaehlt = du.nr; const k = wie === 'sieg' ? 's' : wie === 'nieder' ? 'n' : 'u', f = M.freunde[E.pid] || (M.freunde[E.pid] = { s: 0, n: 0, u: 0, name: '' }); f[k]++; f.name = E.name; M[k]++; duMerken(); }
  du.erg = { wie, warum, ich: du.fin ? { ...du.fin } : null, er: E && E.f ? { ...E.f } : null, stufe: L.stufe, raum: Z.geschafft, bot: du.bot }; duSende(); duLeer(L); L.offen = 0; L.wahl = L.paktWahl = L.gottWahl = L.grossWahl = null; L.pause = false; L.frisch = true; L.unverw = 1e9; L.ende = wie === 'sieg' ? 'sieg' : 'raus'; L.endeT = 1.8; arenaTon(wie === 'nieder' ? 'aus' : 'sieg');
  arenaRuf(L, wie === 'sieg' ? 'Gewonnen!' : wie === 'nieder' ? 'Verloren' : wie === 'gleich' ? 'Unentschieden' : 'Verbindung verloren', wie === 'sieg' ? '#ffd23f' : wie === 'nieder' ? '#ff8574' : '#ffffff', 36, 1.8);
}

/* ---------- Start: Lobby, Partie, neue Partie ---------- */
function duKommt(E) {
  const vor = du.er; if (E.x !== undefined && vor) { E.zx = vor.zx; E.zy = vor.zy; } du.er = E; const L = du.L;
  if (!L && !lauf) {
    if (duNetz.wirt) { if (du.bereit && E.bereit && E.ph === 'lobby' && E.nr === du.nr) { du.nr++; duStart(); } }
    else if (E.nr !== du.nr) { if (E.ph !== 'lobby' && E.nr > du.nr && E.alter < 9 && du.bereit) { du.nr = E.nr; duStart(); } else if (E.ph === 'lobby') du.nr = E.nr; }
  }
  const s = [E.name, E.fig, E.bereit, E.ph, E.nr].join('|'); if (s !== du.erKey) { du.erKey = s; duLobbyZeigen(); }
}
function duStart() {
  if (lauf || !$('cSpiel')) return; duFensterZu(); du.bereit = false; du.auf = 0; du.fin = null; du.erg = null; if (du.er) { du.er.f = du.er.w = null; }
  if (ansicht !== 'spielen') zeige('spielen'); const A = S.arena, vor = { team: A.team, rest: A.rest }, figur = arenaFigurId, kurz = schnell, wahl = arenaWeltWahl, id = duFigur(), W = Object.create(DUELL), wirkt = figWirkt, bonus = figurBonus, form = { [id]: figLevel(id) >= ULTRA_AB && ultraAn(id) }, ausbau = arenaAusbauWerte, pet = S.begleiter;
  try { delete A.rest; A.team = []; S.begleiter = 'aus'; schnell = false; arenaFigurId = () => id; arenaWeltWahl = () => W; figWirkt = i => wirkt(i, figPlatz(i)); figurBonus = i => ({ ...bonus(i), level: 0, sterne: 0, summe: 0 }); arenaAusbauWerte = () => ({ angriff: 1, hp: 1, krit: 0, flaeche: 1, nachladen: 1, tempo: 1, neuwurf: 0, glueck: 1 }); ultraMitForm(form, () => arenaStart()); }
  finally { arenaFigurId = figur; schnell = kurz; arenaWeltWahl = wahl; figWirkt = wirkt; figurBonus = bonus; arenaAusbauWerte = ausbau; S.begleiter = pet; A.team = vor.team; if (vor.rest) A.rest = vor.rest; }
  const L = du.L = lauf; if (!L) return; L.figMal = ARENA_FIGFEIN[id] || 1; arenaRuf(L, 'Das Duell beginnt!', '#5cffe0', 30, 2.6, 'Stell dich in eine Tür'); if (du.bot) duBotNeu(); duSende();
}
function duAufgeben(L) { if (du.nr) du.auf = du.nr; duSchluss(L, 'nieder', 'selbst'); }

/* ---------- Einhängen ---------- */
{ const alt = figLevel; figLevel = function (id) { return duAn(lauf) && id === lauf.id && !lauf.ende ? LEVEL_VOLL : alt(id); }; }   // Figuren, die im Lauf nach ihrem Level fragen
{ const alt = arenaWellenSchritt; arenaWellenSchritt = function (L, ...a) { return L.welt && L.welt.duell ? undefined : alt.call(this, L, ...a); }; }
{ const alt = arenaBossPlan; arenaBossPlan = function (L, n) { return L.welt && L.welt.duell ? null : alt(L, n); }; }
{ const alt = arenaWeltMerken; arenaWeltMerken = function (L) { if (!L.welt || !L.welt.duell) return alt.call(this, L); }; }
{ const alt = arenaBodenVon; arenaBodenVon = function (W) { if (!W || !W.duell) return alt.call(this, W); const Z = lauf && lauf.welt === W && lauf.merk.duell, T = Z && Z.ph === 'raum' && duTueren()[Z.wo]; return T && T.art === 'wellen' ? alt.call(this, ARENA_WELTEN[T.welt]) : alt.call(this, T && T.art === 'elite' ? DU_SCHMIEDE : DUELL); }; }
{ const alt = arenaTod; arenaTod = function (L, g, ...a) { if (duAn(L) && !g.boss && !g.duZ) { g.duZ = true; duBesiegt(L, g.art); } if (duAn(L) && g.duP && !g.boss) { const p = g.duP; g.duP = 0; duPunkt(L, p); } return alt.call(this, L, g, ...a); }; }
{ const alt = arenaBossTot; arenaBossTot = function (L, g, ...a) {
  if (!duAn(L)) return alt.call(this, L, g, ...a); const war = L.geschafft, alte = new Set(L.muenzen); L.geschafft = true; let w; try { w = alt.call(this, L, g, ...a); } finally { L.geschafft = war; } if (L.boss === g || g.duDa) return w; g.duDa = true; const Z = L.merk.duell; L.raus = 0; { const n = L.muenzen.filter(m => !alte.has(m)), a = n.reduce((a, m) => a + m.w, 0); if (a > 0) for (const m of n) m.w *= DU.bossGeld / a; }   // sonst brächte ein Wächter mehr als zehn Räume
  if (g.def) duBesiegt(L, g.def.id); if (Z.ph === 'raum' && Z.R && !Z.R.fertig) duRaumFertig(L); else if (Z.K && Z.K.boss) { Z.K.boss = false; duPunkt(L, DU.boss); } return w;
}; }
{ const alt = arenaAua; arenaAua = function (L, ...a) { const vor = L.ende, w = alt.call(this, L, ...a); if (!vor && L.ende === 'tot' && duAn(L)) { L.ende = null; L.endeT = 0; L.hp = 1; L.unverw = 5; L.merk.duell.tot = true; } return w; }; }
{ const alt = arenaSchritt; arenaSchritt = function (L, ...a) { if (!duAn(L)) return alt.call(this, L, ...a); duUhr(); const w = alt.call(this, L, ...a); if (!L.ende) L.punkte = duGeld(L); return w; }; }
{ const alt = arenaRestMerken; arenaRestMerken = function (...a) { if (!duAn(lauf)) return alt.apply(this, a); }; }
{ const alt = arenaXpGeben; arenaXpGeben = function (L, ...a) { if (!(L.welt && L.welt.duell)) return alt.call(this, L, ...a); const w = L.welle; L.welle = Math.min(10, 1 + L.merk.duell.geschafft); try { return alt.call(this, L, ...a); } finally { L.welle = w; } }; }
{ const alt = arenaErgebnis; arenaErgebnis = function (L, p, rekord, ...a) {
  if (!(L.welt && L.welt.duell)) return alt.call(this, L, p, rekord, ...a); const welle = S.arena.welle, w = alt.call(this, L, p, false, ...a), E = arenaLetzt, G = du.erg || { wie: 'weg' }; S.arena.welle = welle; Object.assign(E, { welle: 0, wrekord: false, titel: TX(duTitel(G)), f: G.wie === 'sieg' ? '#ffd23f' : '#f3eee0' }); du.L = null; setTimeout(() => { if (!lauf) duErgebnis(G, E.p); }, 350); return w;
}; }
{ const alt = spielEnde; spielEnde = function (...a) { const D = lauf && lauf.welt && lauf.welt.duell, r = S.tag.rekord; const w = alt.apply(this, a); if (D) { S.tag.rekord = r; sichern(); } return w; }; }
{ const alt = arenaAussteigen; arenaAussteigen = function (L, ...a) { if (!duAn(L) || L.ende) return alt.call(this, L, ...a); duFrageRaus(L); return false; }; }
const duTitel = G => G.wie === 'sieg' ? 'Duell gewonnen!' : G.wie === 'nieder' ? 'Duell verloren' : G.wie === 'gleich' ? 'Unentschieden' : 'Verbindung verloren';

/* ---------- Üben gegen einen gerechneten Gegner: gleiche Regeln, zählt nicht ---------- */
function duBotNeu() { const f = arenaKannWaehlen(); du.er = { pid: 'uebung00', name: '', fig: f[Math.floor(Math.random() * f.length)].id, nr: du.nr, bereit: true, ph: 'halle', alter: 0, auf: 0, x: KARTE_GRUND / 2 + 60, y: KARTE_GRUND / 2 + 90, stufe: 1, raum: 0, wo: -1, hp: 100, w: null, f: null }; du.B = { t: Date.now(), um: Date.now() + 2500, wo: -1, ziel: null, gut: .75 + Math.random() * .5 }; }
function duBotTakt() {
  const L = du.L, E = du.er, B = du.B, Z = L && L.merk.duell; if (!Z || !E || !B || L.ende) return; const jetzt = Date.now(), dt = Math.min(1, (jetzt - B.t) / 1000); B.t = jetzt; const T = duTueren();
  if (Z.ph === 'halle' || Z.ph === 'raum') {
    if (jetzt > B.um) { if (E.ph === 'raum') { E.ph = 'halle'; E.wo = -1; E.raum++; E.stufe += Math.random() < .8 ? 1 : 2; B.ziel = null; B.um = jetzt + 3500 + Math.random() * 3000; } else { E.ph = 'raum'; E.wo = B.ziel ? B.ziel.nr : 0; B.um = jetzt + (24 + Math.random() * 16) * 1000; } }
    if (E.ph === 'halle') { if (!B.ziel) B.ziel = T[Math.floor(Math.random() * (E.raum > 2 ? 8 : 7))]; const a = B.ziel.x - E.x, b = B.ziel.y - E.y, d = Math.hypot(a, b) || 1, v = Math.min(d, 115 * dt); E.x += a / d * v; E.y += b / d * v; }
  } else if (Z.ph === 'bau') { E.ph = 'bau'; if (!E.w && jetzt > Z.bis - (DU.bau - 8) * 1000) E.w = duAutoPlan(Object.fromEntries([...duWaren().values()].filter((D, i) => !D.boss && i < 4 + E.raum * 2).map(D => [D.id, D.elite ? 1 + Math.floor(E.raum / 4) : 8 + E.raum * 2]).concat(E.raum > 5 ? [[RUSH_FOLGE[0], 1]] : [])), Math.min(1, (.35 + E.raum * .05) * B.gut)).map(l => [['helm', DU.frei], ...l]); }
  else if (Z.K) { E.ph = 'kampf'; if (!E.f) { const w = Z.meine.reduce((a, l) => a + l.reduce((b, [id, n]) => b + duWare(id).p * n, 0), 0), stark = (70 + E.raum * 9) * B.gut; B.bis = Math.min(1, stark / w + (Math.random() - .5) * .2); B.dauer = 45 + w * .45 / B.gut; E.f = { p: 0, z: 0, e: false, n: 0 }; } if (!E.f.e) { E.f.z = jetzt - Z.los; const p = E.f.z / 1000 / B.dauer; E.f.p = Math.min(B.bis, p); E.f.n = Math.floor(E.f.p * 3); if (p >= B.bis) E.f.e = true; } }
}
/* Füllt die drei Wellen aus dem Vorrat, der Reihe nach reihum. anteil = wie voll. Bosse zuerst in die letzte Welle */
function duAutoPlan(beute, anteil = 1, plan = [[], [], []]) {
  const l = Object.keys(beute).map(duWare).filter(Boolean), platz = duPlatz() * anteil; for (const D of arenaMischeln(l.filter(D => D.boss))) for (const i of [2, 1, 0]) if (duRest(beute, plan, D.id) > 0 && duPasst(plan[i], D, 1)) duDazu(plan[i], D, 1);
  for (let k = 0, leer = 0; k < 400 && leer < 3; k++) { const w = plan[k % 3], kann = l.map(D => [D, D.boss ? 0 : duStueck(beute, plan, w, D)]).filter(q => q[1] > 0 && duPunkteVon(w) + q[0].p * q[1] <= platz + .01); if (!kann.length) { leer++; continue; } leer = 0; const [D, n] = arenaLos(kann); duDazu(w, D, n); } return plan;
}
const duPlatz = () => DU.voll - DU.frei * duWare('helm').p, duPunkteVon = l => l.reduce((a, [id, n]) => a + (duWare(id).boss ? 0 : duWare(id).p * n), 0), duPasst = (l, D, n) => D.boss ? !l.some(q => duWare(q[0]).boss) : duPunkteVon(l) + D.p * n <= duPlatz() + .001;
/* so viele kommen mit einem Tipp dazu: höchstens D.n, was noch da ist und was noch passt */
function duStueck(beute, plan, l, D) { let n = Math.min(D.n, duRest(beute, plan, D.id)); while (n > 0 && !duPasst(l, D, n)) n--; return Math.max(0, n); }
function duDazu(l, D, n) { const q = l.find(q => q[0] === D.id); if (q) q[1] += n; else if (n > 0) l.push([D.id, n]); const i = l.findIndex(q => q[1] <= 0); if (i >= 0) l.splice(i, 1); }
