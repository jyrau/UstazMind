UstazMind — педагогтердің аттестацияға (ПББ) дайындығы
28 пән мен блок, 5 800 сұрақ, таймерлі тест, жеке кабинет, Gemini AI көмекші.

ІСКЕ ҚОСУ (LARAGON)
1. Laragon-ды ашып, «Start All» басыңыз (MySQL қосулы болуы керек).
2. Терминалда:
     cd C:\laragon\www\UstazMind
     npm install        (бір рет қана)
     npm start
3. Терминалда шыққан «ТЕСТ БЕТІ» сілтемесін ашыңыз (әдетте http://localhost:3000).
   Бір уақытта тек бір сервер қосыңыз. .env өзгерсе, серверді қайта қосыңыз (Ctrl+C, npm start).

EMAIL-КОД
- .env ішінде SMTP_USER, SMTP_PASS (Gmail «Пароль приложения»), MAIL_FROM, APP_SECRET толтырылса,
  код поштаға келеді. Бос болса — тест режимі: код терминалда шығады.

ИНТЕРНЕТКЕ ШЫҒАРУ (ALWAYSDATA.COM)
- deploy-alwaysdata.bat файлын екі рет басыңыз. Қадамдары: README.md → «alwaysdata.com».

МАҢЫЗДЫ
- .env файлын ешкімге жібермеңіз және ZIP-ке салмаңыз (ішінде Gemini кілті мен Gmail құпиясөзі бар).
- Сұрақ қосу: questions-src бумасындағы .txt файлдың СОҢЫНА қосып, «npm run questions» орындаңыз.

Толық нұсқаулық: README.md
