'use strict';
// Бұлтқа шығару: TiDB (TLS), Brevo API арқылы хат, render.yaml-да құпия жоқ.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {dbConfig} = require('../backend/db');
const {createMailer, parseFrom} = require('../backend/mail');

const ROOT = path.join(__dirname, '..');

test('DB_SSL=1 болса, MySQL-ға шифрланған (TLS) қосылу қосылады', () => {
  assert.equal(dbConfig({DB_NAME: 'ustazmind'}).ssl, undefined);
  const cfg = dbConfig({DB_NAME: 'ustazmind', DB_SSL: '1', DB_PORT: '4000', DB_HOST: 'gateway01.eu-central-1.prod.aws.tidbcloud.com'});
  assert.deepEqual(cfg.ssl, {minVersion: 'TLSv1.2', rejectUnauthorized: true});
  assert.equal(cfg.port, 4000);
});

test('MAIL_FROM дұрыс талданады', () => {
  assert.deepEqual(parseFrom('UstazMind <ustazmind@gmail.com>'), {name: 'UstazMind', email: 'ustazmind@gmail.com'});
  assert.deepEqual(parseFrom('ustazmind@gmail.com'), {name: 'UstazMind', email: 'ustazmind@gmail.com'});
  assert.deepEqual(parseFrom('', 'a@b.kz'), {name: 'UstazMind', email: 'a@b.kz'});
});

test('BREVO_API_KEY болса, хат Brevo API арқылы жіберіледі', async () => {
  const calls = [];
  const fetchImpl = async (url, opts) => { calls.push({url, opts}); return {ok: true, status: 201, json: async () => ({messageId: 'x'})}; };
  const mailer = createMailer({BREVO_API_KEY: 'xkeysib-test', MAIL_FROM: 'UstazMind <ustazmind@gmail.com>', SMTP_USER: 'other@gmail.com', SMTP_PASS: 'abcdabcdabcdabcd'}, {fetchImpl});
  assert.equal(mailer.mode, 'brevo');
  assert.match(mailer.describe(), /Brevo API арқылы ustazmind@gmail\.com/);
  await mailer.sendCode({to: 'teacher@mail.kz', code: '482915', purpose: 'signup', lang: 'kk'});
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://api.brevo.com/v3/smtp/email');
  assert.equal(calls[0].opts.headers['api-key'], 'xkeysib-test');
  const body = JSON.parse(calls[0].opts.body);
  assert.deepEqual(body.sender, {name: 'UstazMind', email: 'ustazmind@gmail.com'});
  assert.deepEqual(body.to, [{email: 'teacher@mail.kz'}]);
  assert.match(body.subject, /482915/);
  assert.match(body.htmlContent, /482915/);
});

test('Brevo қате қайтарса, себебі хабарламада көрінеді', async () => {
  const fetchImpl = async () => ({ok: false, status: 400, json: async () => ({code: 'invalid_parameter', message: 'Sender is not valid'})});
  const mailer = createMailer({BREVO_API_KEY: 'xkeysib-test', MAIL_FROM: 'ustazmind@gmail.com'}, {fetchImpl});
  await assert.rejects(() => mailer.sendCode({to: 't@mail.kz', code: '111111', purpose: 'reset', lang: 'ru'}), /BREVO_400: Sender is not valid/);
});

test('Brevo жоқ болса, бұрынғыдай SMTP немесе тест режимі', () => {
  assert.equal(createMailer({SMTP_USER: 'u@gmail.com', SMTP_PASS: 'abcd efgh ijkl mnop'}).mode, 'smtp');
  assert.equal(createMailer({}, {log: {log() {}}}).mode, 'console');
});

test('render.yaml бұлтқа дұрыс бапталған және ішінде құпия жоқ', () => {
  const y = fs.readFileSync(path.join(ROOT, 'render.yaml'), 'utf8');
  assert.match(y, /plan: free/);
  assert.match(y, /startCommand: node launcher\.js/);
  assert.match(y, /key: HOST\s+value: 0\.0\.0\.0/);
  assert.match(y, /key: DB_SSL\s+value: "1"/);
  assert.match(y, /key: APP_SECRET\s+generateValue: true/);
  for (const k of ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'BREVO_API_KEY', 'GEMINI_API_KEY']) {
    assert.match(y, new RegExp(`key: ${k}\\s+sync: false`), k);
  }
  assert.doesNotMatch(y, /xkeysib-|AIza|SMTP_PASS/);
  assert.match(fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8'), /^\.env$/m);
});
