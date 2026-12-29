/* Alle verschlossenen Teile lesbar nach quelle/ legen:  PW="..." PWE="..." node werkzeug/oeffnen.mjs   (ohne PWE bleiben die Entwickler-Teile zu)
   Eigene Aenderungen in quelle/ bleiben stehen; mit --neu werden sie ersetzt. */
import fs from 'fs';import {ORT,Q,dateien,nurEntw,rohSchluessel,aes,schluessel,auf,schreib} from './gemeinsam.mjs';
const k1=await schluessel(),kE=process.env.PWE?await aes(await rohSchluessel(process.env.PWE)):null,neu=process.argv.includes('--neu');let n=0,b=0;
for(const o of['css','seite','bilder','sprachen','js','bibliothek','tests','notizen'])for(const f of dateien(ORT+o)){if(!f.endsWith('.enc'))continue;const p=o+'/'+f.slice(0,-4),k=nurEntw(p)?kE:k1;if(!k){console.log('nur für Entwickler:',p);continue}const t=await auf(k,p,fs.readFileSync(ORT+o+'/'+f));
 if(fs.existsSync(Q+p)&&!fs.readFileSync(Q+p).equals(t)&&!neu){b++;console.log('geändert, bleibt:',p);continue}schreib(Q+p,t);n++}
console.log(n+' Teile liegen offen in quelle/'+(b?', '+b+' eigene Änderungen behalten':''));
