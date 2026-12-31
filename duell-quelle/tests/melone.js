// Wassermelone (fig/63_frucht_melone.js, zusatz/64_fig_melone.js, 6.05): wählbar, Kern-Salve, Rollen, Kernspaltung, Item, Schau, alter Stand, Texte. --breite 375|1280 --sprache de|en
const {lauf,arg}=require('./_lib'),fs=require('fs'),breite=+arg('breite',375),sprache=arg('sprache','de'),en=sprache==='en',ID='frucht_melone';
lauf({team:true,breite,hoehe:breite<700?760:800,sprache,stand:{muenzen:500,figur:'tasse',sammlung:{tasse:1}}},async t=>{const{js,pruef,bis,wart}=t;await js(fs.readFileSync(__dirname+'/_arena.js','utf8'));await js(fs.readFileSync(__dirname+'/_frucht.js','utf8'));
pruef('alter Stand ohne Melone lädt, sie ist nicht frei',await js(id=>[!!FIG[id],arenaFrei(id),FIGUREN.filter(f=>f.id===id).length],ID),[true,false,1]);
pruef('Ultra rare, Familie Früchte, Traits',await js(id=>[FIG[id].st,STUFEN[FIG[id].st].name,familie(id),traitsVon(id).join()],ID),[4,'Ultra rare','frucht','frucht,tiefsee,glut']);
pruef('kommt aus dem normalen Topf ihrer Seltenheit und hat eine Schau',await js(id=>[zieheFest(4,id,4000),!!EFFEKTE[id]],ID),v=>v[0]&&v[1]);
pruef('Texte',await js(id=>[FIG[id].name,TX(ARENA_FIG[id].angriff.name),TX(ARENA_FIG[id].spezial.name),TX(ARENA_NEU['eigen_'+id].name)],ID),en?['Watermelon','Seed Burst','Seed Fission','Melon Baller']:['Wassermelone','Kern-Salve','Kernspaltung','Kugelausstecher']);
if(en)pruef('kein deutscher Rest',await js(id=>fruchtTexte(id).concat(['KERNSPALTUNG!','Wieder ganz.','Nein.','Picknick']).filter(s=>/[äöüß]|\b(Kern|Schnitz|Sie |Spuckt|Mehr|Stufe|Wieder|Nein|Säure|Holt|Geheim|GEHEIM|Streng|Ausgepresst|Sauer|Hatschi|Gesundheit|Heil|Du )/.test(TX(s))),ID),[]);
await js(id=>{S.sammlung[id]=1;S.arena.auto=false;zeige('spielen');arenaZeigen()},ID);await wart(200);
pruef('steht in der Figuren-Auswahl und lässt sich antippen',await js(id=>{const k=[...document.querySelectorAll('#arenaKarten .karte')].find(b=>b.dataset.id===id);if(!k)return'fehlt';k.click();return arenaFigurId()},ID),ID);
await js(()=>spielStart());await bis(()=>lauf&&lauf.t>.3,8000);pruef('echter Start',await js(()=>[lauf.id,lauf.F.eigen]),[ID,true]);await js(()=>{lauf.pause=true});
// Kern-Salve
pruef('Salve: so viele Kerne wie werte.kerne, dicht nacheinander',await js(id=>{const L=fr(id,[[120,0]]);L.waffe=0;const war=new Set;for(let i=0;i<24;i++){fz(L,1/60);for(const s of L.schuss)if(s.art===id)war.add(s)}return war.size===L.werte.kerne},ID));
pruef('Salve trifft das nächste Ziel und macht Schaden',await js(id=>{const L=fr(id,[[90,0],[-170,0]]);L.waffe=0;fz(L,.9);return[weg(L.G[0])>0,weg(L.G[1])]},ID),[true,0]);
// Rollen
pruef('Stehen: rollt nicht. Laufen: rollt nach kurzem Anlauf',await js(id=>{const a=fz(fr(id,[]),1.5).merk.rollt,L=fr(id,[]);let t=0;while(!L.merk.rollt&&t<3){laufe(L,1/60);t+=1/60}return[!!a,t]},ID),v=>!v[0]&&v[1]>.6&&v[1]<1.3);
pruef('rollend walzt sie, wen sie berührt; stehend nicht',await js(id=>{const q=roll=>{const L=fr(id,[[24,0]]);if(roll){L.merk.rollt=true;L.merk.w=0;for(let i=0;i<6;i++){L.merk.roll=1;fz(L,1/60)}}else fz(L,.1);return weg(L.G[0])};return[q(true)>0,q(false)]},ID),[true,0]);
pruef('bleibt sie stehen, steht sie bald wieder auf',await js(id=>{const L=fr(id,[]);laufe(L,1.5);const a=L.merk.rollt;fz(L,.6);return[a,L.merk.rollt]},ID),[true,false]);
// Spezial
pruef('Kernspaltung: trifft rundum, sie ist solange unverwundbar, danach wieder ganz',await js(id=>{const L=fr(id,[[60,0],[0,75],[-85,0],[0,-80]]);L.spezT=0;let u=0,n=0;for(let i=0;i<90;i++){const v=L.unverw;fz(L,1/60,true);if(L.merk.platzT&&L.t-L.merk.platzT<MELO.platz.weg){n++;if(L.unverw>0)u++}if(L.spezT<5)L.spezT=99}return[L.G.every(g=>weg(g)>0),L.stat.von.spezial>0,n>60,u===n,L.merk.zu]},ID),[true,true,true,true,true]);
pruef('Schnitze kommen zurück: wer im Weg steht, wird mehrmals getroffen',await js(id=>{const L=fr(id,[[Math.cos(Math.PI/8)*100,Math.sin(Math.PI/8)*100]]);let n=0,v=0;L.spezT=0;for(let i=0;i<90;i++){fz(L,1/60);if(L.spezT<5)L.spezT=99;const w=weg(L.G[0]);if(w-v>L.werte.schaden*L.werte.schnitzS*.8)n++;v=w}return n},ID),v=>v>=2);
pruef('trifft einen Boss',await js(id=>bossTrifft(id),ID));
// Item, Echo, Mini-Ich, Bild
pruef('Kugelausstecher: Stufe 5 gibt 5 Kerne mehr und Durchschuss',await js(id=>{const L=fr(id,[]);nimmItem(L,5);const W=ARENA_FIG[id].werte;return[L.werte.kerne-W.kerne,L.werte.durch-W.durch]},ID),[5,1]);
pruef('Echo und Mini-Ich laufen mit',await js(id=>miniEcho(id),ID),[true,true]);
pruef('das gemeinsame Figurenbild bleibt heil',await js(id=>bildHeil(id),ID));
pruef('Schau läuft durch und zeigt etwas, auch quer',await js(id=>schauHeil(id),ID),[]);
await t.p.emulateMedia({reducedMotion:'reduce'});pruef('weniger Bewegung: Schau ohne Beben',await js(id=>[ruhig.matches,schauBeben(id)],ID),[true,0]);await t.p.emulateMedia({reducedMotion:'no-preference'});
await js(id=>{const L=fr(id,Array.from({length:30},(_,i)=>[Math.cos(i*2.4)*(60+i*4),Math.sin(i*2.4)*(60+i*4)]));L.waffe=0;fz(L,1);arenaMalen(L,1);L.pause=true;lauf=L},ID);await wart(120);await t.bild('arena');await js(()=>AR.ende());
});
