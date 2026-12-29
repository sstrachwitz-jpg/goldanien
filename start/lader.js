/* GOLDORIA – Lader
   1. liest den Bauplan (plan.json), 2. holt alle Teile, 3. schliesst sie mit dem Passwort auf, 4. setzt daraus die Spielseite zusammen.
   Zwei Passwoerter: Das normale oeffnet das Spiel. Das Entwickler-Passwort oeffnet zusaetzlich die Teile mit e:1 (Testwelten, Shop-Werkstatt).
   bauen() wird auch von den Programmen in werkzeug/ benutzt: Getestet wird also dieselbe Seite, die im Internet entsteht. */
(function(){
'use strict';

/* ---------- Seite zusammensetzen: hol(Pfad) liefert Text oder (Schrift, Bild) Bytes ---------- */
const TYP={woff2:'font/woff2',webp:'image/webp'};
function b64(u){let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
function bauen(plan,hol,sprache,entw){
  const alle=k=>plan[k].filter(t=>entw||!t.e).map(t=>hol(t.p)),skript=(t,a)=>'<script'+(a||'')+'>'+t+'</scr'+'ipt>\n',text=(id,t)=>skript(t,' type="text/plain" id="'+id+'"');
  const stil=alle('stil').join('\n').replace(/url\(\.\.\/((?:schriften|bilder)\/[\w-]+\.(\w+))\)/g,(m,p,e)=>'url(data:'+TYP[e]+';base64,'+b64(hol(p))+')');
  return alle('kopf').join('')+'<style>\n'+stil+'</style>\n</head>\n<body>\n'+alle('seite').join('')
    +sprachen(plan,sprache).map(t=>text('gc-sprache-'+kurz(t.p),hol(t.p))).join('')
    +(entw?text('gc-entw','1'):'')
    +alle('start').map(t=>skript(t)).join('')
    +text('gc-bibliothek',alle('bibliothek').join(''))+text('gc-spiel',alle('spiel').join('')+'//# sourceURL=goldoria.js')
    /* die Ladeanzeige startet beides nacheinander und zeigt dazwischen den Balken */
    +skript("['gc-bibliothek','gc-spiel'].forEach(function(i){GCF.auf(function(){var t=document.getElementById(i),s=document.createElement('script');s.textContent=t.textContent;t.remove();document.body.appendChild(s)})})")
    +'</body>\n</html>\n'}
const kurz=p=>p.replace(/^.*\/|\.\w+$/g,''),sprachen=(plan,l)=>plan.sprachen.filter(t=>kurz(t.p)==='de'||kurz(t.p)===l);
/* welche Teile gebraucht werden: alles, aber nur Deutsch und die gewaehlte Sprache, Entwickler-Teile nur mit Entwickler-Zugang */
const noetig=(plan,l,entw)=>['kopf','stil','seite','start','bibliothek','spiel','bilder','schriften'].flatMap(k=>plan[k]).filter(t=>entw||!t.e).concat(sprachen(plan,l));

if(typeof module!=='undefined'&&module.exports){module.exports={bauen,noetig,sprachen};return}

/* ---------- Anmeldeseite ---------- */
const TX={de:['Passwort','Zeigen','Verbergen','Auf diesem Gerät merken','Spielen','Spiel wird geladen …','Passwort wird geprüft …','Das Passwort stimmt nicht. Versuch es noch einmal.','Bitte gib das Passwort ein.','Dieser Browser ist zu alt für das Spiel. Bitte aktualisiere ihn.','Das Spiel wurde nicht ganz geladen. Prüf dein Internet und lade die Seite neu.','Gib das Entwickler-Passwort ein.','Zurück zum Spiel'],
en:['Password','Show','Hide','Remember on this device','Play','Loading the game …','Checking the password …','That password is not right. Please try again.','Please enter the password.','This browser is too old for the game. Please update it.','The game did not load completely. Check your internet and reload the page.','Enter the developer password.','Back to the game'],
fr:['Mot de passe','Afficher','Masquer','Retenir sur cet appareil','Jouer','Chargement du jeu …','Vérification du mot de passe …','Ce mot de passe n’est pas le bon. Réessaie.','Entre le mot de passe.','Ce navigateur est trop ancien pour le jeu. Mets-le à jour.','Le jeu n’a pas été chargé en entier. Vérifie ta connexion et recharge la page.','Entre le mot de passe développeur.','Retour au jeu']};
const $=i=>document.getElementById(i),K='gc-tor',KE='gc-tor-e',C=window.crypto&&crypto.subtle,
 lies=(s,k)=>{try{return window[s].getItem(k)}catch(e){return null}},merk=(s,v,k=K)=>{try{v===null?window[s].removeItem(k):window[s].setItem(k,v)}catch(e){}},
 wart=ms=>new Promise(r=>setTimeout(r,ms)),bin=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)),hex=b=>Array.from(new Uint8Array(b),x=>(x+256).toString(16).slice(1)).join(''),roh=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16)),
 holK=k=>{const v=lies('sessionStorage',k)||lies('localStorage',k);return/^[0-9a-f]{64}$/.test(v||'')?v:null},aes=u=>C.importKey('raw',u,'AES-GCM',false,['decrypt']);
