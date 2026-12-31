// Wachsende Items (zusatz/26_skalier.js): Sofort-Wert, Wachsen durch das echte Ereignis, Deckel, Rücksetzen, Zahl am Symbol und in der Pause, Texte, Build-Menü. Die Sollzahlen kommen aus dem Kartentext (den liest der Spieler), nicht aus skWert. --breite 375|1280 --sprache de|en
const {lauf,arg}=require('./_lib'),fs=require('fs'),breite=+arg('breite',375),sprache=arg('sprache','de'),EN=sprache==='en';
const IDS=['skpokal','skbaum','skschwein','skschluessel','skkrone','skauge','skrakete','sktrommel'];
lauf({team:true,breite,hoehe:breite<700?760:800,sprache:EN?'en':'',stand:{muenzen:100,figur:'magier',sammlung:{magier:1},arena:{figur:'magier'}}},async t=>{const{js,pruef}=t;await js(fs.readFileSync(__dirname+'/_arena.js','utf8'));
await js(()=>{
 /* Kartentext «+1 % Schaden je 125 K.o. (max. +16 %)» -> [1, 125, 16]. Ohne Zahl nach «je»: 1 Zähler */
 window.lies=s=>{const z=[...s.replace(/\u00a0/g,' ').matchAll(/\d+(?:[.,]\d+)?/g)].map(q=>+q[0].replace(',','.')),max=z.pop();const je=/(?:je|per)\s+(\d+)(?!er|-)/.exec(s);return[z[0],je?+je[1]:1,max]};
 window.stufe=(id,n)=>{const D=ARENA_NEU[id];return n===1?D.stufe1||D.text:D.stufen[n-2]||''};
 /* Was in der Runde wirklich ankommt, in Prozent gegenüber «ohne Karte» */
 window.werte=L=>({s:L.segen.schaden,h:L.hpMax/arenaKoerper(L.id)[0],f:L.flaeche,n:L.reload,k:1+L.kritPlus,t:L.segen.tempo});
 window.ART={skpokal:'s',skbaum:'h',skschwein:'f',skschluessel:'n',skkrone:'snfh',skauge:'k',skrakete:'t',sktrommel:'s'};
 window.plus=(L,id,a)=>{const b=werte(L);const l=[...ART[id]].map(k=>k==='h'||k==='k'?(b[k]-a[k])*100:(b[k]/a[k]-1)*100);return Math.max(...l)-Math.min(...l)>.15?'ungleich '+l:+l[0].toFixed(2)};
 window.buehne=()=>{const L=AR.leer(AR.neu(0,'magier',3),1);L.welt=Object.create(L.welt,{dingeSchritt:{value:null}});L.helfer=[];L.pet=null;L.schildT=0;L.unverw=99;return L};
 window.takt=(L,n=1)=>{for(let i=0;i<n;i++){L.waffe=L.spezT=9;L.atem=1e9;AR.schritt(L)}};
 /* echt ziehen: Wahl, Tipp, warten */
 window.nimm=(L,id)=>{L.nurKarten=[id];L.wahl=null;if(!arenaKartenZiehen(L))return false;L.wahl.t=1;arenaNehmen(L,L.wahl.k.indexOf(id));for(let i=0;i<30&&L.wahl;i++)arenaSchritt(L,1/30);return true};
});
pruef('8 wachsende Items, alle Items mit 5 Stufen',await js(I=>[Object.keys(SK_WERT),I.map(k=>[arenaArt(k),ARENA_KARTEN[k][1]].join())],IDS),[IDS,IDS.map(()=>'item,5')]);
pruef('Text je Stufe lesbar: drei Zahlen, Deckel steigt',await js(I=>I.flatMap(id=>{const z=[1,2,3,4,5].map(n=>lies(stufe(id,n)));return z.every((q,i)=>q.every(v=>v>0)&&(!i||q[2]>z[i-1][2]&&q[0]/q[1]>z[i-1][0]/z[i-1][1]))?[]:[id+JSON.stringify(z)]}),IDS),[]);
pruef('beim Ziehen sofort stärker (jede Stufe mehr), nie über dem Deckel',await js(I=>I.flatMap(id=>{const L=buehne(),a=werte(L);let vor=0;for(let n=1;n<=5;n++){L.schildT=0;if(!nimm(L,id))return[id+' nicht ziehbar'];L.schildT=0;takt(L);const v=plus(L,id,a),[,,max]=lies(stufe(id,n));if(!(v>vor&&v<=max+.1&&v>=.9))return[[id,n,v,max]];vor=v}AR.ende();return[]}),IDS),[]);
/* Echte Ereignisse. Zurück kommt [Zuwachs in Prozent, Soll laut Text] */
const wachs=await js(()=>{const aus={},mach=(id,n,f)=>{const L=buehne(),a=werte(L);L.karte[id]=n;takt(L);const v0=plus(L,id,a),[p,je]=lies(stufe(id,n)),k=f(L,je);L.wahl=null;takt(L);aus[id]=[+(plus(L,id,a)-v0).toFixed(1),+(p*k).toFixed(1)];AR.ende()};
 const um=(L,n,elite)=>{for(let i=0;i<n;i++){const g=arenaGegner(L,elite?'elite':'helm',L.x+300,L.y);L.schildT=0;L.kombo=elite?0:L.kombo;L.komboT=9;arenaHit(L,g,1e9,1,0);L.truhe=null;L.offen=0}};
 mach('skpokal',3,(L,je)=>{um(L,je*2);return 2});mach('skbaum',3,(L,je)=>{um(L,je*2);return 2});
 mach('skschwein',5,(L,je)=>{for(let i=0;i<je*2;i++)L.muenzen.push({x:L.x+20,y:L.y,vx:0,vy:0,h:0,vh:0,t:1,w:1});L.still=0;for(let i=0;i<90;i++){L.still=0;takt(L)}return L.muenzen.length?0:2});
 mach('skschluessel',3,L=>{for(let i=0;i<4;i++){L.W=null;arenaWelleStart(L)}L.W=null;return 4});
 mach('skkrone',4,L=>{um(L,2,true);arenaBossHer(L,ARENA_GOETTER.liste[0]);const g=L.boss;L.bossIntro=null;arenaBossTot(L,g);L.geg=[];L.boss=null;L.truhe=null;if(L.beute)L.beute.kisten=[];L.muenzen=[];return 4});
 mach('skauge',2,L=>{const s=L.schildT;let n=0;while(L.schildT<s+6&&n++<400)takt(L);return L.schildT-s});
 mach('skrakete',4,L=>{const s=L.stufe;while(L.stufe<s+3)arenaXp(L,5,L.x,L.y);L.offen=0;return L.stufe-s});
 mach('sktrommel',4,L=>{L.kombo=0;um(L,200);return 2});return aus});
for(const id of IDS)pruef(`${id} wächst durch sein Ereignis genau wie im Text`,wachs[id],q=>!!q&&q[1]>0&&Math.abs(q[0]-q[1])<=.25);
pruef('Deckel hält nach sehr vielen Zählern, auf jeder Stufe',await js(I=>I.flatMap(id=>[1,2,3,4,5].flatMap(n=>{const L=buehne(),a=werte(L);L.karte[id]=n;const viel=m=>{L.erlegt=m;L.sk={muenzen:m,elite:m,kombo:m};L.stat.boss=m;L.stufe=m;L.schildT=m;L.welle=m;takt(L);L.welle=1;return plus(L,id,a)};const v=viel(400),w=viel(1e7),max=lies(stufe(id,n))[2];AR.ende();return Math.abs(w-max)<=.15&&v<=max+.15?[]:[[id,n,v,w,max]]})),IDS),[]);
pruef('Adlerauge: ein Treffer setzt zurück, danach wächst es wieder',await js(()=>{const L=buehne(),a=werte(L);L.karte.skauge=3;L.hp=L.hpMax;takt(L);const ab=plus(L,'skauge',a);takt(L,240);const hoch=plus(L,'skauge',a);L.unverw=L.wund=0;arenaAua(L,L.x+5,L.y,'helm',50);L.unverw=99;takt(L);const null_=plus(L,'skauge',a);for(let i=0;i<90;i++)takt(L);const r=[hoch>ab+4,Math.abs(null_-ab)<.2,plus(L,'skauge',a)>null_+1];AR.ende();return r}),[true,true,true]);
pruef('Pokal bleibt nach Treffer stehen; spät gezogen zählt alles Bisherige',await js(()=>{const L=buehne(),a=werte(L);const[p,je]=lies(stufe('skpokal',1));L.erlegt=je*4;nimm(L,'skpokal');takt(L);const v=plus(L,'skpokal',a);L.unverw=L.wund=0;arenaAua(L,L.x+5,L.y,'helm',50);takt(L);const M=buehne(),b=werte(M);nimm(M,'skpokal');takt(M);const r=[+(v-plus(M,'skpokal',b)).toFixed(1)===4*p,plus(L,'skpokal',a)===v];AR.ende();return r}),[true,true]);
/* Anzeige: mitschreiben, was gemalt wird. Zahl am Symbol = ganzer Prozentwert, der wirkt; in der Pause «+x%» und der Zählerstand mit richtiger Ein-/Mehrzahl */
const WORT=EN?{skpokal:['KO','KOs'],skbaum:['KO','KOs'],skschwein:['coin','coins'],skschluessel:['wave','waves'],skkrone:['point','points'],skauge:['sec','sec'],skrakete:['level','levels'],sktrommel:['streak','streaks']}:{skpokal:['K.o.','K.o.'],skbaum:['K.o.','K.o.'],skschwein:['Münze','Münzen'],skschluessel:['Welle','Wellen'],skkrone:['Punkt','Punkte'],skauge:['Sek.','Sek.'],skrakete:['Level','Level'],sktrommel:['Serie','Serien']};
const bild=await js(I=>{const aus={};for(const id of I)for(const m of[1,2,30]){const L=buehne(),a=werte(L);L.karte[id]=3;L.erlegt=m;L.sk={muenzen:m,elite:m,kombo:m};L.stat.boss=0;L.stufe=m+1;L.schildT=m+.4;takt(L);L.welle=m+1;L.schildT=m+.4;ARENA_NEU[id].schritt(L,0,3);const v=plus(L,id,a),l=[],alt=arenaText;arenaPasst();arenaBilder();arenaText=function(x,s,...o){l.push(String(s));return alt.call(this,x,s,...o)};try{L.ruf=null;L.worte=[];L.W=null;arenaMalen(L,1);const hud=l.splice(0);L.pause=true;arenaMalen(L,1);aus[id+' '+m]=[v,hud,l]}finally{arenaText=alt}AR.ende()}return aus},IDS);
const falsch=[];let mitWort=0;   // wo der Platz nicht reicht, steht nur die Zahl: das ist so gebaut
for(const id of IDS)for(const m of[1,2,30]){const[v,hud,pause]=bild[id+' '+m],ganz=Math.floor(v+.06),w=m+' '+WORT[id][m===1?0:1];if(!hud.includes(String(ganz)))falsch.push(`${id} ${m}: Symbol ohne ${ganz}`);if(!pause.includes('+'+ganz+'%'))falsch.push(`${id} ${m}: Pause ohne +${ganz}%`);const z=pause.filter(s=>new RegExp('^'+m+'( |$)').test(s));if(z.includes(w))mitWort++;else if(z.join()!==String(m))falsch.push(`${id} ${m}: Pause statt «${w}»: ${z}`)}
pruef('Zahl am Symbol, Wert und Zählerstand in der Pause stimmen (1, 2 und 30 Zähler)',falsch,[]);console.log('      Zählerstand mit Wort: '+mitWort+' von 24, sonst nur die Zahl');
pruef('Einzahl und Mehrzahl je Item',await js(()=>SK_EINHEIT),WORT);
await js(()=>{const L=buehne();for(const k of['skpokal','skauge','skschwein','skkrone'])L.karte[k]=3;L.erlegt=200;L.schildT=20;takt(L);L.pause=true;arenaPasst();arenaMalen(L,1);L.frisch=true;window.halten=arenaBild;arenaBild=()=>{}});await t.bild(`skalier_${breite}_${sprache}`);await js(()=>{arenaBild=halten;AR.ende()});
const namen=await js(I=>I.map(id=>[ARENA_KARTEN[id][0],...[1,2,3,4,5].map(n=>stufe(id,n))]),IDS);console.log('      '+namen.map(n=>n[0]+': '+n[1]).join(' | '));
pruef('Texte: keine Platzhalter, je Stufe anders, Sprache stimmt',namen.flatMap(n=>n.every(s=>s&&!/[#@&]|undefined|NaN/.test(s))&&new Set(n).size===6&&!(EN?/Schaden|Fläche|Welle|Münze|Nachladen|\bje\b|Treffer|max\.|Krone|baum/:/damage|\bper\b|area|wave|coins|speed|unhurt/).test(n.join(' '))?[]:[n]),[]);
/* Build-Menü: echte Tipps */
await js(()=>{S.arena.auto=false;zeige('spielen');buildSetzen(1)});await require('./_ruhe')(t,'#buildAuf');const offen=await t.bis(()=>$('buildFenster')&&$('buildFenster').open&&document.querySelectorAll('#buildRollt .bkarte').length>20,8000);if(!offen)console.log('      Build-Fenster: '+JSON.stringify(await js(()=>[!!$('buildFenster')&&$('buildFenster').open,document.querySelectorAll('.bkarte').length,(document.querySelector('#buildReiter [aria-selected=true],#buildReiter .an')||{}).textContent,(document.querySelector('dialog[open]')||{}).id])));
pruef('im Build-Menü wählbar',await js(I=>{const alle=buildAlle().map(k=>k.id);return I.filter(k=>!alle.includes(k)||!document.querySelector(`.bkarte[data-karte="${k}"]`))},IDS),[]);
await t.druck('.bkarte[data-karte="skauge"]');pruef('abgewählt: kommt nie in den Topf, die anderen schon',await js(I=>{const L=arenaNeu('magier',false),T=arenaTopf(L);return I.filter(k=>T.includes(k))},IDS),IDS.filter(k=>k!=='skauge'));
await t.druck('.bkarte[data-karte="skauge"]');pruef('wieder angewählt',await js(()=>arenaTopf(arenaNeu('magier',false)).includes('skauge')),true);
});
