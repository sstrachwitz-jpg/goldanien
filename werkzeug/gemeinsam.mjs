/* gemeinsame Helfer fuer die Werkzeuge */
import fs from 'fs';import path from 'path';import zlib from 'zlib';import {webcrypto as W,createHash} from 'crypto';import {createRequire} from 'module';import {fileURLToPath} from 'url';
export const ORT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')+'/',Q=ORT+'quelle/';
export const {bauen,noetig}=createRequire(import.meta.url)('../start/lader.js');
/* diese Dateien liegen offen im Projekt, alles andere nur verschlossen */
export const offen=p=>/^schriften\//.test(p)||p==='css/schriften.css';
/* diese Dateien gibt es nur mit dem Entwickler-Passwort */
export const nurEntw=p=>/^js\/entwickler\//.test(p);
export const kopf=['kopf','stil','seite','bilder','schriften','sprachen','start','bibliothek','spiel'];
export function aufbau(){const A=Object.fromEntries(kopf.map(k=>[k,[]]));let k='';fs.readFileSync(ORT+'aufbau.txt','utf8').split('\n').forEach((z,i)=>{z=z.trim();if(!z||z[0]==='#')return;const m=/^\[(\w+)\]$/.exec(z);if(m){k=m[1];if(!A[k])throw Error('aufbau.txt Zeile '+(i+1)+': Bereich '+k+' gibt es nicht');return}A[k].push(z)});return A}
export const quelle=p=>(offen(p)?ORT:Q)+p;
export const lies=p=>/\.(webp|woff2)$/.test(p)?new Uint8Array(fs.readFileSync(quelle(p))):fs.readFileSync(quelle(p),'utf8');
export const summe=b=>createHash('sha256').update(b).digest('hex').slice(0,16);
export function dateien(o,b=''){if(!fs.existsSync(o))return[];return fs.readdirSync(o,{withFileTypes:true}).sort((a,c)=>a.name<c.name?-1:1).flatMap(e=>e.isDirectory()?dateien(o+'/'+e.name,b+e.name+'/'):[b+e.name])}
export const plan=()=>JSON.parse(fs.readFileSync(ORT+'plan.json','utf8'));
/* Die Passwoerter stehen nirgends im Projekt: PW=... (Spiel) und PWE=... (Entwickler) davorschreiben. Beide benutzen dasselbe Salz, so prueft die Anmeldeseite beide mit einer Rechnung */
export async function rohSchluessel(w){const p=(w||'').normalize('NFKC').toLowerCase().replace(/[\s\-\u2010-\u2015_.]+/g,'');if(!p)throw Error('Bitte mit Passwort starten: PW="..." PWE="..." node '+process.argv[1]);const s=plan().schloss;
 const k=await W.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);return Buffer.from(await W.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Buffer.from(s.s,'base64'),iterations:s.n},k,256))}
export const aes=r=>W.subtle.importKey('raw',r,'AES-GCM',false,['encrypt','decrypt']);
export const schluessel=async()=>aes(await rohSchluessel(process.env.PW));
const art=(iv,p)=>({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(p)});
export async function zu(k,p,u){const iv=W.getRandomValues(new Uint8Array(12));return Buffer.concat([iv,Buffer.from(await W.subtle.encrypt(art(iv,p),k,zlib.deflateRawSync(u,{level:9,memLevel:9})))])}
/* Kaestchen: der Spiel-Schluessel, verschlossen mit dem Entwickler-Schluessel */
export async function kasten(kE,r){const iv=W.getRandomValues(new Uint8Array(12));return Buffer.concat([iv,Buffer.from(await W.subtle.encrypt(art(iv,'schloss'),kE,r))]).toString('base64')}
export async function ausKasten(kE,s){const b=Buffer.from(s,'base64');return Buffer.from(await W.subtle.decrypt(art(b.subarray(0,12),'schloss'),kE,b.subarray(12)))}
/* Shop-Listen der Werkstatt: shop/<Nummer>.txt */
export async function shopListe(k,t){const b=Buffer.from(t.replace(/\s+/g,''),'base64'),u=Buffer.from(await W.subtle.decrypt(art(b.subarray(0,12),'shop'),k,b.subarray(12)));return JSON.parse((u[0]?zlib.inflateRawSync(u.subarray(5)):u.subarray(5)).toString('utf8'))}
export async function auf(k,p,b){return zlib.inflateRawSync(Buffer.from(await W.subtle.decrypt(art(b.subarray(0,12),p),k,b.subarray(12))))}
export const schreib=(f,b)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b)};
