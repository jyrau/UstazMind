'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {once}=require('node:events');
const {createServer}=require('../server');
const ROOT=path.join(__dirname,'..');
const TVET=require('../tvet.js');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');

test('ТжКБ: 230 мамандық, коды 8 цифр, қайталанбайды, әрқайсысы өз саласында',()=>{
 assert.equal(TVET.list.length,230);
 const codes=TVET.list.map(x=>x[0]);
 assert.equal(new Set(codes).size,codes.length);
 for(const [c,n] of TVET.list){
  assert.match(c,/^\d{8}$/,c);
  assert.ok(typeof n==='string'&&n.length>1&&n.length<=200&&!/[<>"&]/.test(n),c);
  assert.ok(TVET.fields.some(f=>f[0]===c.slice(0,2)),c);
 }
 for(const [f] of TVET.fields)assert.ok(codes.some(c=>c.startsWith(f)),f);
});

test('tvet.js браузерде де жүктеледі (window.USTAZMIND_TVET)',()=>{
 const sandbox={self:{}};
 vm.runInNewContext(read('tvet.js'),sandbox,{timeout:5000});
 assert.equal(sandbox.self.USTAZMIND_TVET.list.length,TVET.list.length);
});

test('ТжКБ кілттері серверде тіркелген және дерекқор бағанына (VARCHAR 20) сыяды',()=>{
 const {SUBJECTS,validSubject}=require('../backend/security');
 for(const [c] of TVET.list){const k='tv'+c;assert.ok(validSubject(k),k);assert.ok(k.length<=20,k)}
 assert.ok(validSubject('math')&&!validSubject('tv00000000'));
 assert.equal(new Set(SUBJECTS).size,SUBJECTS.length);
});

test('script.js: мамандықтар «ТжКББ» тобында, жалпы тізім мен басты беттің санына араласпайды',()=>{
 const src=read('script.js');
 assert.match(src,/const MAIN_KEYS=Object\.keys\(SUBJ\);\n[\s\S]*const TVET_KEYS=TVET\.list\.map/);
 assert.match(src,/\$\{cur==='tipo'\?tvetV\(\):''\}/);
 assert.match(src,/if\(!cur\)return `<div class="subs">\$\{list\(MAIN_KEYS\)\}<\/div>`/);
 assert.match(src,/const nS=MAIN_KEYS\.length/);
 assert.equal((src.match(/subjOpts\(/g)||[]).length,4,'тіркелу, профиль (2) және анықтамасы');
 assert.doesNotMatch(src,/Object\.entries\(SUBJ\)/);
});

test('tvet.js сайтқа қосылған: index.html, sw.js, деплой тізімі және сервер',async()=>{
 assert.match(read('index.html'),/<script src="tvet\.js\?v=[^"]+"><\/script><script src="script\.js/);
 assert.match(read('sw.js'),/'tvet\.js'/);
 assert.match(read('deploy-alwaysdata.ps1'),/'tvet\.js'/);
 const server=createServer({env:{}});server.listen(0,'127.0.0.1');await once(server,'listening');
 try{
  const resp=await fetch(`http://127.0.0.1:${server.address().port}/tvet.js`);
  assert.equal(resp.status,200);
  assert.match(resp.headers.get('content-type'),/javascript/);
  assert.match(await resp.text(),/USTAZMIND_TVET/);
 }finally{await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()))}
});
