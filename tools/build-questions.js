#!/usr/bin/env node
'use strict';
/*
 * UstazMind: questions-src/*.txt  →  questions-extra.js
 *
 * Іске қосу:   npm run questions            (файлды жасайды)
 *              npm run questions -- --check (тек тексереді, файлды өзгертпейді)
 *
 * Мәтін файлының пішімі (README-де толық жазылған):
 *
 *   # «#»-пен басталатын жол — түсініктеме
 *   1. Сұрақ мәтіні?
 *   A) бірінші нұсқа
 *   B) дұрыс нұсқа *
 *   C) үшінші нұсқа
 *   D) төртінші нұсқа
 *
 * Сұрақтар бір-бірінен бос жолмен бөлінеді. Дұрыс жауаптың соңына «*» қойылады.
 * Нұсқалардың сайттағы ретін құрал өзі араластырады (тұрақты рет; дұрыс жауап A/B/C/D-ге тең бөлінеді).
 *
 * МАҢЫЗДЫ: сұрақтың нөмірі = блоктың бастапқы нөмірі + файлдағы реттік орны.
 * «Қателерді қайталау» тізімі дерекқорда осы нөмірмен сақталады, сондықтан жаңа сұрақты
 * тек файлдың СОҢЫНА қосыңыз. Құрал сұрақтардың орны ауысқанын байқаса, тоқтайды.
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'questions-src');
const OUT = process.env.USTAZMIND_QUESTIONS_OUT || path.join(ROOT, 'questions-extra.js');
const PREV = path.join(ROOT, 'questions-extra.js');

// [кілт, бастапқы нөмір, файл]. Әр блокқа 1000 нөмір бөлінген. Ретін және нөмірлерін өзгертпеңіз.
// Жаңа блокты тізімнің соңына келесі бос нөмірмен қосыңыз (script.js → BLOCK_SUBJ, backend/security.js → SUBJECTS).
const BLOCKS = [
  ['ppn', 3000, 'ppn.txt'],
  ['preschool', 4000, 'preschool.txt'],
  ['surdo', 5000, 'surdo.txt'],
  ['tiflo', 6000, 'tiflo.txt'],
  ['logop', 7000, 'logop.txt'],
  ['olig', 8000, 'olig.txt'],
  ['zan', 9000, 'zan.txt'],
  ['metod', 10000, 'metod.txt'],
  // «Бастауыш және орта білім» тобының 20 пәніне қосымша сұрақтар (негізгі 100 сұрақ questions.js-те, 0–1999).
  ['math', 11000, 'math.txt'],
  ['phys', 12000, 'phys.txt'],
  ['chem', 13000, 'chem.txt'],
  ['inf', 14000, 'inf.txt'],
  ['kazlang', 15000, 'kazlang.txt'],
  ['kazlit', 16000, 'kazlit.txt'],
  ['ruslang', 17000, 'ruslang.txt'],
  ['ruslit', 18000, 'ruslit.txt'],
  ['eng', 19000, 'eng.txt'],
  ['hist', 20000, 'hist.txt'],
  ['whist', 21000, 'whist.txt'],
  ['geo', 22000, 'geo.txt'],
  ['bio', 23000, 'bio.txt'],
  ['prim', 24000, 'prim.txt'],
  ['pe', 25000, 'pe.txt'],
  ['music', 26000, 'music.txt'],
  ['crafts', 27000, 'crafts.txt'],
  ['law', 28000, 'law.txt'],
  ['self', 29000, 'self.txt'],
  ['ped', 30000, 'ped.txt'],
];
const SLOT = 1000;

const OPTION = /^\s*\*?\s*([ABCDАБВГабвгabcd])\s*[).]\s*(.*)$/;
const LETTERS = 'ABCD';
const norm = s => s.replace(/\s+/g, ' ').trim();

function fail(msg) { const e = new Error(msg); e.userError = true; throw e; }

function parseFile(file, key) {
  const text = fs.readFileSync(file, 'utf8').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const lines = text.split('\n');
  const chunks = [];
  let cur = null;
  lines.forEach((raw, i) => {
    const line = raw.trimEnd();
    if (/^\s*#/.test(line)) return;
    if (!line.trim()) { if (cur) { chunks.push(cur); cur = null; } return; }
    (cur = cur || {start: i + 1, lines: []}).lines.push({n: i + 1, t: line});
  });
  if (cur) chunks.push(cur);

  const name = path.basename(file);
  const items = [];
  const seen = new Map();
  for (const ch of chunks) {
    const where = `${name}, ${ch.start}-жол`;
    const qLines = [], opts = [];
    for (const {n, t} of ch.lines) {
      const m = OPTION.exec(t);
      if (m && (opts.length || qLines.length)) {
        let body = m[2].trim(), correct = /^\s*\*/.test(t);
        if (/\*\s*$/.test(body)) { correct = true; body = body.replace(/\s*\*\s*$/, ''); }
        opts.push({text: norm(body), correct, n});
      } else if (opts.length) {
        // Нұсқаның жалғасы (ұзын нұсқа келесі жолға ауысса).
        const last = opts[opts.length - 1];
        let body = t.trim();
        if (/\*\s*$/.test(body)) { last.correct = true; body = body.replace(/\s*\*\s*$/, ''); }
        last.text = norm(last.text + ' ' + body);
      } else {
        qLines.push(t.trim());
      }
    }
    const prompt = norm(qLines.join(' ').replace(/^\d+\s*[.)]\s*/, ''));
    if (prompt.length < 4) fail(`${where}: сұрақ мәтіні жоқ немесе тым қысқа.`);
    if (opts.length !== 4) fail(`${where}: 4 жауап нұсқасы болуы керек, табылғаны ${opts.length}.\n  «${prompt.slice(0, 80)}»`);
    const right = opts.filter(o => o.correct);
    if (right.length !== 1) fail(`${where}: дұрыс жауап (*) дәл біреу болуы керек, табылғаны ${right.length}.\n  «${prompt.slice(0, 80)}»`);
    opts.forEach((o, k) => { if (!o.text) fail(`${name}, ${o.n}-жол: ${LETTERS[k]} нұсқасы бос.`); });
    const low = opts.map(o => o.text.toLowerCase());
    if (new Set(low).size !== 4) fail(`${where}: екі нұсқа бірдей.\n  «${prompt.slice(0, 80)}»`);
    const dupKey = prompt.toLowerCase();
    if (seen.has(dupKey)) fail(`${where}: бұл сұрақ ${seen.get(dupKey)}-жолда бар (қайталанған).`);
    seen.set(dupKey, ch.start);

    // Нұсқалардың тұрақты араласуы: қате нұсқалардың реті сұрақ мәтінінен алынады,
    // ал дұрыс жауаптың орны әр 4 сұрақта A, B, C, D бойынша бір-бірден бөлінеді.
    const wrong = shuffleOrder(prompt).map(k => opts[k]).filter(o => !o.correct);
    const pos = correctPosition(key, items.length);
    const shuffled = [...wrong.slice(0, pos), right[0], ...wrong.slice(pos)];
    items.push([prompt, shuffled.map(o => o.text), pos]);
  }
  if (items.length > SLOT) fail(`${name}: бір блокта ${SLOT}-нан көп сұрақ болмауы керек (қазір ${items.length}).`);
  return items;
}

