'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {once} = require('node:events');
const {createServer,cleanMessages} = require('../server');
const key='test-only-google-gemini-key-1234';
async function withServer(options,callback){
 const s=createServer(options);s.listen(0,'127.0.0.1');await once(s,'listening');
 try {return await callback(`http://127.0.0.1:${s.address().port}`)}
 finally {await new Promise((resolve,reject)=>s.close(err=>err?reject(err):resolve()))}
}
const messages=[{role:'user',content:'1+1'}];
const goodResponse=()=>new Response(JSON.stringify({candidates:[{content:{parts:[{text:'2'}]}}]}),{status:200});
const post=(base,data)=>fetch(base+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
test('website works and server secrets are not exposed',async()=>{
 await withServer({env:{}},async base=>{
  let r=await fetch(base+'/');assert.equal(r.status,200);assert.match(await r.text(),/UstazMind/);
  r=await fetch(base+'/script.js');assert.match(await r.text(),/fetch\('\/api\/chat'/);
  for(const f of ['.env','.env.example','server.js','package.json','test/gemini.test.js','%2eenv','assets/../../server.js']){
   r=await fetch(base+'/'+f);assert.notEqual(r.status,200,f);
  }
  r=await fetch(base+'/api/health');assert.deepEqual(await r.json(),{ok:true,provider:'gemini',model:'gemini-3.5-flash-lite',configured:false});
 });
});
test('missing API key shows clear error',async()=>{
 await withServer({env:{}},async base=>{
  const r=await post(base,{messages});assert.equal(r.status,503);assert.equal((await r.json()).code,'NOT_CONFIGURED');
 });
});
test('Gemini API sends multi-turn history and responds',async()=>{
 let observed;
 await withServer({env:{GEMINI_API_KEY:key},fetchImpl:async(url,opts)=>{observed={url,opts,payload:JSON.parse(opts.body)};return goodResponse();}},async base=>{
  const r=await post(base,{messages:[{role:'user',content:'Сәлем'},{role:'assistant',content:'Сәлем!'},{role:'user',content:'1+1'}],lang:'kk'});
  assert.equal(r.status,200);assert.equal((await r.json()).reply,'2');
 });
 assert.match(observed.url,/models\/gemini-3\.5-flash-lite:generateContent$/);
 assert.equal(observed.opts.headers['x-goog-api-key'],key);
 assert.equal(observed.payload.contents[1].role,'model');
 assert.equal(observed.payload.contents[2].parts[0].text,'1+1');
 assert.match(observed.payload.systemInstruction.parts[0].text,/кез келген жалпы тақырып/);
});
test('invalid input does not call Gemini',async()=>{
 let called=0;
 await withServer({env:{GEMINI_API_KEY:key},fetchImpl:async()=>{called++;return goodResponse();}},async base=>{
  for(const m of [[],[{role:'assistant',content:'Hi'}],[{role:'user',content:''}],[{role:'user',content:'x'.repeat(4501)}]]){
   const r=await post(base,{messages:m});assert.equal(r.status,400);
  }
  assert.equal((await fetch(base+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:'abc'})).status,400);
  assert.equal((await fetch(base+'/api/chat')).status,404);
  assert.equal((await fetch(base+'/api/chat',{method:'POST',headers:{'Content-Type':'text/plain'},body:'hi'})).status,415);
 });
 assert.equal(called,0);
});
test('provider errors identify quota / key / model issues',async()=>{
 for(const [status,code] of [[429,'GEMINI_QUOTA'],[403,'GEMINI_KEY_ERROR'],[404,'GEMINI_MODEL_ERROR']]){
  await withServer({env:{GEMINI_API_KEY:key},fetchImpl:async()=>new Response('{"error":{"message":"internal secret"}}',{status})},async base=>{
   const r=await post(base,{messages});const text=await r.text();assert.equal(JSON.parse(text).code,code);assert.ok(!text.includes('internal secret'));
  });
 }
});
test('IP request rate limit is enforced',async()=>{
 await withServer({env:{GEMINI_API_KEY:key,MAX_REQUESTS_PER_MINUTE:'2'},fetchImpl:async()=>goodResponse()},async base=>{
  assert.equal((await post(base,{messages})).status,200);
  assert.equal((await post(base,{messages})).status,200);
  const r=await post(base,{messages});assert.equal(r.status,429);assert.equal((await r.json()).code,'LOCAL_RATE_LIMIT');
 });
});
test('input length and last message are validated',()=>{
 assert.equal(cleanMessages([{role:'assistant',content:'А'}]),null);
 assert.equal(cleanMessages([{role:'user',content:'x'.repeat(4501)}]),null);
 assert.equal(cleanMessages(messages)[0].parts[0].text,'1+1');
});
function zipOf(name,content){
 const zlib=require('node:zlib');
 const nm=Buffer.from(name),comp=zlib.deflateRawSync(Buffer.from(content,'utf8'));
 const lh=Buffer.alloc(30);lh.writeUInt32LE(0x04034b50,0);lh.writeUInt16LE(20,4);lh.writeUInt16LE(8,8);lh.writeUInt32LE(comp.length,18);lh.writeUInt32LE(Buffer.byteLength(content),22);lh.writeUInt16LE(nm.length,26);
 const local=Buffer.concat([lh,nm,comp]);
 const ch=Buffer.alloc(46);ch.writeUInt32LE(0x02014b50,0);ch.writeUInt16LE(20,4);ch.writeUInt16LE(20,6);ch.writeUInt16LE(8,10);ch.writeUInt32LE(comp.length,20);ch.writeUInt32LE(Buffer.byteLength(content),24);ch.writeUInt16LE(nm.length,28);ch.writeUInt32LE(0,42);
 const central=Buffer.concat([ch,nm]);
 const end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(1,8);end.writeUInt16LE(1,10);end.writeUInt32LE(central.length,12);end.writeUInt32LE(local.length,16);
 return Buffer.concat([local,central,end]);
}
test('attachments: photo, PDF, text and Word become Gemini parts',()=>{
 const docx=zipOf('word/document.xml','<w:document><w:body><w:p><w:r><w:t>Сабақ жоспары</w:t></w:r></w:p><w:p><w:r><w:t>A &amp; B</w:t></w:r></w:p></w:body></w:document>');
 const b64=b=>Buffer.from(b).toString('base64');
 const out=cleanMessages([{role:'user',content:'Талда',files:[
  {name:'a.jpg',mime:'image/jpeg',data:b64('jpgdata')},
  {name:'b.pdf',mime:'application/pdf',data:b64('%PDF-1.4')},
  {name:'c.txt',mime:'text/plain',data:b64('Сәлем')},
  {name:'d.docx',mime:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',data:docx.toString('base64')},
 ]}]);
 const parts=out[0].parts;
 assert.equal(parts[0].text,'Талда');
 assert.equal(parts[1].inlineData.mimeType,'image/jpeg');
 assert.equal(parts[2].inlineData.mimeType,'application/pdf');
 assert.match(parts[3].text,/Сәлем/);
 assert.match(parts[4].text,/Сабақ жоспары\nA & B/);
});
test('attachments: unsupported or too many files are rejected',()=>{
 const f=(mime)=>({name:'x',mime,data:Buffer.from('abc').toString('base64')});
 assert.equal(cleanMessages([{role:'user',content:'x',files:[f('application/x-msdownload')]}]),null);
 assert.equal(cleanMessages([{role:'user',content:'x',files:[f('image/png'),f('image/png'),f('image/png'),f('image/png'),f('image/png')]}]),null);
 assert.equal(cleanMessages([{role:'user',content:'x',files:'nope'}]),null);
});
test('server forwards attachments to Gemini',async()=>{
 let payload;
 await withServer({env:{GEMINI_API_KEY:key},fetchImpl:async(url,opts)=>{payload=JSON.parse(opts.body);return goodResponse();}},async base=>{
  const r=await post(base,{messages:[{role:'user',content:'Бұл не?',files:[{name:'p.png',mime:'image/png',data:Buffer.from('png').toString('base64')}]}],lang:'kk'});
  assert.equal(r.status,200);
 });
 assert.equal(payload.contents[0].parts[1].inlineData.mimeType,'image/png');
});
