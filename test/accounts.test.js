'use strict';
// Аккаунттар: қауіпсіздік функциялары әрдайым тексеріледі.
// MySQL-мен толық тексеру: TEST_MYSQL=1 npm test (DB_HOST/DB_PORT/DB_USER/DB_PASSWORD, база: ustazmind_test).
const test = require('node:test');
const assert = require('node:assert/strict');
const {once} = require('node:events');
const S = require('../backend/security');
const {schemaStatements, dbConfig, createDb} = require('../backend/db');
const {buildMessage} = require('../backend/mail');
const {createServer} = require('../server');

test('құпиясөз scrypt арқылы хэштеледі және тексеріледі', async () => {
  const h = await S.hashPassword('Құпия-сөз-2026');
  assert.match(h, /^scrypt\$16384\$8\$1\$/);
  assert.equal(await S.verifyPassword('Құпия-сөз-2026', h), true);
  assert.equal(await S.verifyPassword('қате', h), false);
  assert.equal(await S.verifyPassword('x', 'бұзылған'), false);
});
test('email, аты-жөні, пән және санат тексеріледі', () => {
  assert.equal(S.normEmail('  Aigul.S@Mail.KZ '), 'aigul.s@mail.kz');
  for (const bad of ['', 'aigul', 'a@b', 'a b@mail.kz', '<a>@mail.kz', 'a@mail.kz\nb', 'x'.repeat(250) + '@mail.kz']) assert.equal(S.normEmail(bad), '', bad);
  assert.equal(S.cleanName('  Айгүл   Сәрсенова '), 'Айгүл Сәрсенова');
  assert.equal(S.cleanName('<script>'), '');
  assert.equal(S.validSubject('math'), true);
  assert.equal(S.validSubject('all'), false);
  assert.equal(S.validCategory('Педагог-шебер'), true);
  assert.equal(S.validPassword('1234567'), false);
  assert.equal(S.validPassword('12345678'), true);
});
test('код 6 саннан тұрады, хэші email мен мақсатқа байланған', () => {
  for (let i = 0; i < 200; i++) assert.match(S.newCode(), /^\d{6}$/);
  const a = S.codeHash('secret-secret-secret', 'signup', 'a@mail.kz', '123456');
  assert.equal(a.length, 64);
  assert.notEqual(a, S.codeHash('secret-secret-secret', 'reset', 'a@mail.kz', '123456'));
  assert.equal(S.safeEqualHex(a, a), true);
  assert.equal(S.safeEqualHex(a, '00'), false);
  assert.match(S.newToken(), /^[A-Za-z0-9_-]{43}$/);
});
test('лимит уақыт терезесінде жұмыс істейді', () => {
  let t = 0;
  const lim = S.createLimiter(() => t);
  assert.equal(lim.take('k', 2, 1000), 0);
  assert.equal(lim.take('k', 2, 1000), 0);
  assert.ok(lim.take('k', 2, 1000) > 0);
  t = 1000;
  assert.equal(lim.take('k', 2, 1000), 0);
});
test('schema.sql бес кестені жасайды, хатта код бар', () => {
  const st = schemaStatements();
  assert.equal(st.length, 5);
  for (const t of ['users', 'email_codes', 'sessions', 'attempts', 'mistakes']) assert.ok(st.some(s => s.includes(`CREATE TABLE IF NOT EXISTS ${t} `)), t);
  assert.throws(() => dbConfig({DB_NAME: 'bad-name;'}));
  assert.equal(dbConfig({}), null);
  const m = buildMessage({code: '042719', purpose: 'reset', lang: 'kk'});
  assert.match(m.subject, /^042719 /);
  assert.match(m.text, /042719/);
});
test('дерекқор бапталмаса, аккаунт API түсінікті қате береді, сайт ашылады', async () => {
  const s = createServer({env: {}});
  s.listen(0, '127.0.0.1'); await once(s, 'listening');
  const base = `http://127.0.0.1:${s.address().port}`;
  try {
    const r = await fetch(base + '/api/auth/login', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: '{}'});
    assert.equal(r.status, 503);
    assert.equal((await r.json()).code, 'DB_NOT_CONFIGURED');
    assert.equal((await fetch(base + '/')).status, 200);
    for (const f of ['backend/db.js', 'backend/schema.sql', 'backend/api.js']) assert.equal((await fetch(base + '/' + f)).status, 404, f);
  } finally { await new Promise(r => s.close(r)); }
});

