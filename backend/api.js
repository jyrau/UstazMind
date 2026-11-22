'use strict';
// UstazMind API: email-код арқылы тіркелу, кіру, құпиясөзді қалпына келтіру, профиль және тест нәтижелері.
const crypto = require('node:crypto');
const S = require('./security');
const {json, sameOrigin, readJson, clientIp} = require('./http');
const {dbErrorHint} = require('./db');

const MSG = Object.freeze({
  DB_NOT_CONFIGURED: 'Дерекқор бапталмаған. .env файлына MySQL деректерін (DB_NAME т.б.) жазыңыз.',
  DB_UNAVAILABLE: 'Дерекқорға қосылу мүмкін болмады. MySQL қосулы екенін тексеріңіз.',
  FORBIDDEN_ORIGIN: 'Рұқсат етілмеген сұраныс.',
  SERVER_ERROR: 'Сервер қатесі. Қайта байқап көріңіз.',
  AUTH_REQUIRED: 'Алдымен аккаунтқа кіріңіз.',
  RATE_LIMIT: 'Сұраныс тым көп. {n} секундтан кейін қайталаңыз.',
  BAD_EMAIL: 'Email дұрыс емес.',
  BAD_PURPOSE: 'Сұраныс түрі қате.',
  EMAIL_TAKEN: 'Бұл email тіркелген. «Кіру» бетінен кіріңіз.',
  CODE_WAIT: 'Жаңа кодты {n} секундтан кейін сұрауға болады.',
  CODE_DAILY: 'Бұл email үшін бүгінгі код лимиті бітті. Ертең қайталаңыз.',
  MAIL_FAILED: 'Хат жіберілмеді. Кейінірек қайталаңыз.',
  CODE_BAD: 'Код 6 саннан тұруы керек.',
  CODE_MISSING: 'Код табылмады. Жаңа код сұраңыз.',
  CODE_EXPIRED: 'Кодтың мерзімі бітті. Жаңа код сұраңыз.',
  CODE_LOCKED: 'Код тым көп рет қате енгізілді. Жаңа код сұраңыз.',
  CODE_WRONG: 'Код қате. Тағы {n} мүмкіндік қалды.',
  BAD_NAME: 'Аты-жөніңізді енгізіңіз.',
  BAD_PASSWORD: 'Құпиясөз кемі 8 таңбадан тұруы керек.',
  BAD_CATEGORY: 'Аттестация санатын таңдаңыз.',
  BAD_SUBJECT: 'Пәніңізді таңдаңыз.',
  NO_CONSENT: 'Жеке деректерді өңдеуге келісім беріңіз.',
  LOGIN_FAILED: 'Email немесе құпиясөз дұрыс емес.',
  BAD_PROFILE: 'Профиль деректері қате.',
  BAD_PHOTO: 'Фото пішімі қате немесе тым үлкен.',
  BAD_ATTEMPT: 'Тест нәтижесінің деректері қате.',
});
const COOKIE = 'um_sid';
const SESSION_DAYS = 30;
const CODE_TTL_MS = 5 * 60 * 1000;
const RESEND_MS = 60 * 1000;
const DAILY_CODES = 10;
const MAX_CODE_TRIES = 5;
const MAX_PHOTO_CHARS = 700 * 1024;

const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const toIso = d => (d instanceof Date ? d : new Date(String(d).replace(' ', 'T') + 'Z')).toISOString();
const pubUser = u => ({id: u.id, email: u.email, name: u.full_name, category: u.category, subject: u.subject, photo: u.photo || ''});
const attemptOut = a => ({d: toIso(a.created_at), s: a.subject, c: a.correct, n: a.total, p: a.percent, sec: a.seconds, err: Boolean(a.mistakes_mode)});
function idList(v, max) {
  if (v == null) return [];
  if (!Array.isArray(v) || v.length > max || !v.every(i => isInt(i, 0, 65535))) return null;
  return [...new Set(v)];
}

