'use strict';
// Статикалық файлдар: br/gzip қысу, ETag және 304 жауабы.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const zlib = require('node:zlib');
const {once} = require('node:events');
const {createServer} = require('../server');

const ROOT = path.join(__dirname, '..');

// fetch() қысуды өзі ашып тастайды, сондықтан шикі жауапты http.get арқылы аламыз.
function get(base, file, headers = {}) {
  return new Promise((resolve, reject) => {
    http.get(base + file, {headers}, res => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks)}));
    }).on('error', reject);
  });
}

async function withServer(fn) {
  const server = createServer({env: {}});
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try { await fn(`http://127.0.0.1:${server.address().port}`); }
  finally { await new Promise((resolve, reject) => server.close(e => e ? reject(e) : resolve())); }
}

test('үлкен JS файлдары brotli немесе gzip арқылы қысылып беріледі', async () => {
  await withServer(async base => {
    const raw = fs.readFileSync(path.join(ROOT, 'questions-extra.js'));
    const br = await get(base, '/questions-extra.js', {'Accept-Encoding': 'gzip, deflate, br'});
    assert.equal(br.status, 200);
    assert.equal(br.headers['content-encoding'], 'br');
    assert.equal(br.headers.vary, 'Accept-Encoding');
    assert.equal(Number(br.headers['content-length']), br.body.length);
    assert.ok(br.body.length < raw.length / 3, 'қысылған файл кемі 3 есе кіші болуы керек');
    assert.ok(zlib.brotliDecompressSync(br.body).equals(raw));

    const gz = await get(base, '/questions-extra.js', {'Accept-Encoding': 'gzip'});
    assert.equal(gz.headers['content-encoding'], 'gzip');
    assert.ok(zlib.gunzipSync(gz.body).equals(raw));

    const plain = await get(base, '/questions-extra.js');
    assert.equal(plain.headers['content-encoding'], undefined);
    assert.ok(plain.body.equals(raw));

    const refused = await get(base, '/questions-extra.js', {'Accept-Encoding': 'br;q=0, gzip;q=0'});
    assert.equal(refused.headers['content-encoding'], undefined);
  });
});

test('суреттер мен қаріптер қайта қысылмайды', async () => {
  await withServer(async base => {
    const png = await get(base, '/assets/logo-mark-sm.png', {'Accept-Encoding': 'gzip, br'});
    assert.equal(png.status, 200);
    assert.equal(png.headers['content-encoding'], undefined);
    assert.ok(png.body.equals(fs.readFileSync(path.join(ROOT, 'assets', 'logo-mark-sm.png'))));
  });
});

test('ETag сәйкес келсе 304 қайтарылады, файл қайта жіберілмейді', async () => {
  await withServer(async base => {
    const first = await get(base, '/questions.js', {'Accept-Encoding': 'br'});
    const etag = first.headers.etag;
    assert.match(etag, /^W\/".+"$/);
    const again = await get(base, '/questions.js', {'Accept-Encoding': 'gzip', 'If-None-Match': etag});
    assert.equal(again.status, 304);
    assert.equal(again.body.length, 0);
    assert.equal(again.headers.etag, etag);
    const other = await get(base, '/questions.js', {'If-None-Match': 'W/"baska"'});
    assert.equal(other.status, 200);
  });
});

test('HEAD сұранысы денесіз, бірақ дұрыс тақырыптармен жауап береді', async () => {
  await withServer(async base => {
    const res = await new Promise((resolve, reject) => {
      const req = http.request(base + '/style.css', {method: 'HEAD', headers: {'Accept-Encoding': 'gzip'}}, r => {
        r.resume(); r.on('end', () => resolve(r));
      });
      req.on('error', reject); req.end();
    });
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers['content-encoding'], 'gzip');
    assert.ok(Number(res.headers['content-length']) > 0);
  });
});
