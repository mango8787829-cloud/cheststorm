// Gemeinsamer Treiber (Ersatz für cdp.ps1): echter Chromium ohne Fenster, echte Maus/Finger. Zeilen «ok» / «FEHLT», am Schluss «Meldungen: n».
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const TB=path.resolve(__dirname,'..'),BILDER=process.env.BILDER||path.join(TB,'arbeit/p');
const wart=ms=>new Promise(r=>setTimeout(r,ms));
// Bekannte Altlast: nur «nicht gefunden» von Dateien, die neben dem Spiel liegen dürfen, aber nicht müssen (siehe requestfailed unten)
const DARF_FEHLEN=/\/(verbrauch|sweat)\.js(\?|$)/;
// Eigener kleiner Server nur auf 127.0.0.1: unter file:// verliert Chromium beim Neuladen manchmal den letzten localStorage-Stand, das sah wie ein Speicherfehler im Spiel aus. --datei öffnet trotzdem als file://
const dienst=spiel=>new Promise(r=>{const s=http.createServer((q,a)=>{if(q.url.split('?')[0]==='/spiel.html'){a.setHeader('content-type','text/html; charset=utf-8');fs.createReadStream(spiel).pipe(a)}else if(q.url==='/favicon.ico'){a.statusCode=204;a.end()}else{a.statusCode=404;a.end()}}).listen(0,'127.0.0.1',()=>{s.unref();r('http://127.0.0.1:'+s.address().port+'/spiel.html')})});
async function seite({spiel,breite=1280,hoehe=900,sprache='',stand={muenzen:100000},direkt=true,ruhig=false,ls=null,vorspann=false,handy=breite<700}){
  fs.mkdirSync(BILDER,{recursive:true});
  const b=await chromium.launch(),c=await b.newContext({viewport:{width:breite,height:hoehe},hasTouch:handy,isMobile:handy,reducedMotion:ruhig?'reduce':'no-preference'}),p=await c.newPage();
  const meld=[],altlast=[];let ok=0,fehlt=0;
  p.on('pageerror',e=>meld.push('AUSNAHME '+(e.stack||e.message).split('\n').slice(0,3).join(' ')));
  p.on('console',m=>{if(m.type()!=='error')return;const u=m.location().url||'';if(/ERR_FILE_NOT_FOUND|404/.test(m.text())&&DARF_FEHLEN.test(u))return altlast.push(path.basename(u));meld.push('KONSOLE '+m.text()+' '+u.slice(-80))});
  // Alles, was nicht zum eigenen kleinen Server geht, wird notiert: Das Spiel braucht kein Netz
  const fremd=[];p.on('request',q=>{const u=q.url();if(!/^(http:\/\/127\.0\.0\.1:|file:|data:|blob:|about:)/.test(u))fremd.push(u.slice(0,120))});
  // ls: rohe Einträge für den Browser-Speicher statt des üblichen Stands ({} = ganz neuer Spieler). vorspann: Vorspann nicht ausschalten
  const s={echt:true,ton:false,pass:{letzter:99999,gezeigt:99999,feld:1,tickets:0,gold:0},...stand};
  const roh=ls||{'truhen-bonk-voll-v1':JSON.stringify(s)};
  await p.addInitScript(({roh,sprache,direkt,vorspann})=>{if(direkt)sessionStorage.setItem('truhen-bonk-direkt','1');if(localStorage.getItem('p-saat'))return;localStorage.setItem('p-saat','1');for(const k in roh)localStorage.setItem(k,roh[k]);if(!vorspann)localStorage.setItem('truhen-bonk-vorspann','{"aus":true}');if(sprache)localStorage.setItem('truhen-bonk-sprache',sprache)},{roh,sprache,direkt,vorspann});
  const t={p,b,handy,meld,altlast,fremd,wart,
    bereit:()=>p.waitForFunction(()=>document.readyState==='complete'&&typeof modus==='function'&&typeof S==='object',null,{timeout:20000}).then(()=>TEAM_AUF&&p.evaluate(()=>{const b=document.getElementById('wegTeam');if(b&&!document.documentElement.classList.contains('wegteam')){const y=scrollY;b.click();scrollTo(0,y)}})),
    js:(f,a)=>p.evaluate(f,a),
    pruef(was,ist,soll=true){const g=typeof soll==='function'?soll(ist):JSON.stringify(ist)===JSON.stringify(soll);if(g){ok++;console.log('ok    '+was)}else{fehlt++;console.log(`FEHLT ${was} : ist <${typeof ist==='string'?ist:JSON.stringify(ist)}>`+(typeof soll==='function'?'':`, soll <${typeof soll==='string'?soll:JSON.stringify(soll)}>`))}return g},
    // Echter Druck auf die Mitte. Vorher prüfen, dass dort wirklich dieses Element liegt: ein verdeckter Knopf ist ein Fehler und kein Klick ins Leere
    /* 6.45: Figuren, Team und Werkstatt liegen hinter «Team», Auto-Play und Regeln hinter «Mehr». Wie ein Mensch zuerst dort tippen, wenn das Ziel noch zu ist */
    async aufklappen(css){const b=await p.evaluate(css=>{const e=document.querySelector(css),H=document.documentElement;if(!e||!document.getElementById('wegTeam')||H.classList.contains('arenalauf')||document.querySelector('dialog[open]'))return'';if(e.closest('#arenaWahl .aspalten')&&!H.classList.contains('wegteam'))return'#wegTeam';if(e.closest('#arenaAuto,#aeAuf')&&!H.classList.contains('wegmehr'))return'#wegMehr';if(e.closest('#wegHeld,#wegPfad,#wegModi')&&H.classList.contains('wegteam'))return'#wegTeam';return''},css);if(b){await t.druck(b);await t.wart(120)}},
    /* gesperrten Modus oder Welt 7/8 wählen: Welten kurz als geschafft zählen, tippen, Stand zurück. Was gewählt ist, bleibt offen */
    async offen(css){await p.evaluate(()=>{window._welten=S.arena.welten;S.arena.welten=Object.fromEntries(wegPfad().map(W=>[W.id,{welle:10,geschafft:true}]));arenaZeigen()});await t.druck(css);await p.evaluate(()=>{S.arena.welten=window._welten;sichern();arenaZeigen()})},
    async druck(css,halten=20){await t.aufklappen(css);const o=await p.evaluate(css=>{const e=document.querySelector(css);if(!e)return{f:'gibt es nicht'};const messen=()=>{const q=e.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2,z=document.elementFromPoint(x,y);return{x,y,f:!q.width?'unsichtbar':e.disabled?'gesperrt':!z||!(e.contains(z)||z.contains(e)&&z.tagName==='LABEL')?'verdeckt von '+(z?z.tagName+'#'+z.id+'.'+z.className:'nichts'):''}};let o=messen();
      // Unter der Leiste oder ausserhalb: hinrollen wie ein Spieler und nochmals schauen. Bleibt es verdeckt, ist es ein Fehler
      if(/verdeckt/.test(o.f)){e.scrollIntoView({block:'center',behavior:'instant'});o=messen()}return o},css);
      if(o.f){t.pruef(`Knopf ${css} drückbar`,o.f,'');return false}if(handy&&halten<100)await p.touchscreen.tap(o.x,o.y);else{await p.mouse.move(o.x,o.y);await p.mouse.down();await wart(halten);await p.mouse.up()}return true},
    async bis(f,ms=5000,a){try{await p.waitForFunction(f,a,{timeout:ms,polling:30});return true}catch(e){if(!/Timeout/.test(e.message))throw e;return false}},
    // Speicher ganz ersetzen und neu laden. sichern() vorher stilllegen, sonst schreibt das alte Spiel beim Schliessen noch
    async neu(roh){await p.evaluate(roh=>{window.sichern=sichern=()=>{};localStorage.clear();localStorage.setItem('p-saat','1');localStorage.setItem('truhen-bonk-vorspann','{"aus":true}');for(const k in roh)localStorage.setItem(k,roh[k])},roh);await p.reload();await t.bereit()},
    // Sichtbarer Text samt aria-label, title, placeholder, der auf das Muster passt
    texte:(muster,css='body')=>p.evaluate(([m,css])=>{const re=new RegExp(m,'i'),aus=new Set(),w=document.querySelector(css),wo=e=>(e.closest('[id]')||{}).id+': ',nimm=(s,e)=>{s=(s||'').trim();if(s&&re.test(s)&&e.checkVisibility({visibilityProperty:true}))aus.add(wo(e)+s.slice(0,100))};if(!w)return['fehlt '+css];const T=document.createTreeWalker(w,NodeFilter.SHOW_TEXT);while(T.nextNode()){const e=T.currentNode.parentElement;if(e&&!e.closest('script,style'))nimm(T.currentNode.data,e)}for(const e of w.querySelectorAll('[aria-label],[title],[placeholder]'))for(const a of['aria-label','title','placeholder'])nimm(e.getAttribute(a),e);return[...aus]},[muster,css]),
    bild:n=>p.screenshot({path:path.join(BILDER,n+'.png')}),
    quer:()=>p.evaluate(()=>{const w=innerWidth,d=document.documentElement;if(d.scrollWidth<=w&&visualViewport.scale>=.999)return'';return'Seite '+d.scrollWidth+' statt '+w+': '+[...document.querySelectorAll('body *')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&q.right>w+1}).slice(0,4).map(e=>e.tagName+'#'+e.id+'.'+(e.className.baseVal??e.className)).join(', ')}),
    async zu(){await b.close();return{ok,fehlt}}};
  // Nach einer Runde nimmt das Spiel seinen Verlaufseintrag für die Zurück-Taste mit history.back() zurück (90_einstieg.js, bis 100 ms später). Fällt das in ein begonnenes Neuladen, bricht Chromium es ab (net::ERR_ABORTED). Darum zuerst kurz warten, bis der Eintrag weg ist
  {const neuLaden=p.reload.bind(p);p.reload=async o=>{await p.waitForFunction(()=>{try{return !!lauf||!(history.state&&history.state.einstieg)}catch(e){return true}},null,{timeout:1500,polling:20}).catch(()=>{});return neuLaden(o)}}
  await p.goto(process.argv.includes('--datei')?'file://'+path.resolve(spiel):await dienst(path.resolve(spiel)));await t.bereit();return t}
