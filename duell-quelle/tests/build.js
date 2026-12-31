// Eigenes Build (zusatz/38_build.js + 39_buildmenue.js): anlegen, abwählen bis zur Grenze, Runde (200 Kartenwahlen, Grosse Kiste) ohne abgewählte Karte, «Alles», Speichern/Laden, Export/Import, Englisch. --breite 375|1280 --sprache en|de
const {lauf,arg}=require('./_lib'),fs=require('fs'),breite=+arg('breite',375),hoehe=+arg('hoehe',breite<700?667:800),sprache=arg('sprache','en'),EN=sprache==='en',T=(de,en)=>EN?en:de;
lauf({team:true,breite,hoehe,sprache:EN?'en':'',stand:{muenzen:500,figur:'magier',sammlung:{magier:1},arena:{figur:'magier'}}},async t=>{const{js,pruef,bis,wart,p}=t;await js(fs.readFileSync(__dirname+'/_hilfe.js','utf8')+';0');
const bild=n=>t.bild(n+'_'+breite+'_'+sprache),zustand=()=>js(()=>JSON.stringify(S.arena.builds));
const inDialog=()=>js(()=>({offen:!!$('buildFenster')&&$('buildFenster').open,stand:($('buildStand')||{}).textContent,hinweis:(document.querySelector('#buildInfo em')||{}).textContent||''}));
await js(()=>{S.arena.figur='magier';S.arena.auto=false;zeige('spielen')});
const[NW,NI]=await js(()=>{const a=buildAlle();return[a.filter(k=>k.art==='waffe').length,a.filter(k=>k.art!=='waffe').length]}),AUS=NW+NI-10;   // Zahlen aus der Logik: neue Karten brechen den Test nicht
pruef('mindestens 36 Waffen und 23 Items wählbar ('+NW+'/'+NI+')',NW>=36&&NI>=23);
pruef('Knopf «Build» in der Arena-Auswahl, ab 44 px',await js(()=>{const b=$('buildAuf');if(!b)return null;const q=b.getBoundingClientRect();return[b.querySelector('b').textContent,q.width>=44&&q.height>=44]}),['Build: '+T('Alles','All'),true]);
await t.druck('#buildAuf');pruef('Fenster offen mit 4 Reitern und allen Karten',await js(()=>[$('buildFenster').open,$('buildReiter').children.length,document.querySelectorAll('#buildRollt .bkarte').length]),[true,4,NW+NI]);
pruef('Fenster ganz im Bild, nichts quer',await js(()=>{const q=$('buildFenster').getBoundingClientRect(),f=$('buildFuss').getBoundingClientRect(),r=$('buildRollt');return[q.left>=0&&q.right<=innerWidth&&q.top>=0&&q.bottom<=innerHeight,f.bottom<=innerHeight,r.scrollWidth<=r.clientWidth,[...document.querySelectorAll('#buildFenster button')].filter(b=>{const q=b.getBoundingClientRect();return q.width<44||q.height<44}).length]}),[true,true,true,0]);
pruef('bei «Alles» sind Alle an/aus/Umbenennen gesperrt',await js(()=>['buildAn','buildAus','buildUm'].map(i=>$(i).disabled)),[true,true,true]);
await t.druck('#buildReiter button[data-nr="1"]');pruef('Reiter Build 1 aktiv',await js(()=>[S.arena.builds.aktiv,buildZaehlen(1)]),[1,{waffen:NW,items:NI,waffenAlle:NW,itemsAlle:NI}]);
// Echte Tipps: eine Karte aus, wieder an, Pflichtkarte
const eine=await js(()=>buildAlle().find(k=>k.art==='waffe'&&!buildImmer({id:'magier'}).includes(k.id)).id);
await t.druck(`.bkarte[data-karte="${eine}"]`);pruef('Tipp schaltet Karte aus',await js(k=>[S.arena.builds.liste[0].aus.includes(k),document.querySelector(`[data-karte="${k}"]`).classList.contains('aus')],eine),[true,true]);
await t.druck(`.bkarte[data-karte="${eine}"]`);pruef('zweiter Tipp schaltet sie an',await js(k=>S.arena.builds.liste[0].aus.includes(k),eine),false);
await t.druck('.bkarte[data-karte="meteor"]');pruef('Lieblingskarte bleibt an, Hinweis',[await js(()=>S.arena.builds.liste[0].aus.includes('meteor')),(await inDialog()).hinweis],[false,T('Immer dabei bei dieser Figur','Always in with this character')]);
// Abwählen bis zur Grenze
const grenze=art=>js(a=>{const ids=buildAlle().filter(k=>k.art===a&&!buildImmer({id:'magier'}).includes(k.id)).map(k=>k.id);let n=0;for(const id of ids){document.querySelector(`[data-karte="${id}"]`).click();if(!S.arena.builds.liste[0].aus.includes(id))return[n,(document.querySelector('#buildInfo em')||{}).textContent,id];n++}return[n,'',null]},art);
const gw=await grenze('waffe');pruef('Waffen: nach allen bis auf 5 Schluss, Hinweis',[gw[0],gw[1]],[NW-5,T('Mindestens 5 Waffen','At least 5 weapons')]);
const gi=await grenze('item');pruef('Items: nach allen bis auf 5 Schluss, Hinweis',[gi[0],gi[1]],[NI-5,T('Mindestens 5 Items','At least 5 items')]);
await bild('build_grenze');
pruef('Zähler bei 5+5',[await js(()=>buildZaehlen(1)),(await inDialog()).stand],[{waffen:5,items:5,waffenAlle:NW,itemsAlle:NI},T('Waffen','Weapons')+' 5/'+NW+' · Items 5/'+NI]);
await t.druck('#buildAn');pruef('«Alle an»',await js(()=>S.arena.builds.liste[0].aus.length),0);
await t.druck('#buildAus');pruef('«Alle aus» lässt 5+5 und die Pflichtkarten an',await js(()=>{const z=buildZaehlen(1),a=S.arena.builds.liste[0].aus;return[z.waffen,z.items,a.includes('meteor')||a.includes('loch')]}),[5,5,false]);
await t.druck('#buildUm');pruef('«Umbenennen» zeigt ein Feld',await js(()=>!!$('buildFeld')));await p.fill('#buildFeld','Gift');await p.press('#buildFeld','Enter');
pruef('Name gespeichert und im Reiter',await js(()=>[S.arena.builds.liste[0].name,$('buildReiter').children[1].textContent]),['Gift','Gift']);
if(EN)pruef('Fenster ganz englisch',await t.texte('Waffe|Mindest|Alle |Umbenenn|dabei|Karte|Verrückt|Schliess|Gegner','#buildFenster'),[]);
await t.druck('#buildZu');await bis(()=>$('buildAuf').querySelector('b').textContent==='Build: Gift',2000);pruef('zu; Knopf nennt das Build',await js(()=>[$('buildFenster').open,$('buildAuf').querySelector('b').textContent]),[false,'Build: Gift']);
await bild('build_auswahl');const gesichert=await zustand();
// Runde
await js(()=>{spielStart();window.pool=new Set(buildAlle().map(k=>k.id).filter(id=>!S.arena.builds.liste[0].aus.includes(id)));window.darf=k=>{const D=ARENA_NEU[k];return pool.has(k)||!!(D&&D.nur&&D.nur.includes(lauf.id))||arenaDef(lauf.id).mag.includes(k)}});
await bis(()=>lauf&&lauf.t>.2,8000);
pruef('Runde: Filter eingefroren ('+AUS+' abgewählt)',await js(()=>[lauf.buildAus.length,lauf.buildName]),[AUS,'Gift']);
pruef('200 Kartenwahlen (mit Neu würfeln): nie eine abgewählte Karte',await js(()=>{const L=lauf,boese=new Set();let wahlen=0,wuerfe=0,leer=0;const sieh=()=>L.wahl.k.forEach(k=>{if(!darf(k))boese.add(k)});
 for(let n=0;wahlen<200&&n<600;n++){L.wahl=null;if(!arenaKartenZiehen(L,n%2?'level':'truhe')){leer++;L.karte={};continue}wahlen++;sieh();if(n%4===0){L.wuerfe=3;if(arenaWuerfeln(L)){wuerfe++;sieh()}}L.wahl.fest=n%L.wahl.k.length;arenaKarteWirkt(L)}return[wahlen,[...boese],wuerfe>0]}),[200,[],true]);
pruef('alle Build-Karten voll: keine abgewählte Karte, Heilung oder Knall',await js(()=>{const L=lauf;L.wahl=null;L.karte={};for(const k of Object.keys(ARENA_KARTEN))if(darf(k)&&!arenaGott(k))L.karte[k]=ARENA_KARTEN[k][1];const r=arenaKartenZiehen(L,'level'),b=r?L.wahl.k.filter(k=>!darf(k)):[];L.wahl=null;L.offen=1;L.hp=1;arenaSchritt(L,1/30);const o=[r,b,!!L.wahl,L.offen];L.karte={};L.hp=L.hpMax;return o}),[false,[],false,0]);
pruef('Änderung im Menü während der Runde gilt erst danach',await js(()=>{const vor=lauf.buildAus.join();buildSetzen(0);const n=lauf.buildAus.join()===vor&&!buildErlaubt(lauf.buildAus[0],lauf);buildSetzen(1);return n}));
// Waffenkiste: bewusst ungefiltert. Bekannte Folge: die fremde Waffe lässt sich beim Aufstieg nicht weiter ausbauen
pruef('Waffenkiste darf fremde Waffe geben; danach darf man sie beim Aufstieg weiter ausbauen',await js(()=>{const L=lauf;L.karte={};L.wahl=null;const k=beuteVerrueckt().find(q=>!darf(q)&&beuteDarf(L,q));beuteStufe(L,k);const hat=L.karte[k],im=arenaTopf(L).includes(k);L.karte={};return[hat,im]}),[1,true]);
// Grosse Kiste
await js(()=>{window.ruhe=(n=45)=>{for(let i=0;i<n;i++){const L=lauf;L.offen=0;L.wahl=null;L.paktWahl=null;L.truhe=null;L.unverw=999;L.atem=999;L.W=null;L.geg=L.geg.filter(g=>g.boss);arenaSchritt(L,1/30)}};
 window.kiste=()=>{const L=lauf;L.grossWahl=L.gottWahl=null;if(L.beute)L.beute.kisten=[];HI.szene(5,{});L.welle=5;L.x=L.y=ARENA_WELT/2;L.vx=L.vy=0;arenaBossHer(L,ARENA_GOETTER.liste[0]);L.bossIntro=null;const g=L.boss;g.x=L.x+150;g.y=L.y;arenaBossTot(L,g);ruhe();const K=L.beute.kisten.find(k=>k.art==='gross');L.x=K.x;L.y=K.y;ruhe(3);return !!L.grossWahl}});
pruef('Grosse Kiste offen: Pakete nur aus dem Build',await js(()=>[kiste(),lauf.grossWahl.p.flatMap(q=>q.k).filter(k=>!darf(k)),lauf.grossWahl.p.flatMap(q=>q.k).length>0]),[true,[],true]);
await bild('build_kiste');
pruef('200x Pakete ziehen und würfeln: nie abgewählt',await js(()=>{const L=lauf,b=new Set();let n=0;for(let i=0;i<200;i++){L.karte={};for(const q of grossPakete(L))for(const k of q.k){n++;if(!darf(k))b.add(k)}}L.wuerfe=3;for(let i=0;i<3;i++){L.grossWahl.t=2;grossWuerfeln(L);L.grossWahl.p.flatMap(q=>q.k).forEach(k=>{if(!darf(k))b.add(k)})}return[[...b],n>300]}),[[],true]);
await js(()=>{for(let i=0;i<30;i++)arenaSchritt(lauf,1/30);grossNehmen(lauf,0);for(let i=0;i<60;i++)arenaSchritt(lauf,1/30)});
pruef('Paket genommen: nur Build-Karten in der Tasche',await js(()=>[!!lauf.grossWahl,Object.keys(lauf.karte).filter(k=>lauf.karte[k]&&!darf(k))]),[false,[]]);
await js(()=>{window.texte=[];const a=arenaText;arenaText=function(x,s,...r){texte.push(String(s));return a.call(this,x,s,...r)};arenaPause()});
pruef('Pause zeigt «Build: Gift» (schmal eine, breit zwei Zeilen)',await bis(()=>texte.includes('Build: Gift')||texte.includes('Build:')&&texte.includes('Gift'),3000));await wart(200);await bild('build_pause');
await js(()=>{arenaPause();arenaAussteigen(lauf);const L=lauf;for(let i=0;i<360&&lauf===L&&!L.fertig;i++)arenaSchritt(L,1/30)});await bis(()=>!lauf,8000);
// Speichern, Laden, Export/Import
await js(()=>sichern());await p.reload();await t.bereit();pruef('nach Neuladen derselbe Stand',await zustand(),gesichert);
pruef('Export/Import behält die Builds',await js(()=>{const x=debugAusText(debugAlsText(S));return JSON.stringify(laden(JSON.stringify(x.stand||x)).arena.builds)}),gesichert);
pruef('kaputter Wert fällt auf «Alles»',await js(()=>{const o=JSON.parse(JSON.stringify(S));o.arena.builds={aktiv:9,liste:'x'};return laden(JSON.stringify(o)).arena.builds.aktiv}),0);
// Wieder «Alles»
await js(()=>{S.arena.figur='magier';zeige('spielen')});await t.druck('#buildAuf');await t.druck('#buildReiter button[data-nr="0"]');await t.druck('#buildZu');await bis(()=>$('buildAuf').querySelector('b').textContent.startsWith('Build: A'),2000);
pruef('«Alles» gewählt, Build 1 bleibt gespeichert',await js(()=>[S.arena.builds.aktiv,$('buildAuf').querySelector('b').textContent,S.arena.builds.liste[0].aus.length]),[0,'Build: '+T('Alles','All'),JSON.parse(gesichert).liste[0].aus.length]);
await js(()=>spielStart());await bis(()=>lauf&&lauf.t>.2,8000);
pruef('Runde mit «Alles»: ohne Filter',await js(a=>{const L=lauf,g=new Set();for(let i=0;i<200;i++){L.wahl=null;if(arenaKartenZiehen(L,'level'))L.wahl.k.forEach(k=>g.add(k))}L.wahl=null;return[L.buildAus.length,a.filter(k=>g.has(k)).length>20]},JSON.parse(gesichert).liste[0].aus),[0,true]);
});
