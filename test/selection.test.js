 'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','script.js'),'utf8');
test('25 сұрақ немесе толық ҰТО форматы (50, басшыларға 60) таңдалады',()=>{
 assert.match(src, /const TEST_COUNTS=\[25,50,60\];/);
 assert.match(src, /const countsFor=cat=>cat==='head'\?\[25,60\]:\[25,50\];/);
 assert.match(src, /counts\.map\(n=>`<option/);
 assert.match(src, /TEST_COUNTS\.includes\(count\)\?count:25/);
 assert.doesNotMatch(src,/\[10,20,50,100\]/);
});
test('аралас тест жоқ, тек таңдалған пәндегі сұрақ алынады',()=>{
 assert.doesNotMatch(src, /startTest\('all'\)|<b>Аралас<\/b>|s==='all'\|\|/);
 assert.match(src,/if\(!Object\.hasOwn\(SUBJ,s\)\)return/);
 assert.match(src,/Q\.filter\(q=>q\[0\]===s\)/);
 assert.doesNotMatch(src,/Аралас/);
});
test('браузер жаңа нұсқаны жүктейтін кэш нұсқасы бар',()=>{
 const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
 assert.match(html,/script\.js\?v=20261122-v27/);
 assert.match(html,/questions-extra\.js\?v=20261122-v27/);
 assert.match(sw,/ustazmind-v27/);
 assert.match(sw,/'questions-extra\.js'/);
});