/* gleiche Regel wie im Spiel (js/start/sprache.js): erst der Speicher, dann der Fenstername */
const spiel=(()=>{const w=lies('localStorage','gc-spr')||(/gcspr=(\w\w)/.exec(window.name||'')||[])[1]||'de';return TX[w]?w:'de'})(),
 l=lies('localStorage','gc-spr')||(navigator.language||'de').slice(0,2),t=TX[l]||TX.en;
document.documentElement.lang=TX[l]?l:'en';$('l').textContent=t[0];$('z').textContent=t[1];$('mt').textContent=t[3];$('o').textContent=t[4];
const sag=x=>{$('s').textContent=x||''},frei=()=>{$('o').disabled=false};

/* ---------- Teile holen: jeder hat eine Pruefsumme, dadurch bleibt nichts Altes haengen ---------- */
let geladen=0,ganz=1,zeigen=true,ENTW=false,
 /* Ist das Passwort gemerkt, wird jedes Teil sofort nach dem Laden aufgeschlossen, waehrend die anderen noch unterwegs sind */vorab=null;
async function plan(){for(let n=0;;n++)try{const r=await fetch('plan.json?'+Date.now(),{cache:'no-store'});if(!r.ok)throw Error('plan '+r.status);return await r.json()}catch(e){if(n>3)throw e;await wart(500*2**n)}}
async function teil(q){for(let n=0;;n++)try{
  const r=await fetch(q.p+(q.z?'.enc':'')+'?v='+q.h+(n>1?'&n='+Date.now():''),{cache:n?'reload':'force-cache'});if(!r.ok)throw Error(q.p+' '+r.status);
  const b=await r.arrayBuffer();if(hex(await C.digest('SHA-256',b)).slice(0,16)!==q.h)throw Error(q.p+' passt nicht');
  geladen+=q.g;if(zeigen)sag(t[5]+' '+Math.floor(99*geladen/ganz)+' %');const u=new Uint8Array(b);return{u,o:vorab&&q.z?vorab[q.e?1:0].then(k=>auf(k,q,u)).catch(()=>null):null}}catch(e){if(n>3)throw e;await wart(400*2**n)}}
const holen=(L,R)=>{let i=0;const lauf=async()=>{while(i<L.length){const q=L[i++];R.set(q.p,await teil(q))}};return Promise.all(Array.from({length:Math.min(24,L.length)},lauf))};
async function laden(){for(let n=0;;n++){const P=await plan(),L=noetig(P,spiel,ENTW),R=new Map();neuer=neuer||regal(P);geladen=0;ganz=L.reduce((a,q)=>a+q.g,0);
  try{await holen(L,R);return{P,L,R}}
  catch(e){/* waehrend des Ladens kam ein Update heraus: noch einmal mit dem neuen Plan */if(n>1||(await plan()).version===P.version)throw e}}}

