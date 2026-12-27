'use strict';
// Серверді тексеру: «npm run check». Node.js нұсқасы, MySQL, email және Gemini баптауын көрсетеді.
// Компьютерде де, alwaysdata SSH терминалында да жұмыс істейді. Құпия мәндерді экранға шығармайды.
const {loadEnv, listenHost} = require('../server');
const {dbConfig, createDb, dbErrorHint} = require('../backend/db');
const {createMailer} = require('../backend/mail');

async function main() {
  loadEnv();
  if (process.env.DB_NAME === undefined) process.env.DB_NAME = 'ustazmind';
  let ok = true;
  const line = (good, text) => { console.log(`${good ? '✓' : '✗'} ${text}`); if (!good) ok = false; };

  const major = Number(process.versions.node.split('.')[0]);
  line(major >= 20, `Node.js ${process.versions.node}${major >= 20 ? '' : ' — кемі 20 керек (alwaysdata: Environment → Node.js → 22)'}`);
  console.log(`  Тыңдалатын мекенжай: ${listenHost()}:${process.env.PORT || 3000}`);

  let db = null;
  try {
    const cfg = dbConfig();
    if (!cfg) line(false, 'MySQL: .env ішінде DB_NAME жоқ');
    else {
      db = createDb(cfg);
      await db.ready();
      line(true, `MySQL: «${cfg.database}» дерекқорына қосылды (${cfg.host}:${cfg.port}), кестелер дайын`);
    }
  } catch (err) {
    line(false, `MySQL: ${err.code ? dbErrorHint(err) : err.message}`);
  } finally {
    if (db) await db.close().catch(() => {});
  }

  const mailer = createMailer(process.env, {log: {log() {}}});
  if (mailer.mode === 'console') {
    line(false, 'Email: тест режимі — SMTP_USER/SMTP_PASS немесе BREVO_API_KEY толтырылмаған, код поштаға бармайды');
  } else if (mailer.verify) {
    try {
      await mailer.verify();
      line(true, mailer.describe());
    } catch (err) {
      line(false, `Email: SMTP-ге кіру мүмкін болмады (${err.code || err.responseCode || err.message})`);
    }
  } else {
    line(true, mailer.describe());
  }

  const key = String(process.env.GEMINI_API_KEY || '').trim();
  console.log(key.length >= 16 ? '✓ Gemini: API кілті енгізілген' : '! Gemini: GEMINI_API_KEY жоқ — AI көмекші жұмыс істемейді (тесттер жұмыс істей береді)');

  console.log(ok ? '\nБәрі дайын.' : '\nЖоғарыдағы ✗ жолдарын түзетіңіз.');
  process.exitCode = ok ? 0 : 1;
}

main().catch(err => { console.error(err); process.exitCode = 1; });
