
'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'..','script.js'),'utf8');
const subjLine=src.match(/^const SUBJ=([^\n]+)$/m);
assert.ok(subjLine);
const keys=[...subjLine[1].matchAll(/([a-z]+):\[ico\('/g)].map(x=>x[1]);
const ctx=vm.createContext({});
const declarations=src.match(/const STEM_SUBJECTS=[^;]+;\nconst testDurationMinutes=[^;]+;/);
assert.ok(declarations,'Timer rules must exist');
vm.runInContext(declarations[0],ctx);
const duration=k=>vm.runInContext(`testDurationMinutes(${JSON.stringify(k)})`,ctx);

test('Барлық 20 пән үшін уақыт дұрыс белгіленеді',()=>{
 assert.equal(keys.length,20);
 const long=new Set(['math','phys','chem','inf']);
 keys.forEach(k=>assert.equal(duration(k),long.has(k)?125:80,k));
 assert.equal(keys.filter(k=>duration(k)===125).length,4);
 assert.equal(keys.filter(k=>duration(k)===80).length,16);
});
test('Басшылар мен әдіскерлер блогына 90 минут, басқа блоктарға 80 минут',()=>{
 const line=src.match(/^const BLOCK_SUBJ=([^\n]+)$/m);
 assert.ok(line);
 const blocks=[...line[1].matchAll(/([a-z]+):\[ico\('/g)].map(x=>x[1]);
 assert.equal(blocks.length,8);
 blocks.forEach(k=>assert.equal(duration(k),['zan','metod'].includes(k)?90:80,k));
});
test('Сұрақ санына қарамай жалпы тестке 80 не 125 минут беріледі',()=>{
 assert.match(src,/lim:testDurationMinutes\(s\)\*60/);
 assert.doesNotMatch(src,/lim:qs\.length\*60/);
 assert.match(src,/Date\.now\(\)-T\.t0/);
 assert.match(src,/if\(l<=0\)\{clearInterval\(timer\);finishTest\(\)\}/);
});
test('Сайтта дұрыс уақыт түсіндірілген және таймер көрінеді',()=>{
 // Уақыт ережесі «Тест» бетіндегі ресми топ сипаттамасында көрсетіледі.
 assert.match(src,/80 минут\. Математика, физика, химия, информатика — 125 минут\./);
 assert.match(src,/testDurationMinutes\(k\)/);
 assert.match(src,/role="timer"/);
 assert.doesNotMatch(src,/Әр сұраққа 1 минут беріледі/);
});
