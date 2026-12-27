'use strict';
// UstazMind backend: сайт, Gemini AI көмекші, аккаунттар (MySQL) және email-код. Node.js 20+.
// AI мен тесттер қосымша пакетсіз жұмыс істейді; аккаунттарға «npm install» (mysql2, nodemailer) керек.
const http = require('node:http');
const net = require('node:net');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const {promisify} = require('node:util');

const {dbConfig, createDb} = require('./backend/db');
const {createMailer} = require('./backend/mail');
const {createApi} = require('./backend/api');

const ROOT = __dirname;
const MIME = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.woff': 'font/woff',
});
const MAX_BODY_BYTES = 15 * 1024 * 1024; // text + attachments (photos, PDF, Word)
const MAX_FILES = 4;
const MAX_FILE_BYTES_TOTAL = 10 * 1024 * 1024;
const INLINE_MIME = new Set(['image/jpeg','image/png','image/webp','image/heic','image/heif','application/pdf']);
const TEXT_MIME = new Set(['text/plain','text/markdown','text/csv','application/json']);
const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

function loadEnv(file = path.join(ROOT, '.env'), target = process.env) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || Object.prototype.hasOwnProperty.call(target, match[1])) continue;
    let value = match[2];
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    target[match[1]] = value;
  }
}
// Тыңдалатын мекенжай. alwaysdata оны IP (немесе HOST) айнымалысымен өзі береді,
// Render-де HOST=0.0.0.0. Ештеңе берілмесе — тек осы компьютерден (127.0.0.1).
function listenHost(env = process.env) {
  for (const value of [env.IP, env.HOST]) {
    const host = String(value || '').trim();
    if (host === 'localhost' || net.isIP(host)) return host;
  }
  return '127.0.0.1';
}
// Статикалық файлдар: мазмұны, ETag және қысылған (br/gzip) нұсқалары жадта сақталады.
// Файл өзгерсе (өлшемі не уақыты), келесі сұраныста қайта оқылады.
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.svg', '.webmanifest']);
const MIN_COMPRESS_BYTES = 1024;
const brotli = promisify(zlib.brotliCompress);
const gzip = promisify(zlib.gzip);
function pickEncoding(header) {
  const accepted = new Map();
  for (const part of String(header || '').toLowerCase().split(',')) {
    const [name, ...params] = part.split(';').map(s => s.trim());
    const q = params.find(p => p.startsWith('q='));
    if (name) accepted.set(name, q ? Number(q.slice(2)) : 1);
  }
  return ['br', 'gzip'].find(enc => accepted.get(enc) > 0) || null;
}
function etagMatches(header, etag) {
  if (!header) return false;
  const bare = etag.replace(/^W\//, '');
  return String(header).split(',').some(t => { t = t.trim(); return t === '*' || t.replace(/^W\//, '') === bare; });
}
function createStaticFiles() {
  const cache = new Map();
  async function load(file) {
    const st = await fs.promises.stat(file);
    const stamp = `${st.size}-${st.mtimeMs}`;
    let entry = cache.get(file);
    if (!entry || entry.stamp !== stamp) {
      const body = await fs.promises.readFile(file);
      const hash = crypto.createHash('sha1').update(body).digest('base64url').slice(0, 20);
      entry = {stamp, body, etag: `W/"${hash}"`, compressible: COMPRESSIBLE.has(path.extname(file)) && body.length >= MIN_COMPRESS_BYTES, encoded: new Map()};
      cache.set(file, entry);
    }
    return entry;
  }
  function encoded(entry, enc) {
    if (!entry.encoded.has(enc)) {
      const job = enc === 'br'
        ? brotli(entry.body, {params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: entry.body.length}})
        : gzip(entry.body, {level: 9});
      entry.encoded.set(enc, job);
      job.catch(() => entry.encoded.delete(enc));
    }
    return entry.encoded.get(enc);
  }
  return {load, encoded};
}
function json(res, status, data, extra = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', ...extra});
  res.end(body);
}
function numEnv(v, defaultValue, min, max) {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : defaultValue;
}
function isValidKey(key) {
  return Boolean(key && key.length >= 16 && !/YOUR_|your-|өз_|мұнда|API_KEY_HERE|^xxx/i.test(key));
}
// Minimal ZIP reader: returns the plain text of word/document.xml from a .docx buffer.
function extractDocxText(buf) {
  try {
    let eocd = -1;
    for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
      if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) return null;
    const count = buf.readUInt16LE(eocd + 10);
    let p = buf.readUInt32LE(eocd + 16);
    for (let n = 0; n < count; n++) {
      if (buf.readUInt32LE(p) !== 0x02014b50) return null;
      const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20);
      const nlen = buf.readUInt16LE(p + 28), elen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32);
      const off = buf.readUInt32LE(p + 42);
      const name = buf.toString('utf8', p + 46, p + 46 + nlen);
      if (name === 'word/document.xml') {
        const start = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28);
        const data = buf.subarray(start, start + csize);
        const xml = (method === 0 ? data : zlib.inflateRawSync(data, {maxOutputLength: 30 * 1024 * 1024})).toString('utf8');
        return xml.replace(/<w:tab\/>/g, '\t').replace(/<w:br\/>/g, '\n').replace(/<\/w:p>/g, '\n')
          .replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
          .replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
      }
      p += 46 + nlen + elen + clen;
    }
  } catch { /* unreadable document */ }
  return null;
}
function fileParts(files, total) {
  if (files == null) return [];
  if (!Array.isArray(files)) return null;
  const parts = [];
  for (const f of files) {
    if (!f || typeof f.data !== 'string' || typeof f.mime !== 'string' || !f.data) return null;
    if (++total.files > MAX_FILES) return null;
    const name = String(f.name || 'file').replace(/[\r\n]+/g, ' ').slice(0, 120);
    const buf = Buffer.from(f.data, 'base64');
    total.bytes += buf.length;
    if (!buf.length || total.bytes > MAX_FILE_BYTES_TOTAL) return null;
    if (INLINE_MIME.has(f.mime)) {
      parts.push({inlineData: {mimeType: f.mime, data: f.data}});
    } else if (TEXT_MIME.has(f.mime) || f.mime === DOCX_MIME) {
      const text = f.mime === DOCX_MIME ? extractDocxText(buf) : buf.toString('utf8');
      parts.push({text: text && text.trim()
        ? `«${name}» файлының мазмұны:\n${text.slice(0, 60000)}`
        : `«${name}» файлынан мәтінді оқу мүмкін болмады.`});
    } else return null;
  }
  return parts;
}
function cleanMessages(messages) {
  if (!Array.isArray(messages) || !messages.length || messages.length > 32) return null;
  const out = [];
  const total = {files: 0, bytes: 0};
  let chars = 0;
  for (const msg of messages) {
    if (!msg || !['user','assistant'].includes(msg.role) || typeof msg.content !== 'string') return null;
    const content = msg.content.trim();
    if (!content || content.length > 4500) return null;
    chars += content.length;
    if (chars > 24000) return null;
    const extra = msg.role === 'user' ? fileParts(msg.files, total) : [];
    if (!extra) return null;
    out.push({role: msg.role === 'assistant' ? 'model' : 'user', parts: [{text: content}, ...extra]});
  }
  if (out[out.length - 1].role !== 'user') return null;
  return out;
}
function createServer({env = process.env, fetchImpl = globalThis.fetch, now = () => Date.now(), db, mailer, log = console} = {}) {
  let database = db;
  if (database === undefined) {
    try { const cfg = dbConfig(env); database = cfg ? createDb(cfg) : null; }
    catch (err) { log.error('[MySQL]', err.message); database = null; }
  }
  const mail = mailer || createMailer(env, {log});
  const api = createApi({env, db: database, mailer: mail, now, log});
  const key = String(env.GEMINI_API_KEY || '').trim();
  const model = /^[a-z0-9][a-z0-9._-]{1,90}$/i.test(env.GEMINI_MODEL || '') ? env.GEMINI_MODEL : 'gemini-3.5-flash-lite';
  const maxPerMinute = numEnv(env.MAX_REQUESTS_PER_MINUTE, 12, 1, 10000);
  const maxDaily = numEnv(env.MAX_DAILY_REQUESTS, 300, 1, 100000);
  const counts = new Map();
  const statics = createStaticFiles();
  const server = http.createServer(async (req, res) => {
    try {
      const u = new URL(req.url || '/', 'http://localhost');
      const pathname = u.pathname;
      if (pathname.startsWith('/api/')) {
        if (pathname === '/api/health' && req.method === 'GET') {
          return json(res, 200, {ok:true, provider:'gemini', model, configured: isValidKey(key)});
        }
        if (await api.handle(req, res, pathname)) return;
        if (pathname !== '/api/chat' || req.method !== 'POST') return json(res, 404, {error:'API жолы табылмады.', code:'NOT_FOUND'});
        if (!isValidKey(key)) return json(res, 503, {error:'Gemini API кілті бапталмаған. Сервердегі .env файлына GEMINI_API_KEY енгізіңіз.', code:'NOT_CONFIGURED'});
        const origin = req.headers.origin;
        if (origin) {
          try {
            const parsed = new URL(origin);
            if (parsed.host !== req.headers.host || !['http:','https:'].includes(parsed.protocol)) {
              return json(res, 403, {error:'Рұқсат етілмеген сұраныс.',code:'FORBIDDEN_ORIGIN'});
            }
          } catch { return json(res, 403, {error:'Рұқсат етілмеген сұраныс.',code:'FORBIDDEN_ORIGIN'}); }
        }
        const gate = await api.chatGate(req);
        if (gate) return json(res, gate.status, {error: gate.error, code: gate.code});
        const ctype = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
        if (ctype !== 'application/json') return json(res, 415, {error:'JSON деректерін жіберіңіз.',code:'UNSUPPORTED_MEDIA'});
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > MAX_BODY_BYTES) return json(res, 413, {error:'Сұраныс тым үлкен.',code:'TOO_LARGE'});
          chunks.push(chunk);
        }
        const raw = Buffer.concat(chunks).toString('utf8');
        let input;
        try {input = JSON.parse(raw);} catch {return json(res, 400, {error:'JSON пішімі қате.',code:'BAD_JSON'});}
        const messages = cleanMessages(input?.messages);
        if (!messages) return json(res, 400, {error:'Хабарлама бос немесе тым ұзын.',code:'INVALID_MESSAGES'});
        const ip = req.socket.remoteAddress || 'unknown';
        const time = now();
        const rec = counts.get(ip) || {minStart:time, minCount:0, dayStart:time, dayCount:0};
        if (time - rec.minStart >= 60000) {rec.minStart=time; rec.minCount=0;}
        if (time - rec.dayStart >= 86400000) {rec.dayStart=time; rec.dayCount=0;}
        if (rec.minCount >= maxPerMinute || rec.dayCount >= maxDaily) {
          return json(res,429,{error:'UstazMind сұраныс лимиті жетті. Біраз уақыттан кейін қайталаңыз.',code:'LOCAL_RATE_LIMIT'}, {'Retry-After':'60'});
        }
        rec.minCount++; rec.dayCount++; counts.set(ip, rec);
        if (counts.size > 2000) {
          for (const [address, r] of counts) if (time - r.dayStart > 86400000) counts.delete(address);
        }
        const language = input.lang === 'ru' ? 'ru' : 'kk';
        const prompt = `Сен UstazMind платформасының мейірімді, зерделі AI көмекшісісің. Педагогтарға аттестация, сабақ жоспарлау, педагогика, білім беру әдістемесі және барлық оқу пәндері бойынша көмектесесің. Сонымен қатар пайдаланушының кез келген жалпы тақырыптағы орынды сұрағына жауап бер. Тілді сұраққа қарап таңда; интерфейс тілі ${language === 'ru' ? 'орысша' : 'қазақша'}, сондықтан басқа тіл сұралмаса сол тілде жауап бер. Түсінікті, дұрыс, нақты жауап бер, қажет кезде қысқа мысал келтір. Белгісіз ақпаратты ойдан шығарма. Заң, медицина және қаржы туралы маңызды ақпаратқа қатысты тиісті маманнан немесе ресми дереккөзден тексеруді ұсын. Пайдаланушы сурет, PDF немесе құжат тіркесе, оның мазмұнын мұқият оқып, соған сүйеніп жауап бер; суретте не көрінетінін қысқаша сипатта. Жауабыңды HTML емес, жай мәтінмен немесе жеңіл Markdown арқылы жаз.`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 45000);
        let provider;
        try {
          provider = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
            method:'POST',
            headers:{'Content-Type':'application/json', 'x-goog-api-key': key},
            body:JSON.stringify({systemInstruction:{parts:[{text:prompt}]},contents:messages,generationConfig:{temperature:0.6,maxOutputTokens:3072}}),
            signal:controller.signal,
          });
        } catch (err) {
          return json(res,err?.name === 'AbortError' ? 504 : 502,{
            error:err?.name === 'AbortError' ? 'AI жауап беру уақыты аяқталды. Қайта байқап көріңіз.' : 'Gemini серверімен байланыс орнамады. Интернетті тексеріңіз.',
            code:err?.name === 'AbortError' ? 'TIMEOUT':'NETWORK_ERROR'
          });
        } finally { clearTimeout(timeout); }
        let result = {};
        try {result = await provider.json();} catch {return json(res,502,{error:'Gemini жауап пішімі түсініксіз.',code:'BAD_PROVIDER_RESPONSE'});}
        if (!provider.ok) {
          // Never return the upstream error object: it may contain sensitive details.
          let code='GEMINI_ERROR', message='Gemini қызметінде қате шықты. Кейінірек қайталаңыз.', status=502;
          if (provider.status === 429) {code='GEMINI_QUOTA';message='Gemini тегін тарифінің лимиті аяқталды. Кейінірек қайталаңыз немесе AI Studio ішінен лимитті қараңыз.';status=429;}
          else if (provider.status === 401 || provider.status === 403) {code='GEMINI_KEY_ERROR';message='Gemini API кілті жарамсыз немесе осы жобада рұқсат жоқ. API кілтін тексеріңіз.';status=502;}
          else if (provider.status === 404) {code='GEMINI_MODEL_ERROR';message='Gemini моделі бұл жобада қолжетімсіз. .env ішіндегі GEMINI_MODEL мәнін тексеріңіз.';status=502;}
          else if (provider.status === 400) {code='GEMINI_BAD_REQUEST';message='Gemini сұранысты қабылдамады. Қайта байқап көріңіз.';status=502;}
          return json(res,status,{error:message,code});
        }
        const reply = (result.candidates?.[0]?.content?.parts || []).map(p=>p.text || '').join('').trim();
        if (!reply) {
          return json(res,502,{error:'Gemini жауап мәтінін қайтармады. Сұрағыңызды басқаша қойып көріңіз.',code:'EMPTY_AI_RESPONSE'});
        }
        return json(res,200,{reply,model});
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') {res.writeHead(405,{'Allow':'GET, HEAD'});return res.end();}
      const decoded = decodeURIComponent(pathname);
      // Explicit allowlist: secrets, node files and test files cannot be downloaded.
      const allowedRoot = new Set(['/','/index.html','/script.js','/questions.js','/questions-extra.js','/tvet.js','/style.css','/sw.js','/manifest.webmanifest']);
      const allowedAsset = ((/^\/(assets|icons)\/[a-zA-Z0-9/_-]+\.(png|svg|ico)$/.test(decoded) || /^\/assets\/fonts\/[a-z0-9-]+\.woff$/.test(decoded)) && !decoded.includes('..'));
      if (!allowedRoot.has(decoded) && !allowedAsset) {res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Not found');}
      const rel = decoded === '/' ? 'index.html' : decoded.slice(1);
      const file = path.join(ROOT,rel);
      let entry;
      try { entry = await statics.load(file); } catch {res.writeHead(404);return res.end('Not found');}
      const headers = {'Content-Type':MIME[path.extname(file)] || 'application/octet-stream','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'strict-origin-when-cross-origin','Cache-Control': decoded === '/sw.js' ? 'no-cache' : 'public, max-age=0, must-revalidate','ETag':entry.etag};
      if (entry.compressible) headers.Vary = 'Accept-Encoding';
      // Браузерде сол нұсқа бар болса — 304, файл қайта жүктелмейді.
      if (etagMatches(req.headers['if-none-match'], entry.etag)) {
        delete headers['Content-Type'];
        res.writeHead(304, headers);
        return res.end();
      }
      const enc = entry.compressible ? pickEncoding(req.headers['accept-encoding']) : null;
      const body = enc ? await statics.encoded(entry, enc) : entry.body;
      if (enc) headers['Content-Encoding'] = enc;
      headers['Content-Length'] = body.length;
      res.writeHead(200, headers);
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch (err) {
      if (!res.headersSent) json(res,500,{error:'Сервер қатесі. Қайта байқап көріңіз.',code:'SERVER_ERROR'});
      else res.end();
    }
  });
  server.api = api;
  server.mailer = mail;
  server.on('close', () => { if (database) database.close().catch(() => {}); });
  return server;
}
if (require.main === module) {
  loadEnv();
  if (process.env.DB_NAME === undefined) process.env.DB_NAME = 'ustazmind';
  const port = numEnv(process.env.PORT,3000,1,65535);
  const server = createServer();
  const host = listenHost();
  server.listen(port,host,() => {
    console.log(`\nUstazMind + Gemini іске қосылды: http://localhost:${port}`);
    if (!isValidKey(String(process.env.GEMINI_API_KEY || '').trim())) console.log('НАЗАР: .env файлына GEMINI_API_KEY енгізілмеген.');
    console.log(server.mailer.describe());
    server.api.init().then(r => console.log(r.message));
    console.log('Тоқтату: Ctrl+C\n');
  });
}
module.exports = {createServer,loadEnv,listenHost,cleanMessages,extractDocxText};
