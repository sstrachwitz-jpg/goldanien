/* Eine einzelne Seite zum Testen bauen (nur in quelle/, kommt nie ins Internet):
   node werkzeug/testseite.mjs          -> quelle/test.html mit Pruef-Haken fuer die Tests
   node werkzeug/testseite.mjs --rein   -> quelle/rein.html, genau die Seite, die im Internet entsteht
   Ohne Zusatz ist es die Seite fuer Entwickler (mit Testwelten). Mit --nutzer die fuer alle anderen: quelle/test_nutzer.html, quelle/rein_nutzer.html */
import fs from 'fs';import {Q,aufbau,nurEntw,lies,bauen} from './gemeinsam.mjs';
const A=aufbau(),rein=process.argv.includes('--rein'),E=!process.argv.includes('--nutzer'),P=Object.fromEntries(Object.entries(A).map(([k,L])=>[k,L.map(p=>({p,...(nurEntw(p)?{e:1}:{})}))]));let H=0;
const HK=[["{let a='';try{a=sessionStorage.getItem('gc-los')","window.__G={ev:s=>eval(s)};\n{let a='';try{a=sessionStorage.getItem('gc-los')"],["function frame(now){if(mmHalt(now))","function frame(now){if(window.__RUHE&&!window.__SIM)return;if(mmHalt(now))"],["if(spKamera(dt))spBild();","if(window.__STUMM){}else if(spKamera(dt))spBild();"],["requestAnimationFrame(frame);postDraw();","if(!window.__RUHE)requestAnimationFrame(frame);postDraw();"]];
const hol=p=>{let t=lies(p);if(!rein&&/^js\//.test(p))for(const[a,b]of HK)if(t.includes(a)){t=t.replace(a,()=>b);H++}return t};
/* Tests duerfen jede Sprache waehlen, deshalb alle drei hineinlegen */
let h=bauen(P,hol,'en',E);if(!rein){const t=bauen(P,hol,'fr',E),m=/<script type="text\/plain" id="gc-sprache-fr">[\s\S]*?<\/script>\n/.exec(t)[0];h=h.replace('<script type="text/plain" id="gc-sprache-en">',()=>m+'<script type="text/plain" id="gc-sprache-en">');if(H!==HK.length*2)throw Error('Pruef-Haken passen nicht: '+H)}
else h=bauen(P,hol,process.env.SPRACHE||'de',E);
const z=Q+(rein?'rein':'test')+(E?'':'_nutzer')+'.html';fs.writeFileSync(z,h);console.log(z,(h.length/1e6).toFixed(2)+' MB');
