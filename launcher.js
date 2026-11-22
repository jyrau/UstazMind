'use strict';
// Start UstazMind even if an older copy already uses port 3000.
// A different localhost port means the old site's service-worker/cache cannot mask this version.
const fs = require('node:fs');
const path = require('node:path');
const {exec} = require('node:child_process');
const {createServer,loadEnv} = require('./server');

const root = __dirname;
const bank = path.join(root,'questions.js');
if (!fs.existsSync(bank) || fs.statSync(bank).size < 500000) {
  console.error('ҚАТЕ: questions.js табылмады немесе толық емес. ZIP архивін түгел ашыңыз.');
  process.exit(1);
}
loadEnv();
// Ескі .env файлында MySQL жолы болмаса — Laragon әдепкі баптауы.
if (process.env.DB_NAME === undefined) process.env.DB_NAME = 'ustazmind';
const requested = Number(process.env.PORT);
const initial = Number.isInteger(requested) && requested>=1024 && requested<=65000 ? requested : 3000;
// Компьютерде тек 127.0.0.1 тыңдалады. Бұлттағы хостингте (Render т.б.) .env/баптауда HOST=0.0.0.0 болады.
const host = /^(0\.0\.0\.0|::|127\.0\.0\.1|localhost)$/.test(process.env.HOST || '') ? process.env.HOST : '127.0.0.1';
const local = host === '127.0.0.1' || host === 'localhost';
const server = createServer();
let attempt = 0;
const urlFor = port => `http://localhost:${port}/#/test`;
function openWindowsBrowser(url) {
  if (process.platform !== 'win32' || !local) return;
  // URL is constructed exclusively from the selected numeric local port.
  exec(`start "" "${url}"`, {windowsHide:true}, () => {});
}
function listen() {server.listen(initial + attempt,host);}
server.on('error', err => {
  // Бұлтта порт нақты берілген, сондықтан басқа портқа ауыспаймыз.
  if (err.code === 'EADDRINUSE' && local && attempt < 30) {
    if (attempt === 0) console.log(`\nЕскерту: localhost:${initial} портында бұрынғы сайт жұмыс істеп тұр.`);
    attempt += 1;
    console.log(`Жаңа порт тексерілуде: ${initial + attempt} ...`);
    listen();
    return;
  }
  console.error('Сервер іске қосылмады:',err.message);
  process.exitCode = 1;
});
server.on('listening',() => {
  const port = server.address().port;
  const url = urlFor(port);
  console.log('\n======================================================');
  console.log('USTAZMIND v27: 28 ПӘН МЕН БЛОК, 5800 СҰРАҚ');
  console.log('ТЕСТ БЕТІ:',url);
  console.log('======================================================');
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes('PASTE_')) {
    console.log('Ескерту: Gemini AI үшін .env ішіне GEMINI_API_KEY енгізіңіз. Тесттерге кілт қажет емес.');
  }
  console.log(server.mailer.describe());
  console.log('Тоқтату: Ctrl+C. Осы терезені жаппаңыз.\n');
  server.api.init().then(r => {
    console.log((r.ok ? '✓ ' : '✗ ') + r.message + '\n');
    openWindowsBrowser(url);
  });
});
listen();