/* ---------- Aufschliessen ---------- */
const lesbar=(p,u)=>/\.(webp|woff2)$/.test(p)?u:new TextDecoder().decode(u);
/* Gross und klein, Leerzeichen und Striche sind egal */
const norm=p=>p.normalize('NFKC').toLowerCase().replace(/[\s\-\u2010-\u2015_.]+/g,'');
const ableiten=(p,s)=>C.importKey('raw',new TextEncoder().encode(norm(p)),'PBKDF2',false,['deriveBits']).then(k=>C.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bin(s.s),iterations:s.n},k,256));
/* neue Geraete packen selbst aus, das geht schneller */
async function auspacken(u,n){if(window.DecompressionStream)try{const o=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());if(o.length===n)return o}catch(e){}return entpacker(u,n)}
async function auf(k,q,b){const d=await C.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:new TextEncoder().encode(q.p)},k,b.subarray(12)),u=await auspacken(new Uint8Array(d),q.z);return lesbar(q.p,u)}
async function oeffnen(roh,D,vorher,rohE){const k=await aes(roh),kE=rohE&&await aes(rohE),X=new Map(),zu=D.L.filter(q=>q.z&&!q.e),nurE=kE?D.L.filter(q=>q.e):[];
  const teilAuf=async q=>{const r=D.R.get(q.p);X.set(q.p,r.o&&await r.o||await auf(q.e?kE:k,q,r.u))};
  /* ein kleines Teil zuerst: Stimmt das Passwort nicht, ist hier Schluss */
  X.set(zu[0].p,await auf(k,zu[0],D.R.get(zu[0].p).u));await Promise.all(zu.slice(1).map(teilAuf));
  /* gilt das Entwickler-Passwort nicht mehr, geht das normale Spiel trotzdem auf */
  let entw=nurE.length>0;if(entw)try{await Promise.all(nurE.map(teilAuf))}catch(e){entw=false;merk('sessionStorage',null,KE);merk('localStorage',null,KE)}
  await einraeumen(k);
  const seite=bauen(D.P,p=>X.has(p)?X.get(p):lesbar(p,D.R.get(p).u),spiel,entw);if(vorher)vorher();document.open();document.write(seite);document.close()}

/* ---------- Shop: shop/<Nummer>.txt ist die Liste der Shop-Werkstatt, mit dem Spiel-Schluessel verschlossen. Die hoechste Nummer gilt. ---------- */
let neuer=null;
const shopHab=()=>{try{const q=JSON.parse(lies('localStorage','gc-shop')||'null');return q&&q.d&&q.n>0?q.n|0:0}catch(e){return 0}};
async function regal(P){const L=[],h=shopHab();for(let n=Math.max(1,h+1,P.shop|0),leer=0;leer<1&&L.length<50;n++){if(n<=h)continue;let t=null;try{const r=await fetch('shop/'+n+'.txt?'+Date.now(),{cache:'no-store'});if(r.ok)t=await r.text()}catch(e){}if(t)L.push([n,t]);else if(n>(P.shop|0))leer++}return L}
/* hoechstens anderthalb Sekunden warten: Der Shop darf den Start nie aufhalten */
async function einraeumen(k){try{const L=await Promise.race([neuer||[],wart(1500).then(()=>[])]);for(const[n,t]of L.reverse())try{const a=bin(t.replace(/\s+/g,'')),u=new Uint8Array(await C.decrypt({name:'AES-GCM',iv:a.subarray(0,12),additionalData:new TextEncoder().encode('shop')},k,a.subarray(12))),
    b=u[0]?await auspacken(u.subarray(5),new DataView(u.buffer).getUint32(1,true)):u.subarray(5),q=JSON.parse(new TextDecoder().decode(b));if(q&&q.d){window.localStorage.setItem('gc-shop',JSON.stringify({n,d:q.d}));return}}catch(e){console.warn('shop/'+n+'.txt ist nicht lesbar')}}catch(e){}}