function createApi({env = process.env, db = null, mailer, now = () => Date.now(), log = console} = {}) {
  const secret = String(env.APP_SECRET || '').length >= 16 ? String(env.APP_SECRET) : crypto.randomBytes(32).toString('hex');
  const lim = S.createLimiter(now);
  const secure = req => env.COOKIE_SECURE === '1' || (env.TRUST_PROXY === '1' && String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https');
  const cookie = (req, token, maxAge) => `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure(req) ? '; Secure' : ''}`;
  const clearCookie = req => cookie(req, '', 0);
  const fail = (res, status, code, extra = {}, headers = {}) =>
    json(res, status, {error: (MSG[code] || MSG.SERVER_ERROR).replace('{n}', String(extra.retryAfter ?? extra.left ?? '')), code, ...extra}, headers);
  const date = (offset = 0) => new Date(now() + offset);

  function tokenFrom(req) {
    const m = String(req.headers.cookie || '').match(/(?:^|;\s*)um_sid=([A-Za-z0-9_-]{43})(?:;|$)/);
    return m ? m[1] : '';
  }
  async function userFromReq(req) {
    const token = tokenFrom(req);
    if (!token) return null;
    const rows = await db.query('SELECT u.id, u.email, u.full_name, u.category, u.subject FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ? LIMIT 1', [S.sha256(token), date()]);
    return rows[0] || null;
  }
  async function startSession(req, userId) {
    const token = S.newToken();
    await db.query('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)', [S.sha256(token), userId, date(), date(SESSION_DAYS * 86400000)]);
    return cookie(req, token, SESSION_DAYS * 86400);
  }
  async function payload(userId) {
    const [u] = await db.query('SELECT id, email, full_name, category, subject, photo FROM users WHERE id = ?', [userId]);
    if (!u) return {user: null, attempts: [], mistakes: {}};
    const attempts = await db.query('SELECT subject, total, correct, percent, seconds, mistakes_mode, created_at FROM attempts WHERE user_id = ? ORDER BY id DESC LIMIT 300', [userId]);
    const rows = await db.query('SELECT subject, question_id FROM mistakes WHERE user_id = ? ORDER BY created_at, question_id', [userId]);
    const mistakes = {};
    for (const r of rows) (mistakes[r.subject] = mistakes[r.subject] || []).push(r.question_id);
    return {user: pubUser(u), attempts: attempts.reverse().map(attemptOut), mistakes};
  }
  async function userIdByEmail(email) {
    const [row] = await db.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    return row ? row.id : 0;
  }

  // Кодты тексереді. Қате болса — {status, code, extra} қайтарады, дұрыс болса — null (код бір рет қана жарамды).
  async function checkCode(email, purpose, code, ip) {
    const wait = lim.take('verify-ip:' + ip, 40, 15 * 60000);
    if (wait) return {status: 429, code: 'RATE_LIMIT', extra: {retryAfter: wait}};
    if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return {status: 400, code: 'CODE_BAD'};
    const [row] = await db.query('SELECT id, code_hash, attempts, expires_at FROM email_codes WHERE email = ? AND purpose = ? AND used_at IS NULL ORDER BY id DESC LIMIT 1', [email, purpose]);
    if (!row) return {status: 400, code: 'CODE_MISSING'};
    if (new Date(row.expires_at).getTime() <= now()) return {status: 400, code: 'CODE_EXPIRED'};
    if (row.attempts >= MAX_CODE_TRIES) {
      await db.query('UPDATE email_codes SET used_at = ? WHERE id = ?', [date(), row.id]);
      return {status: 400, code: 'CODE_LOCKED'};
    }
    if (!S.safeEqualHex(S.codeHash(secret, purpose, email, code), row.code_hash)) {
      const tries = row.attempts + 1;
      await db.query('UPDATE email_codes SET attempts = ?, used_at = ? WHERE id = ?', [tries, tries >= MAX_CODE_TRIES ? date() : null, row.id]);
      return tries >= MAX_CODE_TRIES ? {status: 400, code: 'CODE_LOCKED'} : {status: 400, code: 'CODE_WRONG', extra: {left: MAX_CODE_TRIES - tries}};
    }
    const result = await db.query('UPDATE email_codes SET used_at = ? WHERE id = ? AND used_at IS NULL', [date(), row.id]);
    return result.affectedRows === 1 ? null : {status: 400, code: 'CODE_MISSING'};
  }

  async function sendCode({req, res, body, ip}) {
    const email = S.normEmail(body.email), purpose = body.purpose, lang = body.lang === 'ru' ? 'ru' : 'kk';
    if (!email) return fail(res, 400, 'BAD_EMAIL');
    if (purpose !== 'signup' && purpose !== 'reset') return fail(res, 400, 'BAD_PURPOSE');
    const wait = lim.take('code-ip:' + ip, 20, 3600000);
    if (wait) return fail(res, 429, 'RATE_LIMIT', {retryAfter: wait});
    const exists = Boolean(await userIdByEmail(email));
    if (purpose === 'signup' && exists) return fail(res, 409, 'EMAIL_TAKEN');
    const [last] = await db.query('SELECT created_at FROM email_codes WHERE email = ? AND purpose = ? ORDER BY id DESC LIMIT 1', [email, purpose]);
    if (last) {
      const left = new Date(last.created_at).getTime() + RESEND_MS - now();
      if (left > 0) return fail(res, 429, 'CODE_WAIT', {retryAfter: Math.ceil(left / 1000)});
    }
    const [{n}] = await db.query('SELECT COUNT(*) AS n FROM email_codes WHERE email = ? AND created_at > ?', [email, date(-86400000)]);
    if (Number(n) >= DAILY_CODES) return fail(res, 429, 'CODE_DAILY');
    await db.query('UPDATE email_codes SET used_at = ? WHERE email = ? AND purpose = ? AND used_at IS NULL', [date(), email, purpose]);
    const code = S.newCode();
    const inserted = await db.query('INSERT INTO email_codes (email, purpose, code_hash, ip, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
      [email, purpose, S.codeHash(secret, purpose, email, code), ip, date(), date(CODE_TTL_MS)]);
    // Тіркелмеген email-ге құпиясөз коды жіберілмейді, бірақ жауап бірдей (email бар-жоғы білінбейді).
    if (purpose === 'signup' || exists) {
      try { await mailer.sendCode({to: email, code, purpose, lang}); }
      catch (err) {
        log.error('[EMAIL] Хат жіберілмеді:', err && (err.code || err.message));
        await db.query('DELETE FROM email_codes WHERE id = ?', [inserted.insertId]);
        return fail(res, 502, 'MAIL_FAILED');
      }
    } else if (mailer.mode === 'console') {
      log.log(`\n[ТЕСТ РЕЖИМІ] ${email} тіркелмеген — құпиясөз коды жіберілмеді.\n`);
    }
    return json(res, 200, {ok: true, ttl: CODE_TTL_MS / 1000, resend: RESEND_MS / 1000, devMode: mailer.mode === 'console'});
  }

  async function signup({req, res, body, ip}) {
    const email = S.normEmail(body.email), name = S.cleanName(body.name);
    if (!email) return fail(res, 400, 'BAD_EMAIL');
    if (!name) return fail(res, 400, 'BAD_NAME');
    if (!S.validPassword(body.password)) return fail(res, 400, 'BAD_PASSWORD');
    if (!S.validCategory(body.category)) return fail(res, 400, 'BAD_CATEGORY');
    if (!S.validSubject(body.subject)) return fail(res, 400, 'BAD_SUBJECT');
    if (body.consent !== true) return fail(res, 400, 'NO_CONSENT');
    if (await userIdByEmail(email)) return fail(res, 409, 'EMAIL_TAKEN');
    const bad = await checkCode(email, 'signup', body.code, ip);
    if (bad) return fail(res, bad.status, bad.code, bad.extra);
    const hash = await S.hashPassword(body.password);
    let id;
    try {
      const r = await db.query('INSERT INTO users (email, pass_hash, full_name, category, subject, consent_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [email, hash, name, body.category, body.subject, date(), date(), date()]);
      id = r.insertId;
    } catch (err) {
      if (err && err.code === 'ER_DUP_ENTRY') return fail(res, 409, 'EMAIL_TAKEN');
      throw err;
    }
    const setCookie = await startSession(req, id);
    return json(res, 200, {ok: true, ...await payload(id)}, {'Set-Cookie': setCookie});
  }

  async function login({req, res, body, ip}) {
    const email = S.normEmail(body.email), password = body.password;
    const wait = lim.take('login-ip:' + ip, 30, 15 * 60000) || (email && lim.take('login-email:' + email, 10, 15 * 60000));
    if (wait) return fail(res, 429, 'RATE_LIMIT', {retryAfter: wait});
    if (!email || typeof password !== 'string' || !password || password.length > 128) return fail(res, 401, 'LOGIN_FAILED');
    const [u] = await db.query('SELECT id, pass_hash FROM users WHERE email = ? LIMIT 1', [email]);
    const ok = u ? await S.verifyPassword(password, u.pass_hash) : await S.dummyVerify(password);
    if (!ok) return fail(res, 401, 'LOGIN_FAILED');
    lim.reset('login-email:' + email);
    const setCookie = await startSession(req, u.id);
    return json(res, 200, {ok: true, ...await payload(u.id)}, {'Set-Cookie': setCookie});
  }

  async function reset({req, res, body, ip}) {
    const email = S.normEmail(body.email);
    if (!email) return fail(res, 400, 'BAD_EMAIL');
    if (!S.validPassword(body.password)) return fail(res, 400, 'BAD_PASSWORD');
    const bad = await checkCode(email, 'reset', body.code, ip);
    if (bad) return fail(res, bad.status, bad.code, bad.extra);
    const id = await userIdByEmail(email);
    if (!id) return fail(res, 400, 'CODE_MISSING');
    const hash = await S.hashPassword(body.password);
    await db.tx(async q => {
      await q('UPDATE users SET pass_hash = ?, updated_at = ? WHERE id = ?', [hash, date(), id]);
      await q('DELETE FROM sessions WHERE user_id = ?', [id]); // барлық құрылғыдан шығару
    });
    const setCookie = await startSession(req, id);
    return json(res, 200, {ok: true, ...await payload(id)}, {'Set-Cookie': setCookie});
  }

  async function logout({req, res}) {
    const token = tokenFrom(req);
    if (token) await db.query('DELETE FROM sessions WHERE token_hash = ?', [S.sha256(token)]);
    return json(res, 200, {ok: true}, {'Set-Cookie': clearCookie(req)});
  }

  async function getMe({req, res}) {
    const user = await userFromReq(req);
    if (!user) return json(res, 200, {user: null});
    return json(res, 200, await payload(user.id));
  }

  async function updateMe({res, body, user}) {
    const sets = [], vals = [];
    if (body.name !== undefined) { const name = S.cleanName(body.name); if (!name) return fail(res, 400, 'BAD_NAME'); sets.push('full_name = ?'); vals.push(name); }
    if (body.category !== undefined) { if (!S.validCategory(body.category)) return fail(res, 400, 'BAD_CATEGORY'); sets.push('category = ?'); vals.push(body.category); }
    if (body.subject !== undefined) { if (!S.validSubject(body.subject)) return fail(res, 400, 'BAD_SUBJECT'); sets.push('subject = ?'); vals.push(body.subject); }
    if (!sets.length) return fail(res, 400, 'BAD_PROFILE');
    await db.query(`UPDATE users SET ${sets.join(', ')}, updated_at = ? WHERE id = ?`, [...vals, date(), user.id]);
    const [u] = await db.query('SELECT id, email, full_name, category, subject, photo FROM users WHERE id = ?', [user.id]);
    return json(res, 200, {ok: true, user: pubUser(u)});
  }

  async function setPhoto({res, body, user}) {
    const photo = body.photo;
    if (photo === '' || photo === null) {
      await db.query('UPDATE users SET photo = NULL, updated_at = ? WHERE id = ?', [date(), user.id]);
      return json(res, 200, {ok: true, photo: ''});
    }
    const m = typeof photo === 'string' && photo.length <= MAX_PHOTO_CHARS && /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(photo);
    const head = m && Buffer.from(m[1].slice(0, 8), 'base64');
    if (!m || !head || head[0] !== 0xFF || head[1] !== 0xD8 || head[2] !== 0xFF) return fail(res, 400, 'BAD_PHOTO');
    await db.query('UPDATE users SET photo = ?, updated_at = ? WHERE id = ?', [photo, date(), user.id]);
    return json(res, 200, {ok: true, photo});
  }

  async function deleteMe({req, res, user}) {
    await db.tx(async q => {
      await q('DELETE FROM mistakes WHERE user_id = ?', [user.id]);
      await q('DELETE FROM attempts WHERE user_id = ?', [user.id]);
      await q('DELETE FROM sessions WHERE user_id = ?', [user.id]);
      await q('DELETE FROM email_codes WHERE email = ?', [user.email]);
      await q('DELETE FROM users WHERE id = ?', [user.id]);
    });
    return json(res, 200, {ok: true}, {'Set-Cookie': clearCookie(req)});
  }

  async function addAttempt({res, body, user}) {
    const wait = lim.take('attempt:' + user.id, 120, 3600000);
    if (wait) return fail(res, 429, 'RATE_LIMIT', {retryAfter: wait});
    const {subject, total, correct, seconds} = body;
    const right = idList(body.right, 100), wrong = idList(body.wrong, 100);
    if (!S.validSubject(subject) || !isInt(total, 1, 100) || !isInt(correct, 0, total) || !isInt(seconds, 0, 86400)
      || !right || !wrong || right.length + wrong.length > total || right.some(i => wrong.includes(i))) return fail(res, 400, 'BAD_ATTEMPT');
    const at = date(), percent = Math.round(correct / total * 100), mode = body.mistakesMode === true ? 1 : 0;
    await db.tx(async q => {
      await q('INSERT INTO attempts (user_id, subject, total, correct, percent, seconds, mistakes_mode, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [user.id, subject, total, correct, percent, seconds, mode, at]);
      if (right.length) await q('DELETE FROM mistakes WHERE user_id = ? AND question_id IN (?)', [user.id, right]);
      if (wrong.length) await q('INSERT IGNORE INTO mistakes (user_id, question_id, subject, created_at) VALUES ?', [wrong.map(id => [user.id, id, subject, at])]);
    });
    const rows = await db.query('SELECT question_id FROM mistakes WHERE user_id = ? AND subject = ? ORDER BY created_at, question_id', [user.id, subject]);
    return json(res, 200, {ok: true, attempt: {d: at.toISOString(), s: subject, c: correct, n: total, p: percent, sec: seconds, err: Boolean(mode)}, mistakes: rows.map(r => r.question_id)});
  }

  async function clearAttempts({res, user}) {
    await db.tx(async q => {
      await q('DELETE FROM mistakes WHERE user_id = ?', [user.id]);
      await q('DELETE FROM attempts WHERE user_id = ?', [user.id]);
    });
    return json(res, 200, {ok: true});
  }

  const ROUTES = {
    'POST /api/auth/code': {fn: sendCode},
    'POST /api/auth/signup': {fn: signup},
    'POST /api/auth/login': {fn: login},
    'POST /api/auth/reset': {fn: reset},
    'POST /api/auth/logout': {fn: logout},
    'GET /api/me': {fn: getMe},
    'POST /api/me': {fn: updateMe, auth: true},
    'POST /api/me/photo': {fn: setPhoto, auth: true, max: MAX_PHOTO_CHARS + 4096},
    'POST /api/me/delete': {fn: deleteMe, auth: true},
    'POST /api/attempts': {fn: addAttempt, auth: true},
    'POST /api/attempts/clear': {fn: clearAttempts, auth: true},
  };

  let lastCleanup = 0;
  async function cleanup() {
    if (now() - lastCleanup < 3600000) return;
    lastCleanup = now();
    await db.query('DELETE FROM sessions WHERE expires_at < ?', [date()]);
    await db.query('DELETE FROM email_codes WHERE created_at < ?', [date(-2 * 86400000)]);
  }

  async function handle(req, res, pathname) {
    const route = ROUTES[`${req.method} ${pathname}`];
    if (!route) return false;
    if (!db) { fail(res, 503, 'DB_NOT_CONFIGURED'); return true; }
    const ctx = {req, res, body: {}, ip: clientIp(req, env), user: null};
    if (req.method === 'POST') {
      if (!sameOrigin(req)) { fail(res, 403, 'FORBIDDEN_ORIGIN'); return true; }
      const parsed = await readJson(req, route.max || 16 * 1024);
      if (!parsed.ok) { json(res, parsed.status, {error: parsed.error, code: parsed.code}); return true; }
      ctx.body = parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data) ? parsed.data : {};
    }
    try { await db.ready(); } catch (err) {
      log.error('[MySQL]', dbErrorHint(err));
      fail(res, 503, 'DB_UNAVAILABLE');
      return true;
    }
    try {
      if (route.auth) {
        ctx.user = await userFromReq(req);
        if (!ctx.user) { fail(res, 401, 'AUTH_REQUIRED', {}, {'Set-Cookie': clearCookie(req)}); return true; }
      }
      await route.fn(ctx);
    } catch (err) {
      log.error('[API]', pathname, err && (err.code || err.message));
      if (!res.headersSent) fail(res, 500, 'SERVER_ERROR');
    }
    cleanup().catch(() => {});
    return true;
  }

  // AI чат: дерекқор қосулы болса, тек кірген мұғалімге рұқсат.
  async function chatGate(req) {
    if (!db) return null;
    try {
      await db.ready();
      return (await userFromReq(req)) ? null : {status: 401, code: 'AUTH_REQUIRED', error: MSG.AUTH_REQUIRED};
    } catch (err) {
      log.error('[MySQL]', dbErrorHint(err));
      return {status: 503, code: 'DB_UNAVAILABLE', error: MSG.DB_UNAVAILABLE};
    }
  }

  async function init() {
    if (!db) return {ok: false, message: 'Дерекқор: .env ішінде DB_NAME жоқ — тіркелу мен кіру жұмыс істемейді.'};
    try {
      await db.ready();
      return {ok: true, message: `MySQL: «${db.cfg.database}» дерекқорына қосылды (${db.cfg.host}:${db.cfg.port}).`};
    } catch (err) { return {ok: false, message: dbErrorHint(err)}; }
  }

  return {enabled: Boolean(db), handle, chatGate, init, userFromReq};
}

module.exports = {createApi, MSG};
