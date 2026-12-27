/* Pruefen, verschliessen, Bauplan schreiben:  PW="..." node werkzeug/schliessen.mjs
   Nur was sich geaendert hat, wird neu verschlossen. Danach committen und pushen. */
import fs from 'fs';import vm from 'vm';import {ORT,Q,aufbau,offen,quelle,lies,summe,dateien,plan,schluessel,zu,auf,schreib} from './gemeinsam.mjs';
const A=aufbau(),alle=Object.values(A).flat(),F=[];
/* ---- Pruefen ---- */
for(const p of alle)if(!fs.existsSync(quelle(p)))F.push('fehlt: '+p);
alle.filter((p,i)=>alle.indexOf(p)!==i).forEach(p=>F.push('doppelt in aufbau.txt: '+p));
for(const o of['js','css','seite','sprachen','bilder','bibliothek'])for(const f of dateien(Q+o))if(!alle.includes(o+'/'+f))F.push('steht nicht in aufbau.txt: '+o+'/'+f);
if(!F.length){for(const p of[...A.start,...A.bibliothek,...A.spiel,...A.sprachen])if(/<\/script|<!--/i.test(lies(p)))F.push('darf nicht vorkommen (</script oder <!--): '+p);
 const Z=A.sprachen.map(p=>lies(p).split('\n').length);if(new Set(Z).size>1)F.push('Sprachlisten sind verschieden lang: '+Z.join(', '));
 for(const p of[...A.start,...A.bibliothek])try{new vm.Script(lies(p),{filename:p})}catch(e){F.push(p+': '+e.message)}
 /* das Spiel ist ein gemeinsamer Raum: zusammen pruefen, Fehler in der richtigen Datei melden */
 const T=A.spiel.map(lies);try{new vm.Script(T.join(''),{filename:'spiel'})}catch(e){let z=+(/^spiel:(\d+)/.exec(e.stack)||[])[1]||0,i=0;while(i<T.length-1){const n=T[i].split('\n').length-1;if(z<=n)break;z-=n;i++}F.push(A.spiel[i]+' Zeile '+z+': '+e.message)}}
if(F.length){console.log(F.join('\n')+'\nNichts verschlossen.');process.exit(1)}
/* ---- Verschliessen ---- */
const k=await schluessel(),alt=plan();let neu=0,gleich=0,weg=0;
const einer=async(p,u)=>{const z=ORT+p+'.enc';let b=null;if(fs.existsSync(z)){b=fs.readFileSync(z);let t;try{t=await auf(k,p,b)}catch(e){console.log('Das Passwort passt nicht zu '+p+'.enc');process.exit(1)}if(!t.equals(u))b=null}if(b)gleich++;else{b=await zu(k,p,u);schreib(z,b);neu++}return b};
const P={spiel_name:'GOLDORIA',version:'',schloss:alt.schloss};
for(const b in A){P[b]=[];for(const p of A[b]){const u=fs.readFileSync(quelle(p));if(offen(p))P[b].push({p,g:u.length,h:summe(u)});else{const e=await einer(p,u);P[b].push({p,g:e.length,h:summe(e),z:u.length})}}}
const v=/SVER='([^']+)'/.exec(A.spiel.map(lies).join(''));if(!v)throw Error('SVER fehlt');P.version=v[1];
const N=[...['tests','notizen'].flatMap(o=>dateien(Q+o).filter(f=>/\.(js|mjs|py|sh|txt|md|json)$/.test(f)).map(f=>o+'/'+f))];for(const p of N)await einer(p,fs.readFileSync(Q+p));
/* was es in quelle/ nicht mehr gibt, kommt auch verschlossen weg */
const soll=new Set([...alle.filter(p=>!offen(p)),...N].map(p=>p+'.enc'));for(const o of['css','seite','bilder','sprachen','js','bibliothek','tests','notizen'])for(const f of dateien(ORT+o)){const p=o+'/'+f;if(p.endsWith('.enc')){if(!soll.has(p)){fs.unlinkSync(ORT+p);weg++}}else if(!alle.includes(p)&&p!=='css/anmeldung.css'){console.log('ACHTUNG, liegt offen im Projekt: '+p);process.exitCode=1}}
fs.writeFileSync(ORT+'plan.json','{\n'+Object.entries(P).map(([a,b])=>JSON.stringify(a)+': '+(Array.isArray(b)?'[\n'+b.map(x=>' '+JSON.stringify(x)).join(',\n')+'\n]':JSON.stringify(b))).join(',\n')+'\n}\n');
/* Startseite: Pruefsummen in den Adressen, damit niemand alte Dateien behaelt */
let h=fs.readFileSync(ORT+'index.html','utf8');h=h.replace(/((?:css|start)\/[\w-]+\.(?:css|js))\?v=\w+/g,(m,f)=>f+'?v='+summe(fs.readFileSync(ORT+f)).slice(0,10));fs.writeFileSync(ORT+'index.html',h);
const s=Object.values(P).filter(Array.isArray).flat();console.log('Version '+P.version+': '+s.length+' Teile, '+(s.reduce((a,x)=>a+x.g,0)/1e6).toFixed(2)+' MB | neu verschlossen '+neu+', unverändert '+gleich+', entfernt '+weg);