// ---------- MySQL-мен толық сценарий ----------
const live = process.env.TEST_MYSQL === '1';
test('MySQL: тіркелу, кіру, нәтиже, құпиясөзді қалпына келтіру, жою', {skip: !live && 'TEST_MYSQL=1 қойылмаған'}, async () => {
  const name = process.env.TEST_DB_NAME || 'ustazmind_test';
  assert.match(name, /_test$/);
  const env = {DB_HOST: process.env.DB_HOST || '127.0.0.1', DB_PORT: process.env.DB_PORT || '3306', DB_USER: process.env.DB_USER || 'root', DB_PASSWORD: process.env.DB_PASSWORD || '', DB_NAME: name, APP_SECRET: 'test-secret-test-secret', GEMINI_API_KEY: 'test-only-google-gemini-key-1234'};
  // Таза база
  const mysql = require('mysql2/promise');
  const c = await mysql.createConnection({host: env.DB_HOST, port: Number(env.DB_PORT), user: env.DB_USER, password: env.DB_PASSWORD});
  await c.query(`DROP DATABASE IF EXISTS \`${name}\``); await c.end();

  let clock = Date.now();
  const sent = [];
  const mailer = {mode: 'smtp', describe: () => '', async sendCode(m) { sent.push(m); }};
  const quiet = {log() {}, error() {}};
  const db = createDb(dbConfig(env));
  const s = createServer({env, db, mailer, now: () => clock, log: quiet,
    fetchImpl: async () => new Response(JSON.stringify({candidates: [{content: {parts: [{text: 'ok'}]}}]}), {status: 200})});
  s.listen(0, '127.0.0.1'); await once(s, 'listening');
  const base = `http://127.0.0.1:${s.address().port}`;
  const call = async (path, body, cookie, headers = {}) => {
    const r = await fetch(base + '/api/' + path, body === undefined ? {headers: {...(cookie ? {Cookie: cookie} : {})}}
      : {method: 'POST', headers: {'Content-Type': 'application/json', ...(cookie ? {Cookie: cookie} : {}), ...headers}, body: JSON.stringify(body)});
    const sc = r.headers.get('set-cookie');
    return {status: r.status, body: await r.json(), cookie: sc ? sc.split(';')[0] : ''};
  };
  const email = 'Aigul@Mail.kz', e = 'aigul@mail.kz';
  const form = {email, name: 'Айгүл Сәрсенова', password: 'aigul-2026', category: 'Педагог-модератор', subject: 'math', consent: true};
  try {
    // Код сұрау
    let r = await call('auth/code', {email, purpose: 'signup', lang: 'kk'});
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.equal(sent.length, 1); assert.equal(sent[0].to, e); assert.match(sent[0].code, /^\d{6}$/);
    r = await call('auth/code', {email, purpose: 'signup'});
    assert.equal(r.status, 429); assert.equal(r.body.code, 'CODE_WAIT');
    // Қате код, келісімсіз тіркелу
    r = await call('auth/signup', {...form, code: sent[0].code === '000000' ? '111111' : '000000'});
    assert.equal(r.body.code, 'CODE_WRONG'); assert.equal(r.body.left, 4);
    r = await call('auth/signup', {...form, consent: false, code: sent[0].code});
    assert.equal(r.body.code, 'NO_CONSENT');
    // Басқа сайттан жіберілген сұраныс
    r = await call('auth/signup', {...form, code: sent[0].code}, '', {Origin: 'https://evil.example'});
    assert.equal(r.status, 403);
    // Дұрыс код
    r = await call('auth/signup', {...form, code: sent[0].code});
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.equal(r.body.user.email, e); assert.equal(r.body.user.subject, 'math');
    assert.match(r.cookie, /^um_sid=[A-Za-z0-9_-]{43}$/);
    let cookie = r.cookie;
    // Код екінші рет жарамсыз
    r = await call('auth/signup', {...form, email: 'x@mail.kz', code: sent[0].code});
    assert.equal(r.body.code, 'CODE_MISSING');
    clock += 61000;
    r = await call('auth/code', {email, purpose: 'signup'});
    assert.equal(r.body.code, 'EMAIL_TAKEN');
    // Профиль
    r = await call('me', undefined, cookie);
    assert.equal(r.body.user.name, 'Айгүл Сәрсенова'); assert.deepEqual(r.body.attempts, []);
    r = await call('me', {category: 'Педагог-сарапшы', subject: 'phys'}, cookie);
    assert.equal(r.body.user.category, 'Педагог-сарапшы'); assert.equal(r.body.user.subject, 'phys');
    r = await call('me', {category: 'Директор'}, cookie); assert.equal(r.body.code, 'BAD_CATEGORY');
    const jpeg = 'data:image/jpeg;base64,' + Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 1, 2, 3, 4]).toString('base64');
    r = await call('me/photo', {photo: jpeg}, cookie); assert.equal(r.body.photo, jpeg);
    r = await call('me/photo', {photo: 'data:image/jpeg;base64,PHN2Zz4='}, cookie); assert.equal(r.body.code, 'BAD_PHOTO');
    r = await call('me/photo', {photo: 'javascript:alert(1)'}, cookie); assert.equal(r.body.code, 'BAD_PHOTO');
    // Тест нәтижелері және қателер
    r = await call('attempts', {subject: 'phys', total: 25, correct: 20, seconds: 900, right: [200, 201], wrong: [202, 203, 204]}, cookie);
    assert.equal(r.status, 200, JSON.stringify(r.body)); assert.equal(r.body.attempt.p, 80); assert.deepEqual(r.body.mistakes, [202, 203, 204]);
    clock += 1000;
    r = await call('attempts', {subject: 'phys', total: 4, correct: 2, seconds: 60, mistakesMode: true, right: [202, 204], wrong: [203, 205]}, cookie);
    assert.ok(Array.isArray(r.body.mistakes), JSON.stringify(r.body)); assert.deepEqual([...r.body.mistakes].sort(), [203, 205]);
    r = await call('attempts', {subject: 'phys', total: 3, correct: 5, seconds: 60}, cookie); assert.equal(r.body.code, 'BAD_ATTEMPT');
    r = await call('attempts', {subject: 'phys', total: 3, correct: 1, seconds: 60, right: [1], wrong: [1]}, cookie); assert.equal(r.body.code, 'BAD_ATTEMPT');
    r = await call('attempts', {subject: 'phys', total: 3, correct: 1, seconds: 60}); assert.equal(r.status, 401);
    r = await call('me', undefined, cookie);
    assert.equal(r.body.attempts.length, 2); assert.equal(r.body.attempts[0].p, 80); assert.equal(r.body.attempts[1].err, true);
    assert.deepEqual([...r.body.mistakes.phys].sort(), [203, 205]); assert.equal(r.body.user.photo, jpeg);
    // AI чат тек кірген мұғалімге
    r = await call('chat', {messages: [{role: 'user', content: '1+1'}]});
    assert.equal(r.status, 401); assert.equal(r.body.code, 'AUTH_REQUIRED');
    r = await call('chat', {messages: [{role: 'user', content: '1+1'}]}, cookie);
    assert.equal(r.status, 200); assert.equal(r.body.reply, 'ok');
    // Кіру
    r = await call('auth/login', {email: 'AIGUL@mail.kz', password: 'қате-құпиясөз'}); assert.equal(r.status, 401);
    r = await call('auth/login', {email: 'nobody@mail.kz', password: 'aigul-2026'}); assert.equal(r.body.code, 'LOGIN_FAILED');
    r = await call('auth/login', {email: 'AIGUL@mail.kz', password: 'aigul-2026'}); assert.equal(r.status, 200);
    const cookie2 = r.cookie;
    // Құпиясөзді қалпына келтіру: тіркелмеген email-ге хат кетпейді
    const before = sent.length;
    r = await call('auth/code', {email: 'nobody@mail.kz', purpose: 'reset'}); assert.equal(r.status, 200); assert.equal(sent.length, before);
    r = await call('auth/code', {email, purpose: 'reset', lang: 'ru'}); assert.equal(r.status, 200);
    const resetCode = sent[sent.length - 1].code; assert.equal(sent[sent.length - 1].purpose, 'reset');
    clock += 6 * 60000; // мерзімі өтті
    r = await call('auth/reset', {email, code: resetCode, password: 'jana-pass-2026'}); assert.equal(r.body.code, 'CODE_EXPIRED');
    r = await call('auth/code', {email, purpose: 'reset'}); assert.equal(r.status, 200);
    const code2 = sent[sent.length - 1].code, wrong = code2 === '999999' ? '888888' : '999999';
    for (let i = 0; i < 4; i++) { r = await call('auth/reset', {email, code: wrong, password: 'jana-pass-2026'}); assert.equal(r.body.code, 'CODE_WRONG'); }
    r = await call('auth/reset', {email, code: wrong, password: 'jana-pass-2026'}); assert.equal(r.body.code, 'CODE_LOCKED');
    r = await call('auth/reset', {email, code: code2, password: 'jana-pass-2026'}); assert.equal(r.body.code, 'CODE_MISSING');
    clock += 61000;
    r = await call('auth/code', {email, purpose: 'reset'});
    r = await call('auth/reset', {email, code: sent[sent.length - 1].code, password: 'jana-pass-2026'});
    assert.equal(r.status, 200, JSON.stringify(r.body)); const cookie3 = r.cookie;
    r = await call('me', undefined, cookie); assert.equal(r.body.user, null); // ескі сессиялар жабылды
    r = await call('me', undefined, cookie2); assert.equal(r.body.user, null);
    r = await call('auth/login', {email, password: 'aigul-2026'}); assert.equal(r.status, 401);
    r = await call('auth/login', {email, password: 'jana-pass-2026'}); assert.equal(r.status, 200);
    // Тарихты тазалау, шығу, жою
    r = await call('attempts/clear', {}, cookie3); assert.equal(r.status, 200);
    r = await call('me', undefined, cookie3); assert.deepEqual(r.body.attempts, []); assert.deepEqual(r.body.mistakes, {});
    r = await call('auth/logout', {}, r.cookie || cookie3); assert.equal(r.status, 200);
    r = await call('me', undefined, cookie3); assert.equal(r.body.user, null);
    r = await call('auth/login', {email, password: 'jana-pass-2026'}); const cookie4 = r.cookie;
    r = await call('me/delete', {}, cookie4); assert.equal(r.status, 200);
    r = await call('auth/login', {email, password: 'jana-pass-2026'}); assert.equal(r.status, 401);
    const left = await db.query('SELECT (SELECT COUNT(*) FROM users) u, (SELECT COUNT(*) FROM sessions) s, (SELECT COUNT(*) FROM attempts) a');
    assert.deepEqual([Number(left[0].u), Number(left[0].s), Number(left[0].a)], [0, 0, 0]);
  } finally {
    await new Promise(r => s.close(r));
    await db.close();
  }
});
