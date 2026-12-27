/* Alle verschlossenen Teile lesbar nach quelle/ legen:  PW="..." node werkzeug/oeffnen.mjs
   Eigene Aenderungen in quelle/ bleiben stehen; mit --neu werden sie ersetzt. */
import fs from 'fs';import {ORT,Q,dateien,schluessel,auf,schreib} from './gemeinsam.mjs';
const k=await schluessel(),neu=process.argv.includes('--neu');let n=0,b=0;
for(const o of['css','seite','bilder','sprachen','js','bibliothek','tests','notizen'])for(const f of dateien(ORT+o)){if(!f.endsWith('.enc'))continue;const p=o+'/'+f.slice(0,-4),t=await auf(k,p,fs.readFileSync(ORT+o+'/'+f));
 if(fs.existsSync(Q+p)&&!fs.readFileSync(Q+p).equals(t)&&!neu){b++;console.log('geändert, bleibt:',p);continue}schreib(Q+p,t);n++}
console.log(n+' Teile liegen offen in quelle/'+(b?', '+b+' eigene Änderungen behalten':''));