/* Auspacken fuer aeltere Geraete */
function entpacker(b,n){const o=new Uint8Array(n),LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];let p=0,w=0,h=0,q=0;
 const bits=k=>{while(h<k){w|=b[p++]<<h;h+=8}const v=w&((1<<k)-1);w>>>=k;h-=k;return v},baum=L=>{const c=new Uint16Array(16),f=new Uint16Array(17),y=new Uint16Array(L.length);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)f[i+1]=f[i]+c[i];L.forEach((l,i)=>{if(l)y[f[l]++]=i});return{c,y}},sym=t=>{let c=0,f=0,x=0;for(let l=1;l<16;l++){if(!h){w=b[p++];h=8}c|=w&1;w>>>=1;h--;const k=t.c[l];if(c-k<f)return t.y[x+c-f];x+=k;f=(f+k)<<1;c<<=1}throw Error('Datei beschaedigt')};
 for(let last=0;!last;){last=bits(1);const t=bits(2);if(t===0){w=h=0;const l=b[p]|b[p+1]<<8;p+=4;o.set(b.subarray(p,p+l),q);p+=l;q+=l;continue}let A,B;if(t===1){const L=[];for(let i=0;i<288;i++)L.push(i<144?8:i<256?9:i<280?7:8);A=baum(L);B=baum(Array(30).fill(5))}else{const a=bits(5)+257,d=bits(5)+1,c=bits(4)+4,C=Array(19).fill(0),O=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];for(let i=0;i<c;i++)C[O[i]]=bits(3);const T=baum(C),L=[];while(L.length<a+d){const s=sym(T);if(s<16)L.push(s);else{const v=s===16?L[L.length-1]:0;for(let r=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);r--;)L.push(v)}}A=baum(L.slice(0,a));B=baum(L.slice(a))}
  for(;;){let s=sym(A);if(s<256)o[q++]=s;else if(s===256)break;else{s-=257;let l=LB[s]+bits(LX[s]);const d=sym(B),e=DB[d]+bits(DX[d]);while(l--){o[q]=o[q-e];q++}}}}
 return o}

/* ---------- Ablauf ---------- */
if(!C||!window.fetch){sag(t[9]);return}
sag(t[5]);let D=null;
$('z').onclick=()=>{const p=$('p'),a=p.type==='password';p.type=a?'text':'password';$('z').textContent=t[a?2:1];p.focus()};
/* Ist das Passwort schon gemerkt, geht es ohne Eingabe weiter. Sonst kann man schon tippen, waehrend das Spiel laedt */
const schluessel=holK(K),schluesselE=schluessel&&holK(KE),/* aus den Einstellungen: "Als Entwickler anmelden" fragt noch einmal */anm=lies('sessionStorage','gc-anm')==='1';merk('sessionStorage',null,'gc-anm');
const gemerkt=!!schluessel&&!anm;ENTW=!!schluesselE&&!anm;if(schluessel)vorab=[aes(roh(schluessel)),schluesselE?aes(roh(schluesselE)):Promise.reject()];if(vorab)vorab.forEach(q=>q.catch(()=>{}));
if(anm){$('l').textContent=t[11];const z=document.createElement('button');z.type='button';z.id='w';z.textContent=t[12];z.onclick=()=>location.reload();$('o').after(z)}
const L=laden();L.catch(()=>{sag(t[10]);$('o').disabled=true});
$('f').onsubmit=async e=>{e.preventDefault();if($('o').disabled)return;const p=$('p').value;if(!norm(p)){sag(t[8]);$('p').focus();return}
  $('o').disabled=true;zeigen=true;
  try{D=D||await L;zeigen=false;sag(t[6]);const r=await ableiten(p,D.P.schloss),merke=(v,e)=>()=>{const m=$('m').checked;merk('sessionStorage',v);merk('localStorage',m?v:null);merk('sessionStorage',e,KE);merk('localStorage',m?e:null,KE)};
    try{await oeffnen(r,D,merke(hex(r),null));return}catch(x){if(!x||x.name!=='OperationError'||!D.P.schloss.e)throw x}
    /* vielleicht das Entwickler-Passwort: Es schliesst das Kaestchen mit dem Spiel-Schluessel auf */
    const s=bin(D.P.schloss.e),g=new Uint8Array(await C.decrypt({name:'AES-GCM',iv:s.subarray(0,12),additionalData:new TextEncoder().encode('schloss')},await aes(r),s.subarray(12)));
    vorab=null;const M=noetig(D.P,spiel,true).filter(q=>!D.R.has(q.p));if(M.length){await holen(M,D.R);D.L=D.L.concat(M)}
    await oeffnen(g,D,merke(hex(g),hex(r)),r);return}
  catch(x){/* OperationError: der Schluessel passt nicht */if(!x||x.name!=='OperationError'){console.error(x);sag(t[10]);return}}
  sag(t[7]);frei();$('p').focus();$('p').select()};
if(gemerkt)L.then(async d=>{D=d;zeigen=false;try{await oeffnen(roh(schluessel),D,null,schluesselE&&roh(schluesselE))}catch(e){merk('sessionStorage',null);merk('localStorage',null);sag('');frei()}},()=>{});
else{frei();L.then(d=>{D=d;if(zeigen&&!$('o').disabled)sag('')},()=>{})}
})();
