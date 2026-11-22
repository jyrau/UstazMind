'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');

test('телефон, планшет және десктоп үшін адаптивті стильдер бар',()=>{
 const css=read('style.css');
 assert.match(css,/@media\s*\(max-width:900px\)/);
 assert.match(css,/@media\s*\(max-width:640px\)/);
 assert.match(css,/@media\s*\(max-width:370px\)/);
 assert.match(css,/\.mobile-bottom\{position:fixed;display:grid;/);
 assert.match(css,/env\(safe-area-inset-bottom/);
 assert.match(css,/\.test-actions/);
 assert.match(css,/\.chat\{padding:14px/);
});
test('жоғарғы және төменгі мәзірлер экран көлеміне қарай ауысады',()=>{
 const html=read('index.html');
 const script=read('script.js');
 assert.match(html,/id="ln"/);
 assert.match(html,/id="mobileNav"/);
 assert.match(html,/id="navActions"/);
 assert.match(script,/\$\('#mobileNav'\)\.innerHTML/);
 assert.match(script,/\$\('#navActions'\)\.innerHTML=authNav\(\)/);
});
test('жаңа css/js және PWA cache нұсқалары пайдаланылған',()=>{
 const html=read('index.html');
 const sw=read('sw.js');
 assert.match(html,/style\.css\?v=20261122-v27/);
 assert.match(html,/script\.js\?v=20261122-v27/);
 assert.match(sw,/ustazmind-v27/);
});
