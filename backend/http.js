'use strict';
// HTTP көмекші функциялары: JSON жауап, JSON денені оқу, сұраныс көзін тексеру.

function json(res, status, data, extra = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra});
  res.end(body);
}

// Басқа сайттан жіберілген сұранысты қабылдамау (CSRF қорғанысы).
function sameOrigin(req) {
  const site = req.headers['sec-fetch-site'];
  if (site && site !== 'same-origin' && site !== 'none') return false;
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    return parsed.host === req.headers.host && ['http:', 'https:'].includes(parsed.protocol);
  } catch { return false; }
}

async function readJson(req, maxBytes) {
  const ctype = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (ctype !== 'application/json') return {ok: false, status: 415, code: 'UNSUPPORTED_MEDIA', error: 'JSON деректерін жіберіңіз.'};
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) return {ok: false, status: 413, code: 'TOO_LARGE', error: 'Сұраныс тым үлкен.'};
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw.trim()) return {ok: true, data: {}};
  try { return {ok: true, data: JSON.parse(raw)}; }
  catch { return {ok: false, status: 400, code: 'BAD_JSON', error: 'JSON пішімі қате.'}; }
}

function clientIp(req, env = process.env) {
  if (env.TRUST_PROXY === '1') {
    const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (forwarded) return forwarded.slice(0, 45);
  }
  return String(req.socket.remoteAddress || 'unknown').slice(0, 45);
}

module.exports = {json, sameOrigin, readJson, clientIp};
