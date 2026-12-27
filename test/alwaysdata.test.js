'use strict';
// alwaysdata.com: IP/PORT айнымалылары, аккаунт атындағы «-», .env үлгісі және жүктеу скрипті.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {listenHost} = require('../server');
const {dbConfig} = require('../backend/db');

const ROOT = path.join(__dirname, '..');

test('Тыңдалатын мекенжай: alwaysdata IP-і, Render HOST-ы, әдепкіде 127.0.0.1', () => {
  assert.equal(listenHost({}), '127.0.0.1');
  assert.equal(listenHost({HOST: ''}), '127.0.0.1');
  assert.equal(listenHost({IP: '::'}), '::');
  assert.equal(listenHost({IP: 'fd00::2:1a'}), 'fd00::2:1a');
  assert.equal(listenHost({IP: '10.0.4.17'}), '10.0.4.17');
  assert.equal(listenHost({HOST: '0.0.0.0'}), '0.0.0.0');
  assert.equal(listenHost({IP: '::1', HOST: '0.0.0.0'}), '::1', 'alwaysdata берген IP басым');
  assert.equal(listenHost({HOST: 'evil.example.com'}), '127.0.0.1', 'домен аты қабылданбайды');
  assert.equal(listenHost({IP: 'not-an-ip', HOST: 'localhost'}), 'localhost');
});

test('alwaysdata дерекқор аты (аккаунт_ustazmind, аккаунтта «-» болуы мүмкін)', () => {
  assert.equal(dbConfig({DB_NAME: 'ustaz-mind_ustazmind', DB_HOST: 'mysql-ustaz-mind.alwaysdata.net'}).database, 'ustaz-mind_ustazmind');
  assert.throws(() => dbConfig({DB_NAME: 'bad`name'}));
  assert.throws(() => dbConfig({DB_NAME: 'bad-name;'}));
});

test('.env.alwaysdata.example: құпиясыз, HTTPS пен прокси қосулы, HOST/PORT жоқ', () => {
  const t = fs.readFileSync(path.join(ROOT, '.env.alwaysdata.example'), 'utf8');
  assert.match(t, /^DB_HOST=mysql-ACCOUNT\.alwaysdata\.net$/m);
  assert.match(t, /^DB_NAME=ACCOUNT_ustazmind$/m);
  assert.match(t, /^COOKIE_SECURE=1$/m);
  assert.match(t, /^TRUST_PROXY=1$/m);
  assert.doesNotMatch(t, /^(HOST|PORT)=/m, 'IP мен портты alwaysdata береді');
  for (const k of ['GEMINI_API_KEY', 'DB_PASSWORD', 'SMTP_PASS', 'BREVO_API_KEY', 'APP_SECRET']) {
    assert.match(t, new RegExp(`^${k}=$`, 'm'), `${k} бос болуы керек`);
  }
  assert.match(fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8'), /^\.env\.alwaysdata$/m);
});

test('deploy-alwaysdata.ps1: керекті файлдар бар, .env пен node_modules жүктелмейді', () => {
  const raw = fs.readFileSync(path.join(ROOT, 'deploy-alwaysdata.ps1'));
  assert.deepEqual([...raw.subarray(0, 3)], [0xef, 0xbb, 0xbf], 'Windows PowerShell 5.1 қазақ мәтінін оқуы үшін UTF-8 BOM керек');
  const s = raw.toString('utf8');
  const list = /\$Files = @\(([\s\S]*?)\n\)/.exec(s);
  assert.ok(list, '$Files тізімі табылмады');
  const files = [...list[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  for (const f of ['index.html', 'script.js', 'questions.js', 'questions-extra.js', 'server.js', 'launcher.js', 'package-lock.json', 'backend', 'assets', 'icons']) {
    assert.ok(files.includes(f), `${f} жүктелуі керек`);
  }
  for (const f of files) assert.ok(fs.existsSync(path.join(ROOT, f)), `${f} табылмады`);
  assert.ok(!files.some(f => /^\.env|node_modules|^test|^logo/.test(f)));
  assert.match(s, /npm ci --omit=dev/);
  assert.match(s, /chmod 600/);
});
