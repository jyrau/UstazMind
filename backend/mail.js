'use strict';
// Растау кодын email-ге жіберу. Үш режим:
//  1) BREVO_API_KEY бар — Brevo HTTP API (бұлттағы хостингтер SMTP порттарын жапқанда керек);
//  2) SMTP_USER/SMTP_PASS бар — SMTP (мысалы, Gmail, компьютерде);
//  3) ештеңе жоқ — тест режимі: код сервер терезесінде көрсетіледі.

const TEXT = {
  kk: {
    signup: ['тіркелуді растау коды', 'UstazMind сайтында тіркелуді растау коды:'],
    reset: ['құпиясөзді өзгерту коды', 'UstazMind сайтында құпиясөзді өзгерту коды:'],
    hello: 'Сәлеметсіз бе!',
    ttl: 'Код 5 минут жарамды. Оны ешкімге айтпаңыз.',
    ignore: 'Егер бұл сұранысты сіз жібермесеңіз, хатты елемеңіз.',
  },
  ru: {
    signup: ['код подтверждения регистрации', 'Код подтверждения регистрации на сайте UstazMind:'],
    reset: ['код для смены пароля', 'Код для смены пароля на сайте UstazMind:'],
    hello: 'Здравствуйте!',
    ttl: 'Код действует 5 минут. Никому его не сообщайте.',
    ignore: 'Если вы не отправляли этот запрос, просто проигнорируйте письмо.',
  },
};

function buildMessage({code, purpose, lang}) {
  const t = TEXT[lang === 'ru' ? 'ru' : 'kk'], [title, line] = t[purpose === 'reset' ? 'reset' : 'signup'];
  const subject = `${code} — UstazMind ${title}`;
  const text = `${t.hello}\n\n${line} ${code}\n\n${t.ttl}\n${t.ignore}\n\nUstazMind`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#191C2B">
<p style="font-size:20px;font-weight:700;margin:0 0 18px">Ustaz<span style="color:#2340D0">Mind</span></p>
<p style="margin:0 0 8px">${t.hello}</p><p style="margin:0 0 14px">${line}</p>
<p style="font-size:34px;font-weight:700;letter-spacing:8px;margin:0 0 18px;padding:14px 0;text-align:center;border:2px dashed #2340D0;border-radius:6px">${code}</p>
<p style="margin:0 0 6px;color:#5A5F76">${t.ttl}</p><p style="margin:0;color:#5A5F76">${t.ignore}</p></div>`;
  return {subject, text, html};
}

// «UstazMind <ustazmind@gmail.com>» → {name, email}
function parseFrom(value, fallbackEmail) {
  const raw = String(value || '').replace(/[\r\n]+/g, ' ').trim();
  const m = /^(.*?)\s*<([^<>\s]+@[^<>\s]+)>$/.exec(raw);
  if (m) return {name: m[1].replace(/^"|"$/g, '').trim() || 'UstazMind', email: m[2]};
  const email = /^[^<>\s]+@[^<>\s]+$/.test(raw) ? raw : String(fallbackEmail || '').trim();
  return {name: 'UstazMind', email};
}

function createBrevoMailer(env, {fetchImpl = globalThis.fetch} = {}) {
  const key = String(env.BREVO_API_KEY || '').trim();
  const sender = parseFrom(env.MAIL_FROM, env.SMTP_USER);
  return {
    mode: 'brevo',
    describe: () => sender.email
      ? `Email: Brevo API арқылы ${sender.email} атынан жіберіледі.`
      : 'Email: Brevo API бапталған, бірақ MAIL_FROM жоқ — хат жіберілмейді.',
    async sendCode({to, code, purpose, lang}) {
      if (!sender.email) throw new Error('BREVO_NO_SENDER: .env ішіне MAIL_FROM жазыңыз');
      const msg = buildMessage({code, purpose, lang});
      const r = await fetchImpl('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {'api-key': key, 'content-type': 'application/json', accept: 'application/json'},
        body: JSON.stringify({sender, to: [{email: to}], subject: msg.subject, htmlContent: msg.html, textContent: msg.text}),
        signal: AbortSignal.timeout(15000),
      });
      if (!r.ok) {
        let detail = '';
        try { const j = await r.json(); detail = String(j.message || j.code || '').slice(0, 160); } catch { /* бос */ }
        throw new Error(`BREVO_${r.status}${detail ? ': ' + detail : ''}`);
      }
    },
  };
}

function createMailer(env = process.env, {log = console, fetchImpl} = {}) {
  if (String(env.BREVO_API_KEY || '').trim()) return createBrevoMailer(env, {fetchImpl});
  const user = String(env.SMTP_USER || '').trim();
  const pass = String(env.SMTP_PASS || '').replace(/\s+/g, ''); // Gmail қолданба құпиясөзі бос орынмен көрсетіледі
  const configured = Boolean(user && pass && !/PASTE_|YOUR_|xxxx/i.test(pass));
  if (!configured) {
    return {
      mode: 'console',
      describe: () => 'Email: ТЕСТ РЕЖИМІ — кодтар осы терезеде көрсетіледі (SMTP_USER/SMTP_PASS бапталмаған).',
      async sendCode({to, code, purpose}) {
        log.log(`\n[ТЕСТ РЕЖИМІ] ${to} — ${purpose === 'reset' ? 'құпиясөзді өзгерту' : 'тіркелу'} коды: ${code}\n`);
      },
    };
  }
  const port = Number(env.SMTP_PORT || 465);
  const host = String(env.SMTP_HOST || 'smtp.gmail.com').trim();
  const fromRaw = String(env.MAIL_FROM || `UstazMind <${user}>`).replace(/[\r\n]+/g, ' ').trim();
  let transport = null;
  function getTransport() {
    if (transport) return transport;
    let nodemailer;
    try { nodemailer = require('nodemailer'); } catch (err) {
      if (err && err.code === 'MODULE_NOT_FOUND') throw new Error('nodemailer пакеті орнатылмаған. Жоба бумасында «npm install» орындаңыз.');
      throw err;
    }
    transport = nodemailer.createTransport({host, port, secure: port === 465, auth: {user, pass},
      connectionTimeout: 15000, greetingTimeout: 10000, socketTimeout: 20000});
    return transport;
  }
  return {
    mode: 'smtp',
    describe: () => `Email: ${host}:${port} арқылы ${user} атынан жіберіледі.`,
    async sendCode({to, code, purpose, lang}) {
      const msg = buildMessage({code, purpose, lang});
      await getTransport().sendMail({from: fromRaw, to, subject: msg.subject, text: msg.text, html: msg.html});
    },
    verify: () => getTransport().verify(),
  };
}

module.exports = {createMailer, buildMessage, parseFrom};
