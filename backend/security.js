'use strict';
// Құпиясөз, растау коды, сессия токені және кіріс деректерін тексеру.
const crypto = require('node:crypto');
const {promisify} = require('node:util');
const scrypt = promisify(crypto.scrypt);

const SUBJECTS = Object.freeze(['math','phys','chem','inf','kazlang','kazlit','ruslang','ruslit','eng','hist','whist','geo','bio','prim','pe','music','crafts','law','self','ped',
  // ПББ-ның басқа топтарының блоктары (script.js → BLOCK_SUBJ)
  'ppn','preschool','surdo','tiflo','logop','olig','zan','metod',
  // ТжКБ-ның 230 мамандығы (tvet.js → script.js TVET_KEYS), кілті 'tv' + код
  ...require('../tvet.js').list.map(([code]) => 'tv' + code)]);
const CATEGORIES = Object.freeze(['Педагог','Педагог-модератор','Педагог-сарапшы','Педагог-зерттеуші','Педагог-шебер']);
const SCRYPT = Object.freeze({N: 16384, r: 8, p: 1, keylen: 64});
const EMAIL_RE = /^[^\s@"'<>(),;:\\[\]]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,24}$/;

function normEmail(value) {
  if (typeof value !== 'string') return '';
  const email = value.trim().toLowerCase();
  return email.length <= 254 && EMAIL_RE.test(email) ? email : '';
}
function cleanName(value) {
  if (typeof value !== 'string') return '';
  const name = value.normalize('NFC').replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim();
  return name.length >= 2 && name.length <= 100 && !/[<>]/.test(name) ? name : '';
}
const validPassword = v => typeof v === 'string' && v.length >= 8 && v.length <= 128;
const validSubject = v => typeof v === 'string' && SUBJECTS.includes(v);
const validCategory = v => typeof v === 'string' && CATEGORIES.includes(v);

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password.normalize('NFKC'), salt, SCRYPT.keylen, {N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p, maxmem: 64 * 1024 * 1024});
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString('base64')}$${key.toString('base64')}`;
}
async function verifyPassword(password, stored) {
  const parts = String(stored || '').split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt' || typeof password !== 'string') return false;
  const [N, r, p] = parts.slice(1, 4).map(Number);
  if (!Number.isInteger(N) || N < 1024 || N > 1048576 || (N & (N - 1)) || r < 1 || r > 32 || p < 1 || p > 16) return false;
  const salt = Buffer.from(parts[4], 'base64'), expected = Buffer.from(parts[5], 'base64');
  if (salt.length < 8 || expected.length < 32) return false;
  const key = await scrypt(password.normalize('NFKC'), salt, expected.length, {N, r, p, maxmem: 256 * 1024 * 1024});
  return crypto.timingSafeEqual(key, expected);
}
// Тіркелмеген email-мен кіргенде де уақыт бірдей болуы үшін.
let dummyHash = null;
async function dummyVerify(password) {
  dummyHash = dummyHash || await hashPassword('dummy-password-for-timing');
  await verifyPassword(String(password || ''), dummyHash);
  return false;
}

const newCode = () => String(crypto.randomInt(0, 1000000)).padStart(6, '0');
const codeHash = (secret, purpose, email, code) => crypto.createHmac('sha256', secret).update(`${purpose}:${email}:${code}`).digest('hex');
const newToken = () => crypto.randomBytes(32).toString('base64url');
const sha256 = value => crypto.createHash('sha256').update(String(value)).digest('hex');
function safeEqualHex(a, b) {
  const x = Buffer.from(String(a), 'hex'), y = Buffer.from(String(b), 'hex');
  return x.length > 0 && x.length === y.length && crypto.timingSafeEqual(x, y);
}

// Жадта сақталатын қарапайым лимит: кілт бойынша уақыт терезесіндегі сұраныс саны.
function createLimiter(now = () => Date.now()) {
  const rows = new Map();
  return {
    // Лимит асса — қанша секунд күту керегін қайтарады, әйтпесе 0.
    take(key, limit, windowMs) {
      const t = now();
      let r = rows.get(key);
      if (!r || t - r.start >= windowMs) { r = {start: t, count: 0, windowMs}; rows.set(key, r); }
      if (r.count >= limit) return Math.max(1, Math.ceil((r.start + windowMs - t) / 1000));
      r.count++;
      if (rows.size > 10000) for (const [k, v] of rows) if (t - v.start >= v.windowMs) rows.delete(k);
      return 0;
    },
    reset(key) { rows.delete(key); },
  };
}

module.exports = {SUBJECTS, CATEGORIES, normEmail, cleanName, validPassword, validSubject, validCategory,
  hashPassword, verifyPassword, dummyVerify, newCode, codeHash, newToken, sha256, safeEqualHex, createLimiter};
