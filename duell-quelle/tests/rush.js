// Boss-Rush (38_rush.js, 6.17): Knopf unter der Grossen Karte, alle Bosse nacheinander mit Beute, Level und Heilung dazwischen, danach stärker weiter. Welten und Grosse Karte bleiben gleich. --breite 375|1280 --sprache de|en
const {lauf,arg}=require('./_lib'),fs=require('fs'),breite=+arg('breite',375),EN=arg('sprache','de')==='en';
lauf({breite,hoehe:breite<700?760:800,sprache:EN?'en':'',stand:{muenzen:100,figur:'magier',sammlung:{magier:1},arena:{figur:'magier',welle:7}}},async t=>{const{js,pruef}=t;await js(fs.readFileSync(__dirname+'/_arena.js','utf8'));
await js(()=>{window._ce=[];const a=console.error;console.error=(...x)=>{_ce.push(x.map(String).join(' ').slice(0,200));a(...x)};
 window.rush=(saat=1,frei=0)=>{AR.neu(frei,'magier',saat);S.arena.welt='rush';const L=lauf=arenaNeu('magier',false);L.helfer=[];L.pet=null;return L};
 /* ein Schritt, Fenster gehen von selbst zu */
 window.geh=(L,dt=1/30)=>{if(L.wahl){L.wahl=null;_w.karten++}if(L.grossWahl){L.grossWahl=null;_w.gross++}L.paktWahl=L.gottWahl=null;L.unverw=9;L.bossIntro=null;arenaSchritt(L,dt)};window._w={karten:0,gross:0};
 window.weg=(L)=>{let i=0;const g=L.boss;while(L.boss&&i++<900){g.hp=Math.min(g.hp,1);g.luft=false;arenaHit(L,g,50,1,0);geh(L)}return!L.boss}});
/* ---------- Menü ---------- */
await js(()=>{zeige('spielen');arenaZeigen()});await t.wart(300);
pruef('Knopf steht bei den Modi neben der Grossen Karte, ohne Wischen und Rollen im Bild',await js(()=>{const b=$('arenaRush'),k=$('arenaKarteGross').getBoundingClientRect(),q=b.getBoundingClientRect(),o=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return[scrollY,q.left>=0&&q.right<=innerWidth&&q.bottom<=innerHeight,q.height>=44,b.contains(o),b.scrollWidth<=b.clientWidth,b.parentElement.id==='wegModi'&&(q.right<=k.left||q.left>=k.right||q.top>=k.bottom||q.bottom<=k.top),b.getAttribute('aria-pressed')]}),[0,true,true,true,true,true,'false']);await t.bild('rush_knopf_'+breite);
await t.offen('#arenaRush');await t.wart(500);
pruef('angetippt: gewählt, gespeichert, Name und Spruch',await js(()=>[document.querySelectorAll('#arenaWelten [aria-pressed=true], #arenaKarteGross[aria-pressed=true]').length,$('arenaRush').getAttribute('aria-pressed'),JSON.parse(localStorage.getItem(SPEICHER)).arena.welt,document.querySelector('#arenaRush b').textContent,document.querySelector('#arenaRush small').textContent,document.querySelector('#arenaRush .kmarke').textContent]),[0,'true','rush',EN?'Boss Rush':'Boss-Rush',EN?'All bosses in a row, no waves':'Alle Bosse nacheinander, ohne Wellen',EN?'New':'Neu']);await t.bild('rush_menue_'+breite);
pruef('Bild ist gemalt, nichts rollt seitlich',[await js(()=>new Set(RUSH.bild().getContext('2d').getImageData(0,0,160,100).data).size>60),await t.quer()],[true,'']);
await t.offen('#arenaKarteGross');await t.wart(200);pruef('zurück auf die Grosse Karte',await js(()=>[S.arena.welt,$('arenaRush').getAttribute('aria-pressed'),$('arenaKarteGross').getAttribute('aria-pressed')]),['karte','false','true']);
await js(()=>document.querySelector('[data-welt=mine]').click());pruef('zurück auf Welt 1',await js(()=>[S.arena.welt,$('arenaRush').getAttribute('aria-pressed'),document.querySelector('#arenaWelten [aria-pressed=true]').dataset.welt]),['mine','false','mine']);
/* ---------- Ablauf: zwölf Bosse am Stück ---------- */
const FOLGE=await js(()=>RUSH_FOLGE),ZAHL=FOLGE.length+1;   // einmal durch und noch einer
const A=await js(()=>{localStorage.setItem(ARENA_GOTT_MERK,'ulma');const L=rush(),aus=[],hp=[],wucht=[],pause=[],klein=[];let i=0;while(!L.boss&&i++<900)geh(L);const start=[_w.karten,L.stufe,L.W];
 for(let n=0;n<=RUSH_FOLGE.length;n++){const g=L.boss;if(!g){aus.push('fehlt');break}aus.push(g.def.id);hp.push(g.max/g.def.hp);wucht.push(arenaWucht(L,'boss'));for(let i=0;i<60;i++)geh(L);arenaMalen(L,L.t);if(L.W)aus.push('Welle!');L.hp=L.hpMax*.1;const k=_w.karten,q=_w.gross,lv=L.stufe;if(!weg(L)){aus.push('bleibt');break}const heil=L.hp/L.hpMax;let s=0;while(!L.boss&&s++<1500)geh(L);pause.push([_w.karten-k,_w.gross-q,L.stufe-lv,heil>.35,s/30])}
 return{aus,hp,wucht,pause,start,n:L.merk.rush.n,welt:S.arena.welten.rush,merk:localStorage.getItem(ARENA_GOTT_MERK),zeile:rushZeile(L.welle),welle:L.welle}});
console.log('      Leben ×'+A.hp.map(v=>v.toFixed(2)).join(' ')+' | Schaden '+A.wucht.map(v=>Math.round(v)).join(' ')+' | Pausen s '+A.pause.map(p=>p[4].toFixed(1)).join(' '));
pruef('Start mit vier Karten, keine Welle',A.start,[4,5,null]);
pruef('feste Reihenfolge, nach dem letzten wieder von vorn',[A.aus,FOLGE.filter(i=>i!=='haende'&&i!=='wal'&&i!=='schatten'&&i!=='eisen'&&i!=='haendler'&&i!=='beute'&&i!=='henker'&&i!=='void'&&i!=='fisch'&&i!=='mareth'&&i!=='fechter'&&i!=='erschlagen'&&i!=='welten'),FOLGE.length>=11],[Array.from({length:ZAHL},(_,i)=>FOLGE[i%FOLGE.length]),['vhal','isha','orrun','kaldur','ulma','namen','sturm','glocke','uhr','spiegel','truhe'],true]);
pruef('jeder Boss hat mehr Leben und mehr Wucht als der davor',[A.hp,A.wucht].map(l=>l.every((v,i)=>!i||v>l[i-1])),[true,true]);
pruef('nach jedem Boss: Karten, grosse Kiste, mindestens zwei Level, Heilung, 4 bis 12 s Pause',A.pause.map(p=>p[0]>=3&&p[1]===1&&p[2]>=2&&p[3]&&p[4]>=4&&p[4]<=12),Array(ZAHL).fill(true));
pruef('gezählt und gespeichert, Merker der Welten unberührt',[A.n,A.welt,A.merk,A.zeile],[ZAHL,{welle:ZAHL,geschafft:true},'ulma',(EN?'Round':'Runde')+' 2 · Boss 2 / '+FOLGE.length]);
pruef('Grundstärke wächst mit der höchsten freien Welt',await js(()=>{const w=f=>{const L=rush(1,f);rushHer(L);return[L.boss.max,L.welt.nr]};const a=w(0),b=w(3);return[a[1],b[1],b[0]>a[0]]}),[0,3,true]);
/* ---------- Ende ---------- */
pruef('Ergebnis: besiegte Bosse, Rekord im Knopf, beste Welle der Welten bleibt',await js(()=>{AR.ende();S.arena.welle=7;S.arena.welten={};S.arena.welt='rush';arenaZeigen();spielStart();const L=lauf;L.merk.rush.n=3;L.welle=4;L.ende='tot';L.fertig=true;spielEnde();arenaZeigen();const s=JSON.parse(localStorage.getItem(SPEICHER)).arena;return[arenaLetzt.welle,s.welle,s.welten.rush.welle,document.querySelector('#arenaRush .kmarke').textContent,/besiegt 3|defeated 3/.test($('arenaErg').textContent),arenaLetzt.xp.n>0]}),[3,7,3,EN?'Best 3':'Rekord 3',true,true]);
pruef('der Stand mit Boss-Rush übersteht laden()',await js(()=>{const q=arenaStand(JSON.parse(JSON.stringify(S.arena)));return[q.welt,q.welten.rush.welle]}),['rush',3]);
/* ---------- Welten und Grosse Karte unberührt ---------- */
pruef('danach laufen Welten und Grosse Karte mit Wellen wie immer',await js(()=>{rush();const a=ARENA_WELTEN.map(W=>{const L=AR.neu(W.nr);L.ohneKarten=true;let i=0;while(!L.W&&i++<200)AR.schritt(L);return[L.welt===W,L.W&&L.W.n,L.stufe,!!L.merk.rush,rushKopf(L,'x')].join()});AR.neu(0);S.arena.welt='karte';const K=arenaNeu('magier',false);return[...new Set(a),K.welt.id,ARENA_WELT,!!K.merk.rush]}),['true,1,1,false,x1','karte',2048,false]);
/* ---------- Bild ---------- */
await js(()=>{AR.ende();S.arena.auto=false;S.arena.welt='rush';arenaZeigen();spielStart();lauf.ohneKarten=true});await t.wart(900);await t.bild('rush_start_'+breite);
pruef('echter Start: der erste Boss kommt mit Auftritt',await t.bis(()=>{if(lauf)lauf.unverw=9;return lauf&&lauf.boss&&lauf.bossIntro},15000));await t.wart(900);await t.bild('rush_auftritt_'+breite);
await t.bis(()=>!lauf.bossIntro,9000);await js(()=>{lauf.unverw=1e9});await t.wart(3500);await t.bild('rush_kampf_'+breite);
await js(()=>{weg(lauf);lauf.unverw=1e9;lauf.ohneKarten=true;});await t.bis(()=>lauf.merk.rush.sagt,15000);await t.wart(400);await t.bild('rush_pause_'+breite);
await js(()=>{lauf.welle=RUSH_FOLGE.length;lauf.merk.rush.sagt=1});await t.bis(()=>lauf.boss&&!lauf.bossIntro&&lauf.boss.z!=='rein',15000);await t.wart(1200);await t.bild('rush_runde2_'+breite);
await js(()=>{arenaPause()});await t.wart(500);await t.bild('rush_pausemenue_'+breite);await js(()=>{lauf.punkte=1;spielEnde()});await t.wart(400);await t.bild('rush_ergebnis_'+breite);
if(EN)pruef('alle Texte haben eine englische Fassung',await js(()=>[RUSH.name,RUSH.spruch,TX('Gleich: '),rushZeile(RUSH_FOLGE.length+3)].join()),'Boss Rush,All bosses in a row, no waves,Next: ,Round 2 · Boss 3 / '+FOLGE.length);
pruef('keine stillen Fehler',await js(()=>[...new Set(_ce)].slice(0,5)),[]);
});