// Rahmen je Test: Meldungen zählen als Fehler, Absturz des Tests heisst TESTFEHLER (nicht Spielfehler), Exitcode 1/2
let TEAM_AUF=false;   // lauf({team:true}): Test misst im Figuren-Bereich, darum «Team» nach jedem Laden öffnen (6.45)
async function lauf(opt,fn){TEAM_AUF=!!opt.team;const t0=Date.now();let t,aus=0;try{t=await seite({spiel:process.argv[2]||path.join(TB,'spiel.html'),...opt});await fn(t);t.pruef('keine Konsolenfehler',[...new Set(t.meld)].slice(0,6),[]);if(t.altlast.length)console.log('BEKANNT fehlt neben dem Spiel: '+[...new Set(t.altlast.map(x=>x.split('?')[0]))]);const r=await t.zu();console.log(`Meldungen: ${t.meld.length}`);console.log(`ENDE ok ${r.ok} FEHLT ${r.fehlt} in ${((Date.now()-t0)/1000).toFixed(1)} s`);aus=r.fehlt?1:0}catch(e){console.log('TESTFEHLER '+(e.stack||e).split('\n').slice(0,6).join(' | '));if(t){console.log('Meldungen: '+t.meld.length,[...new Set(t.meld)].slice(0,4).join(' || '));await t.b.close().catch(()=>{})}aus=2}process.exit(aus)}
const arg=(n,std)=>{const i=process.argv.indexOf('--'+n);return i<0?std:process.argv[i+1]};
module.exports={lauf,wart,arg,TB,BILDER};
