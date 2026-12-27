/* Das Projekt wie auf GitHub Pages ausliefern:  node werkzeug/server.mjs [Port]  ->  http://localhost:8080/goldanien/ */
import http from 'http';import fs from 'fs';import path from 'path';import {ORT} from './gemeinsam.mjs';
const T={html:'text/html; charset=utf-8',js:'application/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',woff2:'font/woff2'};
http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(!u.startsWith('/goldanien/')){r.writeHead(404);return r.end()}u=u.slice(11)||'index.html';const f=path.normalize(ORT+u);
 if(!f.startsWith(ORT)||/^(quelle|\.git)(\/|$)/.test(u)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream','cache-control':'max-age=600'});r.end(fs.readFileSync(f))}).listen(+process.argv[2]||8080,function(){console.log('http://localhost:'+this.address().port+'/goldanien/')});