function correctPosition(key, index) {
  const group = shuffleOrder(`${key}#${Math.floor(index / 4)}`);
  return group[index % 4];
}

function shuffleOrder(seedText) {
  let h = 2166136261;
  for (const ch of seedText) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const rnd = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
  const a = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Бұрынғы questions-extra.js-тегі сұрақтардың нөмірі ауыспағанын тексеру.
function loadPrevious() {
  if (!fs.existsSync(PREV)) return new Map();
  const Q = [];
  try { vm.runInNewContext(fs.readFileSync(PREV, 'utf8'), {window: {USTAZMIND_QUESTIONS: Q}}, {timeout: 5000}); }
  catch { return new Map(); }
  const byId = new Map();
  Q.forEach((q, id) => { if (q) byId.set(id, q); });
  return byId;
}

function main() {
  const check = process.argv.includes('--check');
  const force = process.argv.includes('--force');
  const prev = loadPrevious();
  const out = [];
  const stats = [];
  const moved = [];
  const missing = [];
  for (const [key, base, fileName] of BLOCKS) {
    const file = path.join(SRC, fileName);
    if (!fs.existsSync(file)) { missing.push(key); continue; }
    const items = parseFile(file, key);
    const prevIds = new Map();
    for (const [id, q] of prev) if (q[0] === key) prevIds.set(q[1].toLowerCase(), id);
    items.forEach((it, i) => {
      const was = prevIds.get(it[0].toLowerCase());
      if (was !== undefined && was !== base + i) moved.push(`${fileName}: «${it[0].slice(0, 60)}» ${was} → ${base + i}`);
    });
    const pos = [0, 0, 0, 0]; items.forEach(it => pos[it[2]]++);
    // Дұрыс жауап басқа нұсқалардан айқын ұзын болса, оны оқымай-ақ табуға болады.
    const longest = items.filter(it => it[1][it[2]].length > Math.max(...it[1].filter((_, k) => k !== it[2]).map(o => o.length))).length;
    const pct = items.length ? Math.round(100 * longest / items.length) : 0;
    stats.push([key, base, items.length, `A/B/C/D: ${pos.join('/')}  ең ұзын нұсқа дұрыс: ${pct}%${pct > 45 ? ' ⚠' : ''}`]);
    if (items.length) out.push(`put(${base},${JSON.stringify(key)},[\n${items.map(it => JSON.stringify(it)).join(',\n')}\n]);`);
  }

  for (const [key, base, n, note] of stats) console.log(`${key.padEnd(10)} ${String(base).padStart(5)}–${base + SLOT - 1}  ${String(n).padStart(4)} сұрақ  ${note}`);
  if (missing.length) console.log(`Қосымша сұрақ файлы жоқ: ${missing.join(', ')}`);
  if (moved.length) {
    console.error(`\n✗ ${moved.length} сұрақтың нөмірі ауысады (сұрақ ортаға қосылған не жойылған сияқты).`);
    console.error('  Мұғалімдердің «Қателерді қайталау» тізімі бұзылмас үшін жаңа сұрақты тек файлдың соңына қосыңыз.');
    moved.slice(0, 10).forEach(m => console.error('  ' + m));
    if (!force) { console.error('  Әдейі өзгерткен болсаңыз: npm run questions -- --force'); process.exitCode = 1; return; }
  }
  if (check) { console.log('\n✓ Тексеру өтті (файл өзгертілмеді).'); return; }

  const js = `// АВТОМАТТЫ ТҮРДЕ ЖАСАЛДЫ: npm run questions (дереккөзі: questions-src/*.txt). Бұл файлды қолмен өзгертпеңіз.
// Әр блоктың сұрақтары өз нөмір аралығында тұрады (мысалы, ppn: 3000–3999).
(function(Q){
const put=(base,key,list)=>list.forEach((q,i)=>{Q[base+i]=[key,q[0],q[1],q[2]]});
${out.join('\n')}
})(window.USTAZMIND_QUESTIONS);
`;
  fs.writeFileSync(OUT, js);
  const total = stats.reduce((n, s) => n + s[2], 0);
  console.log(`\n✓ questions-extra.js жасалды: ${total} сұрақ. Серверді қайта қосып, браузерде Ctrl+Shift+R басыңыз.`);
}

if (require.main === module) {
  try { main(); }
  catch (e) { if (e.userError) { console.error('✗ ' + e.message); process.exitCode = 1; } else throw e; }
}
module.exports = {BLOCKS, SLOT, parseFile, shuffleOrder};
