'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const {once}=require('node:events');
const {createServer}=require('../server');
const ROOT=path.join(__dirname,'..');
const code=fs.readFileSync(path.join(ROOT,'questions.js'),'utf8');
const extra=fs.readFileSync(path.join(ROOT,'questions-extra.js'),'utf8');
const sandbox={window:{}};
vm.runInNewContext(code,sandbox,{timeout:5000});
const bank=sandbox.window.USTAZMIND_QUESTIONS;
const base=bank.slice();
vm.runInNewContext(extra,sandbox,{timeout:5000});
const {BLOCKS,SLOT}=require('../tools/build-questions');
const validQ=([key,prompt,opts,correct])=>{
 assert.equal(typeof key,'string');
 assert.equal(typeof prompt,'string');assert.ok(prompt.trim().length>3);
 assert.equal(opts.length,4);
 for(const value of opts)assert.ok(typeof value==='string'&&value.trim());
 assert.equal(new Set(opts).size,4);
 assert.ok(Number.isInteger(correct)&&correct>=0&&correct<4);
};
test('20 пәннің әрқайсысында 100 сұрақ және бір дұрыс жауап бар',()=>{
 assert.equal(base.length,2000);
 const by=new Map();
 for(const q of base){validQ(q);by.set(q[0],(by.get(q[0])||0)+1)}
 assert.equal(by.size,20);
 assert.ok([...by.values()].every(n=>n===100));
});
test('алғашқы 2000 сұрақтың нөмірі мен мазмұны өзгерген жоқ (2026 Конституциясы бойынша 2 сұрақтың мәтіні жаңартылды; нөмірлер сол күйі)',()=>{
 const h=crypto.createHash('sha256').update(JSON.stringify(base)).digest('hex');
 assert.equal(h,'03366eae6e050b3f0d0385ec9c6187fbd0afaebf211bc0cd74c3903010a8eea3');
});
test('блок сұрақтары өз нөмір аралығында және дұрыс пішімде',()=>{
 const ranges=new Map(BLOCKS.map(([k,b])=>[k,b]));
 let n=0;
 bank.forEach((q,id)=>{
  if(id<2000)return;
  n++;validQ(q);
  assert.ok(ranges.has(q[0]),`белгісіз блок: ${q[0]}`);
  const b=ranges.get(q[0]);assert.ok(id>=b&&id<b+SLOT,`${q[0]}: ${id}`);
 });
 assert.ok(n>=0);
 // Сервер қабылдайтын нөмір шегі (mistakes.question_id SMALLINT UNSIGNED).
 assert.ok(bank.length<=65536);
});
test('блоктар мен пәндер серверде де, сайтта да тіркелген, нөмір аралықтары қиылыспайды',()=>{
 const {SUBJECTS}=require('../backend/security');
 const src=fs.readFileSync(path.join(ROOT,'script.js'),'utf8');
 const lines=src.match(/^const SUBJ=([^\n]+)$/m)[1]+src.match(/^const BLOCK_SUBJ=([^\n]+)$/m)[1];
 // ТжКБ мамандықтарының (tv+код) атауы tvet.js-те, сондықтан тек серверде тіркелгені тексеріледі.
 for(const [k] of BLOCKS){assert.ok(SUBJECTS.includes(k),k);if(!k.startsWith('tv'))assert.match(lines,new RegExp(`\\b${k}:\\[ico\\(`),k)}
 const bases=BLOCKS.map(b=>b[1]).sort((a,b)=>a-b);
 assert.ok(bases[0]>=2000);
 bases.forEach((b,i)=>{if(i)assert.ok(b-bases[i-1]>=SLOT)});
 assert.equal(new Set(BLOCKS.map(b=>b[0])).size,BLOCKS.length);
 assert.ok(bases[bases.length-1]+SLOT<=65536);
});
test('questions-extra.js questions-src/*.txt файлдарымен сәйкес (npm run questions орындалған)',()=>{
 const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'um-')),'out.js');
 execFileSync(process.execPath,[path.join(ROOT,'tools','build-questions.js')],{env:{...process.env,USTAZMIND_QUESTIONS_OUT:tmp},stdio:'pipe'});
 assert.equal(fs.readFileSync(tmp,'utf8'),extra,'questions-src өзгерген: npm run questions орындаңыз');
});
test('сұрақ файлдары статикалық сайтта қолжетімді, ал дереккөздер мен құралдар жабық',async()=>{
 const server=createServer({env:{}});server.listen(0,'127.0.0.1');await once(server,'listening');
 try{
  const b=`http://127.0.0.1:${server.address().port}`;
  for(const [f,body] of [['/questions.js',code],['/questions-extra.js',extra]]){
   const resp=await fetch(b+f);
   assert.equal(resp.status,200,f);
   assert.match(resp.headers.get('content-type'),/javascript/);
   assert.equal((await resp.text()).length,body.length);
  }
  for(const f of ['/questions-src/ppn.txt','/tools/build-questions.js'])assert.equal((await fetch(b+f)).status,404,f);
  const page=await fetch(b+'/');assert.equal(page.status,200);
  const html=await page.text();
  assert.match(html,/questions\.js/);assert.match(html,/questions-extra\.js/);
 }finally{await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()))}
});
