'use strict';
// MySQL / MariaDB қосылымы (mysql2). Дерекқор мен кестелер бірінші қосылғанда автоматты жасалады.
const fs = require('node:fs');
const path = require('node:path');

function dbConfig(env = process.env) {
  const database = String(env.DB_NAME || '').trim();
  if (!database) return null;
  // «-» alwaysdata аккаунт атында кездеседі (мысалы, ustaz-mind_ustazmind).
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(database)) throw new Error('DB_NAME тек латын әріп, сан, _ және - таңбасынан тұруы керек.');
  const port = Number(env.DB_PORT || 3306);
  return {
    host: String(env.DB_HOST || '127.0.0.1').trim(),
    port: Number.isInteger(port) && port > 0 && port < 65536 ? port : 3306,
    user: String(env.DB_USER || 'root').trim(),
    password: String(env.DB_PASSWORD || ''),
    database,
    // Бұлттағы MySQL (мысалы, TiDB Cloud) тек шифрланған қосылуды қабылдайды: .env-те DB_SSL=1.
    ssl: env.DB_SSL === '1' ? {minVersion: 'TLSv1.2', rejectUnauthorized: true} : undefined,
  };
}

function schemaStatements() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8')
    .split(/\r?\n/).filter(line => !/^\s*--/.test(line)).join('\n');
  return sql.split(/;\s*(?:\n|$)/).map(s => s.trim()).filter(Boolean);
}

function loadDriver() {
  try { return require('mysql2/promise'); } catch (err) {
    if (err && err.code === 'MODULE_NOT_FOUND') {
      const e = new Error('mysql2 пакеті орнатылмаған. Жоба бумасында «npm install» орындаңыз.');
      e.code = 'NO_DRIVER';
      throw e;
    }
    throw err;
  }
}

function createDb(cfg) {
  let pool = null, pending = null;
  async function init() {
    const mysql = loadDriver();
    const base = {host: cfg.host, port: cfg.port, user: cfg.user, password: cfg.password, charset: 'utf8mb4', timezone: 'Z', connectTimeout: 8000, ...(cfg.ssl ? {ssl: cfg.ssl} : {})};
    const conn = await mysql.createConnection(base);
    try {
      await conn.query(`CREATE DATABASE IF NOT EXISTS \`${cfg.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    } catch (err) {
      // Хостингте дерекқорды панель арқылы жасайды: құқық жоқ болса, бар дерекқорды қолданамыз.
      if (!['ER_DBACCESS_DENIED_ERROR', 'ER_ACCESS_DENIED_ERROR', 'ER_SPECIFIC_ACCESS_DENIED_ERROR'].includes(err.code)) throw err;
    } finally { await conn.end().catch(() => {}); }
    const p = mysql.createPool({...base, database: cfg.database, waitForConnections: true, connectionLimit: 10, maxIdle: 5, idleTimeout: 60000, enableKeepAlive: true});
    try {
      for (const statement of schemaStatements()) await p.query(statement);
    } catch (err) { await p.end().catch(() => {}); throw err; }
    pool = p;
    return p;
  }
  function ready() {
    if (pool) return Promise.resolve(pool);
    if (!pending) pending = init().finally(() => { pending = null; });
    return pending;
  }
  async function query(sql, params = []) {
    const p = await ready();
    const [rows] = await p.query(sql, params);
    return rows;
  }
  async function tx(fn) {
    const p = await ready();
    const conn = await p.getConnection();
    try {
      await conn.beginTransaction();
      const q = async (sql, params = []) => (await conn.query(sql, params))[0];
      const result = await fn(q);
      await conn.commit();
      return result;
    } catch (err) {
      await conn.rollback().catch(() => {});
      throw err;
    } finally { conn.release(); }
  }
  async function close() {
    if (pending) await pending.catch(() => {});
    if (pool) { const p = pool; pool = null; await p.end(); }
  }
  return {cfg, ready, query, tx, close};
}

// Қате кодына қарап, мұғалімге түсінікті түсіндірме.
function dbErrorHint(err) {
  const code = err && err.code;
  if (code === 'NO_DRIVER') return err.message;
  if (code === 'ECONNREFUSED' || code === 'ETIMEDOUT' || code === 'ENOTFOUND') return 'MySQL серверіне қосылу мүмкін болмады. Компьютерде: Laragon терезесінде «Start All» басыңыз. Хостингте: .env ішіндегі DB_HOST мәнін тексеріңіз.';
  if (code === 'ER_ACCESS_DENIED_ERROR') return 'MySQL логині не құпиясөзі қате. .env ішіндегі DB_USER және DB_PASSWORD мәнін тексеріңіз.';
  if (code === 'ER_BAD_DB_ERROR') return 'Дерекқор табылмады. .env ішіндегі DB_NAME мәнін тексеріңіз.';
  return `Дерекқор қатесі: ${code || (err && err.message) || 'белгісіз'}`;
}

module.exports = {dbConfig, createDb, dbErrorHint, schemaStatements};
