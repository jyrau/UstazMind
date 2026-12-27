const IC={ped:'<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',kaz:'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',rus:'<path d="M4 7V5h16v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',math:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h4"/>',inf:'<path d="m8 8-5 4 5 4"/><path d="m16 8 5 4-5 4"/><path d="m14 5-4 14"/>',phys:'<circle cx="12" cy="12" r="1.5"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',chem:'<path d="M9 3h6"/><path d="M10 3v6L4.5 19a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 9V3"/><path d="M7.5 15h9"/>',bio:'<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.1-6C9.5 14.5 12 13 13 12"/>',geo:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>',hist:'<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2 3 7h18z"/>',whist:'<path d="M6 2h12M6 22h12"/><path d="M7 2v4a5 5 0 0 0 2 4l3 2-3 2a5 5 0 0 0-2 4v4"/><path d="M17 2v4a5 5 0 0 1-2 4l-3 2 3 2a5 5 0 0 1 2 4v4"/>',eng:'<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',prim:'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',pe:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',art:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',law:'<path d="m16 16 3-8 3 8c-.9.6-1.9 1-3 1s-2.1-.4-3-1z"/><path d="m2 16 3-8 3 8c-.9.6-1.9 1-3 1s-2.1-.4-3-1z"/><path d="M7 21h10M12 3v18M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>'};const ico=k=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const SUBJ={math:[ico('math'),'Математика'],phys:[ico('phys'),'Физика'],chem:[ico('chem'),'Химия'],inf:[ico('inf'),'Информатика'],kazlang:[ico('kaz'),'Қазақ тілі'],kazlit:[ico('kaz'),'Қазақ әдебиеті'],ruslang:[ico('rus'),'Орыс тілі'],ruslit:[ico('rus'),'Орыс әдебиеті'],eng:[ico('eng'),'Ағылшын тілі'],hist:[ico('hist'),'Қазақстан тарихы'],whist:[ico('whist'),'Дүниежүзі тарихы'],geo:[ico('geo'),'География'],bio:[ico('bio'),'Биология'],prim:[ico('prim'),'Бастауыш сынып'],pe:[ico('pe'),'Дене шынықтыру'],music:[ico('art'),'Музыка'],crafts:[ico('art'),'Көркем еңбек'],law:[ico('law'),'Құқық негіздері'],self:[ico('ped'),'Өзін-өзі тану'],ped:[ico('ped'),'Педагогика']};
// «Бастауыш және орта білім» тобының 20 пәні (ҰТО каталогындағы '*').
const SCHOOL_KEYS=Object.keys(SUBJ);
// ПББ-ның басқа топтарына арналған блоктар. Сұрақтары questions-extra.js ішінде (дереккөзі: questions-src/*.txt).
const BLOCK_SUBJ={ppn:[ico('ped'),'Педагогика және психология негіздері'],preschool:[ico('prim'),'Мектепке дейінгі педагогика және психология'],surdo:[ico('ped'),'Сурдопедагогика'],tiflo:[ico('ped'),'Тифлопедагогика'],logop:[ico('ped'),'Логопедия'],olig:[ico('ped'),'Олигофренопедагогика'],zan:[ico('law'),'Білім беру заңнамасы (басшыларға)'],metod:[ico('law'),'Оқыту әдістемесі және заңнама (әдіскерлерге)']};
Object.assign(SUBJ,BLOCK_SUBJ);
// Басты бет пен «Тест» бетінің жалпы тізімі: 20 мектеп пәні + блоктар (ТжКБ мамандықтарынсыз).
const MAIN_KEYS=Object.keys(SUBJ);
// ТжКБ-ның 230 мамандығы (tvet.js). Кілті 'tv'+код, мәні [белгіше, атауы, коды]. Сұрағы жоқ мамандық «жақында» болып тұрады.
const TVET=window.USTAZMIND_TVET||{fields:[],list:[]};
IC.tool='<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>';
const TVET_KEYS=TVET.list.map(([c,n])=>{const k='tv'+c;SUBJ[k]=[ico('tool'),n,c];return k});
const tvetOf=f=>TVET_KEYS.filter(k=>k.startsWith('tv'+f));
// Сұрақтар: questions.js (0–1999, 20 пән) + questions-extra.js (әр блоктың өз нөмір аралығы, мысалы 3000–3999).
// Сұрақтың нөмірі «Қателерді қайталау» үшін дерекқорда сақталады, сондықтан нөмірлер өзгермеуі керек.
const Q=window.USTAZMIND_QUESTIONS;
if(!Array.isArray(Q)||!Q[0]||!Q[1999])throw new Error('Сұрақтар қоры жүктелмеді. questions.js файлын тексеріңіз.');
const QN=Q.reduce(n=>n+1,0);
const $=s=>document.querySelector(s),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st={g(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},s(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
// Бір тестке пәніне қарай берілетін жалпы уақыт (сұрақ санына тәуелсіз).
const STEM_SUBJECTS=new Set(['math','phys','chem','inf']),MIN90_SUBJECTS=new Set(['zan','metod']);
const testDurationMinutes=subject=>STEM_SUBJECTS.has(subject)?125:MIN90_SUBJECTS.has(subject)?90:80;
// Тесттегі сұрақ саны: 25 немесе толық ҰТО форматы (басшыларда 60, қалғанында 50).
const TEST_COUNTS=[25,50,60];
const countsFor=cat=>cat==='head'?[25,60]:[25,50];
const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let T=null,RES=null,CH=[],ATT=[],ATTERR='',ABORT=null,REVEAL=null,pend=null,timer=null,busy=false;
/* ---------- Тіл: қазақша / орысша ---------- */
var lang=st.g('att_lang','kk');
// Бастапқы Word сұрақтары түпнұсқа тілінде көрсетіледі.
const QT=q=>[q[1],q[2]];
const D={"Жеке кабинет":"Личный кабинет","Профильді өңдеу":"Редактировать профиль","Сақтау":"Сохранить","Тарихты тазалау":"Очистить историю","Аккаунтты жою":"Удалить аккаунт","Басқа пәндер":"Другие предметы","Қазақ тілі мен әдебиеті":"Казахский язык и литература","Орыс тілі мен әдебиеті":"Русский язык и литература","Информатика":"Информатика","Физика":"Физика","Химия":"Химия","Биология":"Биология","География":"География","Дүниежүзі тарихы":"Всемирная история","Бастауыш сынып":"Начальные классы","Дене шынықтыру":"Физическая культура","Музыка, көркем еңбек":"Музыка, художественный труд","жақында":"скоро","Басты":"Главная","Көмекші":"Помощник","Кіру":"Войти","Шығу":"Выйти","Тіркелу":"Регистрация","Көмекшіге сұрақ қою":"Задать вопрос помощнику","пән":"предметов","көмекші":"помощник","AI көмекші":"AI-помощник","Пәндер":"Предметы","Математика":"Математика","Қазақ тілі":"Казахский язык","Қазақстан тарихы":"История Казахстана","Құқық негіздері":"Основы права","Ағылшын тілі":"Английский язык","Сұрағыңызды жазыңыз...":"Напишите вопрос...","Жіберу":"Отправить","Артқа":"Назад","Келесі":"Далее","Аяқтау":"Завершить","Тамаша нәтиже!":"Отличный результат!","Жақсы, жалғастырыңыз":"Хорошо, продолжайте","Қайталап көрейік":"Давайте повторим","Жаңа тест":"Новый тест","Қателерді талдау":"Разбор ошибок","Дұрыс":"Верно","Қате":"Неверно","AI түсіндірсін":"Объяснить с AI","Соңғы тесттер":"Последние тесты","Аты-жөні":"ФИО","Құпиясөз":"Пароль","Құпиясөзді қайталаңыз":"Повторите пароль","Аттестация санаты":"Категория аттестации","Мысалы, Айгүл Сәрсенова":"Например, Айгуль Сарсенова","Аты-жөніңізді енгізіңіз":"Введите ФИО","Құпиясөздер сәйкес емес":"Пароли не совпадают","Қазақ әдебиеті":"Казахская литература","Орыс тілі":"Русский язык","Орыс әдебиеті":"Русская литература","Музыка":"Музыка","Көркем еңбек":"Художественный труд","Өзін-өзі тану":"Самопознание","Тест сұрақтарының саны":"Количество вопросов в тесте","Сұрақтар құжаттардағы түпнұсқа тілде берілген.":"Вопросы приведены на языке оригинальных документов."};
Object.assign(D,{"Тест тапсыру":"Пройти тест","санат":"категорий","сұрақ":"вопросов","Жауап парағы":"Бланк ответов","Пән":"Предмет","Бір сұраққа жауап беріп көріңіз":"Попробуйте ответить на один вопрос","Басқа сұрақ":"Другой вопрос","Толық тест тапсыру":"Пройти полный тест","Дұрыс! Жарайсыз.":"Верно! Молодец.","Тест тапсырыңыз":"Пройдите тест","Тіркеу парағы":"Регистрационный лист","Кіру парағы":"Лист входа","Уақыт":"Время","Педагогика":"Педагогика"});
Object.assign(D,{"Тестіленетін педагогтердің түрлері":"Виды тестируемых педагогов","Өзіңізге сәйкесін таңдаңыз":"Выберите свою группу","Таңдалған топ:":"Выбранная группа:","Мектепке дейінгі білім беру":"Дошкольное образование","Бастауыш және орта білім":"Начальное и среднее образование","Қосымша білім":"Дополнительное образование","ТжКББ":"ТиПО","Арнайы білім":"Специальное образование","Басшылар":"Руководители","Жұмысқа орналастыру және қайта бастау":"Трудоустройство и возобновление","Әдіскерлер":"Методисты","Мектепке дейінгі ұйымдардың және жалпы білім беретін мектептердің, лицейлер мен гимназиялардың мектепалды сыныптарының педагогтері үшін":"Для педагогов дошкольных организаций и предшкольных классов общеобразовательных школ, лицеев и гимназий","Бастауыш, негізгі орта және жалпы орта білім беру ұйымдарының педагогтері үшін":"Для педагогов организаций начального, основного среднего и общего среднего образования","Қосымша білім беру ұйымдарының педагогтері үшін":"Для педагогов организаций дополнительного образования","Техникалық және кәсіптік, орта білімнен кейінгі білім беру ұйымдарының педагогтері үшін":"Для педагогов организаций технического и профессионального, послесреднего образования","Арнаулы білім беру ұйымдарының педагогтері мен білім беру ұйымдарының арнаулы педагогтері үшін":"Для педагогов специальных организаций образования и специальных педагогов организаций образования","Білім беру ұйымдарының басшылары үшін":"Для руководителей организаций образования","Өтілі жоқ және педагогикалық қызметті қайта бастағысы келетін адамдар үшін":"Для лиц без стажа, а также для лиц, желающих возобновить педагогическую деятельность","Әдістемелік кабинеттердің (орталықтардың) әдіскерлері үшін":"Для методистов методических кабинетов (центров)","Педагогика және психология негіздері":"Основы педагогики и психологии","Заңнаманы және нормативтік-құқықтық актілерді білу":"Знание законодательства и нормативных правовых актов"});
Object.assign(D,{"Пәні":"Предмет","Пәні:":"Предмет:","орташа нәтиже":"средний результат","үздік нәтиже":"лучший результат","тест тапсырылды":"тестов пройдено","Қателерді қайталау":"Повторить ошибки","Пәнді өзгерту":"Сменить предмет","Нәтижемен бөлісу":"Поделиться результатом","Жабу":"Закрыть","Фотоны өшіру":"Удалить фото","Пәніңізді таңдаңыз":"Выберите свой предмет","Пәнді таңдаңыз":"Выберите предмет","Кабинет сіздің пәніңізге құрылады. Кейін өзгертуге болады.":"Кабинет строится вокруг вашего предмета. Его можно изменить позже."});
const FR=[["сіздің жауабыңыз: жоқ", "ваш ответ: нет"], ["сіздің жауабыңыз:", "ваш ответ:"], ["дұрыс жауап:", "правильный ответ:"], [" дұрыс · ", " верно · "], ["Педагог-сарапшы", "Педагог-эксперт"], ["Педагог-зерттеуші", "Педагог-исследователь"], ["Педагог-шебер", "Педагог-мастер"]];
const ruq=n=>{const m=n%10,c=n%100;return n+' '+(m===1&&c!==11?'вопрос':m>=2&&m<=4&&(c<12||c>14)?'вопроса':'вопросов')};
function trs(s){
 const pre=(/^[^\p{L}\p{N}]*/u.exec(s)||[''])[0],core=s.slice(pre.length).trimEnd(),post=s.slice(pre.length+core.length);
 if(!core)return s;
 if(D[core])return pre+D[core]+post;
 const m=core.match(/^(\d+) сұрақ$/);if(m)return pre+ruq(+m[1])+post;
 let r=s;for(const [a,b] of FR)r=r.split(a).join(b);return r;
}
Object.assign(D,{"Педагогика және психология негіздері":"Основы педагогики и психологии","Мектепке дейінгі педагогика және психология":"Дошкольная педагогика и психология","Сурдопедагогика":"Сурдопедагогика","Тифлопедагогика":"Тифлопедагогика","Логопедия":"Логопедия","Олигофренопедагогика":"Олигофренопедагогика","Білім беру заңнамасы (басшыларға)":"Законодательство об образовании (для руководителей)","Оқыту әдістемесі және заңнама (әдіскерлерге)":"Методика обучения и законодательство (для методистов)"});
Object.assign(D,{"Педагогтердің біліктілігін бағалауға (ПББ) дайындық алаңы.":"Площадка подготовки к оценке квалификации педагогов (ОКП).","Сұрақтар ҰТО тест форматына сай құрастырылған. Заң нормаларын ресми дереккөзден (adilet.zan.kz) тексеріп отырыңыз.":"Вопросы составлены в формате тестов НЦТ. Правовые нормы проверяйте по официальному источнику (adilet.zan.kz)."});
const TRN=new Map();
function untr(){TRN.forEach((v,n)=>{if(n.isConnected)n.nodeValue=v});TRN.clear()}
function tr(root){
 if(lang!=='ru')return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),ns=[];
 while(w.nextNode())ns.push(w.currentNode);
 ns.forEach(n=>{const p=n.parentElement;if(!p||p.closest('#ms,script,style'))return;const v=trs(n.nodeValue);if(v!==n.nodeValue){if(!TRN.has(n))TRN.set(n,n.nodeValue);n.nodeValue=v}});
 root.querySelectorAll('[placeholder]').forEach(e=>{const v=D[e.getAttribute('placeholder')];if(v)e.setAttribute('placeholder',v)});
}
function toggleLang(){setLang(window.lang==='kk'?'ru':'kk')}
function setLang(l){lang=l;st.s('att_lang',l);SMP=null;if(l!=='ru')untr();route()}
const NAV=[['','Басты'],['test','Тест'],['chat','Көмекші']];
// Мобильді мәзір белгілері: үй, жауап парағы, сөйлесу (AI-ға тән «жұлдызша» жоқ).
Object.assign(IC,{home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',sheet:'<rect x="4" y="3" width="16" height="18" rx="1"/><ellipse cx="8.5" cy="8" rx="1.8" ry="1.2"/><ellipse cx="8.5" cy="12.5" rx="1.8" ry="1.2"/><ellipse cx="8.5" cy="17" rx="1.8" ry="1.2"/><path d="M12.5 8h4M12.5 12.5h4M12.5 17h4"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>'});
const NAV_IC={'':'home',test:'sheet',chat:'chat'};

function route({keepScroll=false}={}){
 const oldScrollY=window.scrollY;
 const p=(location.hash.slice(2)||'').split('/')[0];
 if(p!=='cabinet'){EDIT=false;PWC=null}
 if(p!=='login'&&mode==='reset'){mode='in';AUTH={v:{},sent:false,dev:false,until:0,busy:false,email:''};clearInterval(RSN)}
 $('#ln').innerHTML=NAV.map(n=>`<a href="#/${n[0]}" class="${p===n[0]?'on':''}" ${p===n[0]?'aria-current="page"':''}>${n[1]}</a>`).join('');
 $('#mobileNav').innerHTML=NAV.map((n,i)=>`<a href="#/${n[0]}" class="${p===n[0]?'on':''}" ${p===n[0]?'aria-current="page"':''}>${ico(NAV_IC[n[0]])}<span>${n[1]}</span></a>`).join('');
 $('#navActions').innerHTML=authNav();
 if(!U&&['chat','test','cabinet'].includes(p)){after='#/'+p;location.hash='#/login';return}
 const v=$('#v');
 if(p==='login'){if(U){location.hash='#/';return}v.innerHTML=loginV();fillAuth();if(AUTH.sent)rsnTick()}
 else if(p==='chat'){v.innerHTML=chatV();chatInit()}
 // Тест уақыты тест беті алғаш ашылғанда басталады (қонақ алдымен тіркеліп/кіріп алады).
 else if(p==='test'){if(T&&!T.t0)T.t0=Date.now();v.innerHTML=T?testV():RES?resV():pickV()}
  else if(p==='cabinet')v.innerHTML=cabV();
 else v.innerHTML=homeV();
 tr(document.body);document.documentElement.lang=lang==='ru'?'ru':'kk';document.title=L('UstazMind — аттестацияға дайындық','UstazMind — подготовка к аттестации');window.scrollTo(0,keepScroll?oldScrollY:0);
 // Таймер басқа бетте де жүреді: уақыт біткенде тест сонда да аяқталып, нәтиже сақталады.
 if(T&&T.t0)tick();else clearInterval(timer);
}
addEventListener('hashchange',route);

// Пән жолы: жауап парағындағыдай сопақ белгі + атауы + сұрақ/уақыт.
// Әр пәннің сұрақ саны бір рет есептеледі (ТжКБ-мен бірге 250-ден астам батырма бар).
const QC={};Q.forEach(q=>{if(q)QC[q[0]]=(QC[q[0]]||0)+1});
// a — батырмаға қосымша атрибут (мысалы, ТжКБ іздеуіне арналған data-s).
const sbtn=(k,v,a='')=>{const n=QC[k]||0;if(!n)return `<button class="sb" type="button" disabled${a}><span class="bub" aria-hidden="true"></span><b>${v[1]}</b><small>${v[2]?v[2]+' · ':''}${lang==='ru'?'скоро':'жақында'}</small></button>`;return `<button type="button" class="sb" onclick="startTest('${k}')"${a}><span class="bub" aria-hidden="true"></span><b>${v[1]}</b><small>${lang==='ru'?`${n} вопр. · ${testDurationMinutes(k)} мин`:`${n} сұрақ · ${testDurationMinutes(k)} мин`}</small></button>`};
const PEN_O='<svg class="pen-o" viewBox="0 0 120 70" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M70 6C40 2 8 14 6 34s30 32 60 30 50-14 48-32S86 4 52 8"/></svg>';
const PEN_OK='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 17c3 2 6 6 8 9 4-9 9-16 15-21"/></svg>';
const PEN_NO='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 7c6 6 12 12 18 19M25 6C18 13 12 19 6 26"/></svg>';
/* ---------- Басты беттегі «Жауап парағы»: бір сұрақпен байқап көру ---------- */
let SMP=null,SPOOL=null;
function pickSample(){
 // Орысша интерфейсте орыс тіліндегі сұрақтар, қазақшада қалғандары көрсетіледі.
 const RU_SUBJ=['ruslang','ruslit'],key=lang==='ru'?'ru':'kk';
 if(!SPOOL||SPOOL.key!==key){SPOOL=Q.filter(q=>q[0]!=='math'&&(key==='ru')===RU_SUBJ.includes(q[0])&&q[1].length<=120&&q[2].every(o=>o.length<=72));SPOOL.key=key}
 let q;do{q=SPOOL[Math.random()*SPOOL.length|0]}while(SMP&&q===SMP.q&&SPOOL.length>1);
 return{q,done:false};
}
function sampleV(){
 if(!SMP)SMP=pickSample();
 const q=SMP.q;
 return `<div class="stack"><div class="sheet hero-sheet" id="smp"><i class="rm tl"></i><i class="rm tr"></i><i class="rm bl"></i><i class="rm br"></i>
 <div class="sh-head"><b>Жауап парағы</b><span><span>Пән</span>: <span>${SUBJ[q[0]][1]}</span></span></div>
 <p class="sh-q">${esc(q[1])}</p>
 <div class="sh-ops">${q[2].map((o,k)=>`<button type="button" class="sop" onclick="sampleAns(${k})"><span class="bub">${'ABCD'[k]}</span><span class="sop-t">${esc(o)}</span></button>`).join('')}</div>
 <div class="sh-foot"><p class="sh-note" id="smpNote" aria-live="polite">${L('Бір сұраққа жауап беріп көріңіз','Попробуйте ответить на вопрос')}</p><button type="button" class="btn-link" onclick="sampleNext()">Басқа сұрақ</button></div></div></div>`;
}
function sampleAns(k){
 if(!SMP||SMP.done)return;SMP.done=true;
 const q=SMP.q,ok=k===q[3],box=$('#smp');if(!box)return;
 box.querySelectorAll('.sop').forEach((b,i)=>{b.disabled=true;if(i===k)b.classList.add('s',ok?'right':'wrong');if(i===q[3]){b.classList.add('key');b.querySelector('.bub').insertAdjacentHTML('beforeend',PEN_O)}});
 const n=$('#smpNote'),ru=lang==='ru';
 n.className='sh-note pen';
 n.textContent=ok?(ru?'Верно! Молодец.':'Дұрыс! Жарайсыз.'):(ru?'Правильно — ':'Дұрысы — ')+'ABCD'[q[3]];
 n.insertAdjacentHTML('afterend',`<a class="btn sm" href="#/test">${ru?'Пройти полный тест':'Толық тест тапсыру'}</a>`);
}
function sampleNext(){SMP=pickSample();const s=$('#smp');if(!s)return;const wrap=s.parentNode;wrap.outerHTML=sampleV();tr($('#smp'))}
// Басты беттегі 8 пән (мұғалімдер саны көп пәндер), қалғаны «Тест» бетінде.
const HOME_SUBJ=['prim','kazlang','math','ruslang','eng','hist','pe','kazlit'];
function homeV(){
 // Ұран емес, нақты дерек: тест форматы, уақыт, сұрақ саны, санат шектері.
 const nS=MAIN_KEYS.length,more=nS-HOME_SUBJ.length,num=n=>n.toLocaleString('ru-RU');
 return `<section class="hero w"><div class="hero-txt">
 <p class="over">${L('Педагогтердің біліктілігін бағалау, 2026','Оценка квалификации педагогов, 2026')}</p>
 <h1>${L('Аттестацияға күніне <em>25&nbsp;сұрақпен</em> дайындалыңыз','Готовьтесь к аттестации <em>по&nbsp;25&nbsp;вопросов</em> в&nbsp;день')}</h1>
 <p class="lead">${L('Тест ҰТО форматында: пәніңіз бойынша 50 тапсырма, 80 минут, ал математика, физика, химия мен информатикаға 125 минут. Соңында әр қатенің дұрыс жауабы көрсетіледі.','Тест в формате НЦТ: 50 заданий по вашему предмету, 80 минут, а по математике, физике, химии и информатике 125 минут. В конце показан правильный ответ к каждой ошибке.')}</p>
 <div class="cta"><a class="btn" href="#/test">${L('Тест тапсыру','Пройти тест')}</a><a class="tlink" href="#/chat">${L('Көмекшіге сұрақ қою','Спросить помощника')} <span aria-hidden="true">→</span></a></div></div>
 ${sampleV()}
 <dl class="spec"><div><dt>${L('пән мен блок','предметов и блоков')}</dt><dd>${nS}</dd></div><div><dt>${L('сұрақ қорда','вопросов в базе')}</dt><dd>${num(QN)}</dd></div><div><dt>${L('минут бір тестке','минут на тест')}</dt><dd>80–125</dd></div><div><dt>${L('санаттардың өту шегі','пороги категорий')}</dt><dd>50–90%</dd></div></dl></section>
 <section class="sec w"><div class="sec-h"><h2>${L('Пәндер','Предметы')}</h2><p>${L(`Пәнді таңдаңыз, тест бірден басталады. Барлық ${nS} пән мен блок «Тест» бетінде.`,`Выберите предмет, и тест начнётся сразу. Все ${nS} предметов и блоков на странице «Тест».`)}</p></div>
 <div class="subs toc">${HOME_SUBJ.map(k=>sbtn(k,SUBJ[k])).join('')}<a class="sb more" href="#/test"><span class="bub" aria-hidden="true"></span><b>${L('Басқа пәндер','Другие предметы')}</b><small>${L(`тағы ${more}`,`ещё ${more}`)}</small></a></div></section>
 <section class="sec w"><div class="memo"><i class="rm tl"></i><i class="rm tr"></i><i class="rm bl"></i><i class="rm br"></i><div><h2 class="memo-h">${L('Тест қалай өтеді','Как проходит тест')}</h2><p class="memo-p">${L('Нақты тестілеудегі тәртіппен: сұрақ саны, уақыт пен бағалау шектері ҰТО форматына сай.','По правилам настоящего тестирования: число вопросов, время и пороги оценки — в формате НЦТ.')}</p></div><ol>
 <li><b>${L('Пән мен сұрақ санын таңдайсыз','Выбираете предмет и число вопросов')}</b><span>${L('25 сұрақ — қысқа жаттығу, 50 сұрақ — толық ҰТО форматы (басшыларға 60).','25 вопросов — короткая тренировка, 50 — полный формат НЦТ (для руководителей 60).')}</span></li>
 <li><b>${L('Таймермен жауап бересіз','Отвечаете с таймером')}</b><span>${L('Уақыт нақты тестілеудегідей. Уақыт біткенде тест өзі аяқталып, нәтиже сақталады.','Время как на настоящем тестировании. Когда оно выходит, тест завершается сам и результат сохраняется.')}</span></li>
 <li><b>${L('Қатеңізді талдайсыз','Разбираете ошибки')}</b><span>${L('Әр қатенің дұрыс жауабы көрсетіледі. Түсініксізін көмекші түсіндіреді, қателер кабинетте қайталауға сақталады.','Для каждой ошибки показан правильный ответ. Непонятное объяснит помощник, а ошибки сохраняются в кабинете для повторения.')}</span></li>
 </ol></div></section>`;
}

/* ---------- Google Gemini AI көмекшісі (сервер арқылы) ---------- */
const CI={send:'<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" stroke="none"/>',copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',ok:'<path d="M20 6 9 17l-5-5"/>',retry:'<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',newc:'<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.4 2.6a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/>',down:'<path d="m6 9 6 6 6-6"/>',clip:'<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>'};
const chI=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CI[k]}</svg>`;
function chatV(){
 ATT=[];ATTERR='';
 const ru=lang==='ru';
 return `<div class="w pg chatpg"><div class="card chat chatx" data-drop="${ru?'Отпустите файл, чтобы прикрепить':'Файлды осында жіберіңіз'}" ondragover="event.preventDefault();this.classList.add('drag')" ondragleave="if(!this.contains(event.relatedTarget))this.classList.remove('drag')" ondrop="event.preventDefault();this.classList.remove('drag');addFiles([...event.dataTransfer.files])">
 <div class="chx-head"><div class="chx-t"><b>${ru?'Помощник':'Көмекші'}</b><small>${ru?'Отвечает по педагогике, методике и вашему предмету':'Педагогика, әдістеме және пәніңіз бойынша жауап береді'}</small></div><div class="chx-r"><button class="newc" type="button" onclick="newChat()" title="${ru?'Новый чат':'Жаңа чат'}">${chI('newc')}<span>${ru?'Новый чат':'Жаңа чат'}</span></button></div></div>
 <div class="mwrap"><div class="msgs" id="ms" aria-live="polite" onscroll="chatScroll()"></div><button class="to-bot" id="tb" type="button" onclick="scrollBot()" aria-label="${ru?'Вниз':'Төменге'}">${chI('down')}</button></div>
 <input type="file" id="cf" hidden multiple accept="image/*,.pdf,.docx,.txt,.md,.csv" onchange="addFiles([...this.files]);this.value=''">
 <div class="comp"><div class="att-bar" id="ab"></div><textarea id="ci" rows="1" maxlength="4500" placeholder="${ru?'Напишите вопрос...':'Сұрағыңызды жазыңыз...'}" oninput="chatGrow(this)" onkeydown="chatKey(event)" onpaste="chatPaste(event)"></textarea>
 <div class="comp-row"><button class="att-btn" type="button" onclick="document.getElementById('cf').click()" aria-label="${ru?'Прикрепить фото или документ':'Фото немесе құжат тіркеу'}" title="${ru?'Фото или документ':'Фото немесе құжат'}">${chI('clip')}</button><span class="hint">${ru?'Enter — отправить · Shift+Enter — новая строка':'Enter — жіберу · Shift+Enter — жаңа жол'}</span><button class="sendb" id="sb" type="button" onclick="busy?stopGen():send()" aria-label="${ru?'Отправить':'Жіберу'}">${chI('send')}</button></div></div></div></div>`;
}
/* ---------- Файл / фото тіркеу ---------- */
const ATT_MIME={pdf:'application/pdf',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',txt:'text/plain',md:'text/markdown',csv:'text/csv'};
function attNote(m){ATTERR=m;drawAtt();clearTimeout(attNote.t);attNote.t=setTimeout(()=>{ATTERR='';drawAtt()},4500)}
function drawAtt(){
 const b=$('#ab');if(!b)return;
 b.innerHTML=ATT.map((f,i)=>`<div class="att">${f.kind==='img'?`<img src="${f.preview}" alt="">`:`<span class="ext">${esc(f.ext)}</span>`}<b>${esc(f.name)}</b><button type="button" onclick="rmAtt(${i})" aria-label="×">×</button></div>`).join('')+(ATTERR?`<div class="att-err">${esc(ATTERR)}</div>`:'');
}
function rmAtt(i){ATT.splice(i,1);drawAtt()}
const fileB64=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=no;r.readAsDataURL(f)});
async function imgPrep(f){
 const bmp=await createImageBitmap(f),k=Math.min(1,1600/Math.max(bmp.width,bmp.height));
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(bmp.width*k));c.height=Math.max(1,Math.round(bmp.height*k));
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bmp,0,0,c.width,c.height);
 const url=c.toDataURL('image/jpeg',.85);return{preview:url,data:url.split(',')[1]};
}
async function addFiles(list){
 const ru=lang==='ru';
 for(const f of list){
  if(ATT.length>=3){attNote(ru?'Можно прикрепить не более 3 файлов.':'Ең көбі 3 файл тіркеуге болады.');break}
  const ext=(f.name.split('.').pop()||'').toLowerCase();
  try{
   let a;
   if(f.type.startsWith('image/')){
    if(f.size>25e6){attNote(ru?'Фото слишком большое.':'Фото тым үлкен.');continue}
    a={name:f.name,mime:'image/jpeg',kind:'img',ext:'IMG',...await imgPrep(f)};
   }else if(ATT_MIME[ext]){
    if(f.size>(ext==='pdf'||ext==='docx'?8e6:1e6)){attNote(ru?'Файл слишком большой (PDF/DOCX — до 8 МБ, текст — до 1 МБ).':'Файл тым үлкен (PDF/DOCX — 8 МБ-қа дейін, мәтін — 1 МБ-қа дейін).');continue}
    a={name:f.name,mime:ATT_MIME[ext],kind:'doc',ext:ext.toUpperCase(),data:await fileB64(f)};
   }else{attNote(ru?'Поддерживаются: фото, PDF, Word (.docx), TXT/MD/CSV.':'Қолдау бар: фото, PDF, Word (.docx), TXT/MD/CSV.');continue}
   if(ATT.reduce((t,x)=>t+x.data.length,a.data.length)>13e6){attNote(ru?'Общий размер файлов слишком большой (до 10 МБ).':'Файлдардың жалпы көлемі тым үлкен (10 МБ-қа дейін).');continue}
   ATT.push(a);drawAtt();
  }catch(e){attNote(ru?'Не удалось прочитать файл. Попробуйте другой.':'Файлды оқу мүмкін болмады. Басқа файлды байқап көріңіз.')}
 }
 drawAtt();
}
function chatPaste(e){const f=[...((e.clipboardData&&e.clipboardData.files)||[])];if(f.length){e.preventDefault();addFiles(f)}}
function chatGrow(el){el.style.height='auto';el.style.height=Math.min(el.scrollHeight,180)+'px'}
function chatKey(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!busy)send()}}
/* ---------- Хабарламаларды форматтау (Markdown) ---------- */
function fmtMsg(t){return esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}
function chatMd(t){
 const blocks=[],lab=lang==='ru'?'Копировать':'Көшіру';
 t=String(t).replace(/```([\w+-]*)[ \t]*\n?([\s\S]*?)(```|$)/g,(m,l,c)=>{blocks.push(`<div class="code"><div class="code-h"><span>${esc(l||'code')}</span><button type="button" class="cc" onclick="copyCode(this)">${chI('copy')}<i>${lab}</i></button></div><pre><code>${esc(c.replace(/\n$/,''))}</code></pre></div>`);return '\u0000'+(blocks.length-1)+'\u0000'});
 const h=esc(t).replace(/`([^`\n]+)`/g,'<code class="ic">$1</code>')
  .replace(/\*\*([^*\n]+?)\*\*/g,'<b>$1</b>')
  .replace(/(^|[\s(>])\*([^*\s][^*\n]*?)\*(?=[\s).,!?:;<]|$)/g,'$1<i>$2</i>')
  .replace(/(https?:\/\/[^\s<]*[^\s<.,;:!?)])/g,'<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
 const L=h.split('\n'),cells=r=>r.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim()),isRow=r=>/^\s*\|.*\|\s*$/.test(r);
 let o='',list='',i=0;const cl=()=>{if(list){o+='</'+list+'>';list=''}};
 while(i<L.length){
  const ln=L[i];let m;
  if(isRow(ln)&&i+1<L.length&&isRow(L[i+1])&&/^[\s|:-]+$/.test(L[i+1])&&L[i+1].includes('-')){
   cl();const head=cells(ln),rows=[];i+=2;
   while(i<L.length&&isRow(L[i])){rows.push(cells(L[i]));i++}
   o+='<div class="tw"><table><thead><tr>'+head.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
   continue;
  }
  if(/^\s*(-{3,}|\*{3,})\s*$/.test(ln)){cl();o+='<hr>'}
  else if(m=ln.match(/^\s*[-*•]\s+(.*)/)){if(list!=='ul'){cl();o+='<ul>';list='ul'}o+='<li>'+m[1]+'</li>'}
  else if(m=ln.match(/^\s*(\d+)[.)]\s+(.*)/)){if(list!=='ol'){cl();o+='<ol>';list='ol'}o+='<li>'+m[2]+'</li>'}
  else if(m=ln.match(/^#{1,4}\s+(.*)/)){cl();o+='<h4 class="mh">'+m[1]+'</h4>'}
  else if(!ln.trim())cl();
  else if(/^\u0000\d+\u0000$/.test(ln.trim())){cl();o+=ln.trim()}
  else{cl();o+='<p>'+ln+'</p>'}
  i++;
 }
 cl();
 return o.replace(/\u0000(\d+)\u0000/g,(x,k)=>blocks[k]);
}
/* ---------- Көшіру / өңдеу / қайта жасау ---------- */
function cpFallback(t){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove()}
function copyText(t){try{return navigator.clipboard.writeText(t).catch(()=>cpFallback(t))}catch(e){cpFallback(t)}}
function copyMsg(i,b){if(!CH[i])return;copyText(CH[i].c);const o=b.innerHTML;b.innerHTML=chI('ok');b.classList.add('ok');setTimeout(()=>{b.innerHTML=o;b.classList.remove('ok')},1300)}
function copyCode(b){copyText(b.closest('.code').querySelector('code').textContent);const t=b.querySelector('i'),o=t.textContent;t.textContent=lang==='ru'?'Скопировано':'Көшірілді';setTimeout(()=>{t.textContent=o},1300)}
function editMsg(i){
 if(busy)return;const x=CH[i];if(!x)return;
 CH.length=i;ATT=(x.files||[]).filter(f=>f.data);ATTERR='';
 drawMsgs();drawAtt();chatSave();
 const a=$('#ci');if(a){a.value=x.c;chatGrow(a);a.focus();a.setSelectionRange(a.value.length,a.value.length)}
}
function chatRegen(){
 if(busy)return;let k=CH.length-1;while(k>=0&&CH[k].r!=='user')k--;
 if(k<0)return;CH.length=k+1;drawMsgs();chatAsk();
}
function newChat(){
 if(busy)stopGen();CH=[];ATT=[];ATTERR='';chatSave();drawMsgs();drawAtt();
 const a=$('#ci');if(a){a.value='';chatGrow(a);a.focus()}
}
function chatSave(){if(!U)return;st.s('att_c_'+U,CH.filter(x=>!x.pending&&!x.error).slice(-40).map(x=>({r:x.r,c:x.c,files:(x.files||[]).map(f=>({name:f.name,kind:f.kind,ext:f.ext}))})))}
/* ---------- Чат көрінісі ---------- */
function chatRow(x,i){
 const ru=lang==='ru',cp=`<button class="act" type="button" onclick="copyMsg(${i},this)" title="${ru?'Копировать':'Көшіру'}">${chI('copy')}</button>`;
 if(x.r==='user'){
  const fl=(x.files||[]).map(f=>f.kind==='img'&&f.preview?`<img class="uimg" src="${f.preview}" alt="${esc(f.name)}">`:`<span class="ufile"><b>${esc(f.ext||'FILE')}</b>${esc(f.name)}</span>`).join('');
  return `<div class="ur"><div class="bb u">${fl?'<div class="ufiles">'+fl+'</div>':''}${fmtMsg(x.c)}</div><div class="acts">${cp}<button class="act" type="button" onclick="editMsg(${i})" title="${ru?'Изменить':'Өңдеу'}">${chI('edit')}</button></div></div>`;
 }
 const body=x.pending?thinkV():(x.error?esc(x.c):chatMd(x.c));
 const acts=x.pending?'':`<div class="acts">${x.error?'':cp}${i===CH.length-1?`<button class="act" type="button" onclick="chatRegen()" title="${ru?'Повторить ответ':'Қайта жауап алу'}">${chI('retry')}</button>`:''}</div>`;
 return `<div class="mr"><img class="mav" src="assets/logo-mark-sm.png" alt="" width="36" height="37"><div class="mc"><div class="bb a${x.error?' ai-error':''}" id="m${i}">${body}</div>${acts}</div></div>`;
}
function drawMsgs(){
 const m=$('#ms');if(!m)return;
 const ru=lang==='ru';
 m.innerHTML=CH.length?CH.map(chatRow).join(''):`<div class="chx-empty"><h3>${ru?'О чём хотите спросить?':'Не туралы сұрағыңыз келеді?'}</h3><p>${ru?'Спросите о педагогике, методике или своём предмете. Можно прикрепить фото, PDF или документ Word.':'Педагогика, әдістеме немесе пәніңіз бойынша сұрақ қойыңыз. Фото, PDF немесе Word құжатын да тіркей аласыз.'}</p></div>`;
 // Сөйлесу басталмаса, тақырып пен жазу жолы беттің ортасында тұрады.
 const cx=document.querySelector('.chatx');if(cx)cx.classList.toggle('empty',!CH.length);
 m.scrollTop=m.scrollHeight;chatScroll();
 const nb=document.querySelector('.newc');if(nb)nb.disabled=!CH.length;
}
function chatScroll(){const m=$('#ms'),b=$('#tb');if(m&&b)b.classList.toggle('on',m.scrollHeight-m.scrollTop-m.clientHeight>180)}
function scrollBot(){const m=$('#ms');if(m)m.scrollTo({top:m.scrollHeight,behavior:'smooth'})}
function chatInit(){
 if(!CH.length&&U)CH=st.g('att_c_'+U,[]);
 drawMsgs();setBusy(busy);
 const a=$('#ci');if(a&&matchMedia('(hover:hover)').matches)a.focus();
 if(pend){const p=pend;pend=null;send(p)}
}
function setBusy(b){
 busy=b;const s=$('#sb');if(!s)return;
 s.classList.toggle('stop',b);s.innerHTML=chI(b?'stop':'send');
 s.setAttribute('aria-label',b?(lang==='ru'?'Остановить':'Тоқтату'):(lang==='ru'?'Отправить':'Жіберу'));
}
function stopGen(){if(ABORT)ABORT.abort();if(REVEAL)REVEAL.skip()}
function chatReveal(pm){
 return new Promise(done=>{
  const i0=CH.indexOf(pm),full=pm.c,m=$('#ms');
  if(!m||matchMedia('(prefers-reduced-motion:reduce)').matches||!document.getElementById('m'+i0)){done();return}
  let n=0;const step=Math.max(3,Math.ceil(full.length/150));
  REVEAL={skip(){n=full.length}};
  const tick=()=>{
   const el=document.getElementById('m'+i0);
   if(!el){REVEAL=null;done();return}
   const stick=m.scrollHeight-m.scrollTop-m.clientHeight<140;
   n=Math.min(full.length,n+step);el.innerHTML=chatMd(full.slice(0,n));
   if(stick)m.scrollTop=m.scrollHeight;
   if(n<full.length)setTimeout(tick,18);else{REVEAL=null;done()}
  };tick();
 });
}
async function send(text){
 const inp=$('#ci');text=(text||(inp&&inp.value)||'').trim();
 if(!text&&ATT.length)text=lang==='ru'?'Проанализируй и объясни этот файл.':'Осы файлды талдап, түсіндіріп бер.';
 if(!text||busy)return;
 if(text.length>4500){alert(lang==='ru'?'Максимум 4500 символов.':'4500 таңбадан аспауы керек.');return}
 if(inp){inp.value='';chatGrow(inp)}
 const files=ATT;ATT=[];drawAtt();
 CH.push({r:'user',c:text,files});
 await chatAsk();
}
/* ---------- Көмекші ойланып жатқанда: кезең, секунд санағыш, қалам сызығы ---------- */
let THINK=null;
const THINK_ST={kk:['Сұрақты оқып жатыр','Деректерді тексеріп жатыр','Жауапты жазып жатыр'],ru:['Читает вопрос','Проверяет данные','Пишет ответ']};
const thinkNote=()=>lang==='ru'?'Ответ занимает больше времени — подождите или остановите.':'Жауап ұзағырақ болып тұр, күте тұрыңыз немесе тоқтатыңыз.';
const thinkSec=()=>THINK?Math.floor((Date.now()-THINK.t0)/1000):0;
// 0–3 с: оқып жатыр, 3–7 с: тексеріп жатыр, 7 с-тан кейін: жазып жатыр.
const thinkStage=()=>{const s=thinkSec();return s<3?0:s<7?1:2};
function thinkLabel(i){const ru=lang==='ru';if(i===0&&THINK&&THINK.files)return ru?'Читает файл':'Файлды оқып жатыр';return THINK_ST[ru?'ru':'kk'][i]}
function thinkV(){
 const sec=thinkSec(),i=thinkStage();
 return `<span class="think"><span class="think-row"><span class="think-t" id="thT" aria-live="polite">${thinkLabel(i)}</span><span class="think-s" id="thS" aria-hidden="true">· ${sec} с</span><svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M1 5 C 20 1, 40 8, 60 4 S 90 2, 99 5"/></svg></span><span class="think-n" id="thN" aria-live="polite">${sec>=15?thinkNote():''}</span></span>`;
}
function thinkTick(){
 if(!THINK)return;
 const sec=thinkSec(),i=thinkStage();
 const s=document.getElementById('thS');if(s)s.textContent='· '+sec+' с';
 const n=document.getElementById('thN');if(n&&sec>=15&&!n.textContent)n.textContent=thinkNote();
 const t=document.getElementById('thT');
 if(t&&i!==THINK.i){THINK.i=i;t.classList.add('out');setTimeout(()=>{const t2=document.getElementById('thT');if(t2){t2.textContent=thinkLabel(i);t2.classList.remove('out')}},300)}
}
function thinkStop(){if(THINK)clearInterval(THINK.iv);THINK=null}
function thinkStart(files){thinkStop();THINK={t0:Date.now(),files:!!files,i:0};THINK.iv=setInterval(thinkTick,250)}
async function chatAsk(){
 setBusy(true);
 const lu=CH[CH.length-1];thinkStart(lu&&lu.r==='user'&&(lu.files||[]).some(f=>f.data));
 const pm={r:'assistant',c:'',pending:true};
 CH.push(pm);drawMsgs();
 const hs=CH.filter(x=>x!==pm&&!x.error).slice(-16);
 const history=hs.map((x,i)=>{
  const fs=x.files||[];
  const m={role:x.r,content:(x.c+(fs.length?'\n['+(lang==='ru'?'Прикреплено: ':'Тіркелген файл: ')+fs.map(f=>f.name).join(', ')+']':'')).slice(0,4500)};
  if(i===hs.length-1&&x.r==='user'){const d=fs.filter(f=>f.data);if(d.length)m.files=d.map(f=>({name:f.name,mime:f.mime,data:f.data}))}
  return m;
 });
 ABORT=new AbortController();
 try{
  const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history,lang}),signal:ABORT.signal});
  let data={};try{data=await response.json()}catch(e){}
  if(!response.ok||typeof data.reply!=='string'||!data.reply.trim()){
   throw new Error(data.error||(lang==='ru'?'Не удалось получить ответ AI. Попробуйте снова.':'AI жауабын алу мүмкін болмады. Қайта байқап көріңіз.'));
  }
  thinkStop();pm.c=data.reply;pm.pending=false;ABORT=null;
  await chatReveal(pm);
 }catch(e){
  if(e&&e.name==='AbortError'){const k=CH.indexOf(pm);if(k>=0)CH.splice(k,1)}
  else{
   pm.error=true;
   pm.c=e instanceof TypeError?(lang==='ru'?'Нет связи с сервером. Запустите START-UstazMind.bat и откройте сайт по адресу localhost:3000.':'Серверге қосылу мүмкін болмады. START-UstazMind.bat файлымен серверді іске қосып, сайтты localhost:3000 арқылы ашыңыз.'):(e.message||'AI қызметімен байланыс үзілді. Кейінірек қайталаңыз.');
  }
 }finally{
  thinkStop();ABORT=null;pm.pending=false;setBusy(false);drawMsgs();chatSave();
  const a=$('#ci');if(a&&matchMedia('(hover:hover)').matches)a.focus();
 }
}


/* ---------- ПББ тапсыратын педагогтер түрлері (Ұлттық тестілеу орталығының ресми тізімі, testcenter.kz) ---------- */
// [id, қысқа атауы, толық ресми атауы]
const TCATS=[
['pre','Мектепке дейінгі білім беру','Мектепке дейінгі ұйымдардың және жалпы білім беретін мектептердің, лицейлер мен гимназиялардың мектепалды сыныптарының педагогтері үшін'],
['school','Бастауыш және орта білім','Бастауыш, негізгі орта және жалпы орта білім беру ұйымдарының педагогтері үшін'],
['add','Қосымша білім','Қосымша білім беру ұйымдарының педагогтері үшін'],
['tipo','ТжКББ','Техникалық және кәсіптік, орта білімнен кейінгі білім беру ұйымдарының педагогтері үшін'],
['spec','Арнайы білім','Арнаулы білім беру ұйымдарының педагогтері мен білім беру ұйымдарының арнаулы педагогтері үшін'],
['head','Басшылар','Білім беру ұйымдарының басшылары үшін'],
['noexp','Жұмысқа орналастыру және қайта бастау','Өтілі жоқ және педагогикалық қызметті қайта бастағысы келетін адамдар үшін'],
['meth','Әдіскерлер','Әдістемелік кабинеттердің (орталықтардың) әдіскерлері үшін']];
// Тест форматы (ҰТО беттері бойынша).
const TINFO={
pre:['1 блок, 50 тапсырма, 80 минут.','1 блок, 50 заданий, 80 минут.'],
school:['«Пәндік білім»: 50 тапсырма, 80 минут. Математика, физика, химия, информатика — 125 минут.','«Предметные знания»: 50 заданий, 80 минут. Математика, физика, химия, информатика — 125 минут.'],
add:['«Педагогика және психология негіздері»: 50 тапсырма, 80 минут.','«Основы педагогики и психологии»: 50 заданий, 80 минут.'],
tipo:['Пән оқытушылары мен өндірістік оқыту шеберлері — «Пәндік білім», өзге лауазымдар — «Педагогика және психология негіздері». 50 тапсырма, 80 минут (математика, физика, химия, информатика — 125).','Преподаватели дисциплин и мастера производственного обучения — «Предметные знания», другие должности — «Основы педагогики и психологии». 50 заданий, 80 минут (математика, физика, химия, информатика — 125).'],
spec:['Бейін бойынша пәндік білім: төрт бейіннің бірі. 50 тапсырма, 80 минут.','Предметные знания по профилю: один из четырёх профилей. 50 заданий, 80 минут.'],
head:['«Заңнаманы және нормативтік-құқықтық актілерді білу»: 60 тапсырма, 90 минут.','«Знание законодательства и нормативных правовых актов»: 60 заданий, 90 минут.'],
noexp:['Өз бағыты бойынша бір блок: 50 тапсырма, 80 минут (математика, физика, химия, информатика — 125).','Один блок по своему направлению: 50 заданий, 80 минут (математика, физика, химия, информатика — 125).'],
meth:['1 блок, 50 тапсырма, 90 минут.','1 блок, 50 заданий, 90 минут.']};
// Бұрынғы нұсқада сақталған таңдауды жаңа топқа ауыстыру.
const OLD_CAT={kg:'pre',coll:'tipo',psy:'spec'};
function curCat(){let c=st.g('att_test_cat','');if(OLD_CAT[c]){c=OLD_CAT[c];st.s('att_test_cat',c)}return TCATS.some(x=>x[0]===c)?c:''}
function pickCat(id){
 if(!TCATS.some(c=>c[0]===id))return;
 st.s('att_test_cat',curCat()===id?'':id);
 route({keepScroll:true});
}
function catalogV(){
 const cur=curCat();
 const sel=TCATS.find(c=>c[0]===cur);
 return `<section class="cat" aria-labelledby="catT"><div class="cat-head"><h2 id="catT">Тестіленетін педагогтердің түрлері</h2><p class="mu">Өзіңізге сәйкесін таңдаңыз</p></div>
 <div class="cat-grid" role="group" aria-labelledby="catT">${TCATS.map(c=>`<button type="button" class="cat-i${c[0]===cur?' on':''}" aria-pressed="${c[0]===cur}" onclick="pickCat('${c[0]}')"><span class="box" aria-hidden="true"></span><span class="ct"><b>${c[1]}</b><small>${c[2]}</small></span></button>`).join('')}</div>
 <p class="cat-sel mu" aria-live="polite">${sel?`<span>Таңдалған топ:</span> <strong>${sel[1]}</strong><br><span>${TINFO[sel[0]][lang==='ru'?1:0]}</span>`:''}</p></section>`;
}
/* ---------- Топ бойынша тестіленетін блоктар/пәндер ('*' = «Бастауыш және орта білім» тобының 20 пәні) ---------- */
const B_SPEC=['surdo','tiflo','logop','olig'];
const CAT_SUBJ={
pre:['preschool'],
add:['ppn'],
tipo:['*','ppn'],
spec:B_SPEC,
head:['zan'],
noexp:['*','preschool','ppn',...B_SPEC],
meth:['metod']
};
// Сұрағы жоқ блок «жақында» болып тұрады (sbtn), сұрақтар қосылғанда өзі ашылады.
function subsV(){
 const cur=curCat();
 const list=keys=>keys.map(k=>sbtn(k,SUBJ[k])).join('');
 if(!cur)return `<div class="subs">${list(MAIN_KEYS)}</div>`;
 if(cur==='school')return `<div class="subs">${list(SCHOOL_KEYS)}</div>`;
 return `<div class="subs">${(CAT_SUBJ[cur]||[]).map(k=>k==='*'?list(SCHOOL_KEYS):Object.hasOwn(SUBJ,k)?sbtn(k,SUBJ[k]):'').join('')}</div>${cur==='tipo'?tvetV():''}`;
}
/* ---------- ТжКБ мамандықтары: салалар бойынша жиналмалы тізім және іздеу ---------- */
function tvetV(){
 const ru=lang==='ru';
 return `<h3 class="cat-subh">${ru?'Специальности ТиПО':'ТжКБ мамандықтары'} <small>${TVET_KEYS.length}</small></h3>
 <p class="mu tv-note">${ru?'По классификатору специальностей ТиПО (приказ МОН РК №500). Тест по специальности откроется, когда в базу добавят её вопросы.':'ТжКБ мамандықтарының сыныптауышы бойынша (ҚР БҒМ №500 бұйрығы). Мамандықтың сұрақтары қорға қосылғанда, оның тесті ашылады.'}</p>
 <div class="tv-find"><label for="tvq">${ru?'Поиск специальности':'Мамандықты іздеу'}</label><input id="tvq" type="search" autocomplete="off" placeholder="${ru?'Название или код, например 07161300':'Атауы немесе коды, мысалы 07161300'}" oninput="tvFilter(this.value)"></div>
 <div class="tv-list">${TVET.fields.map(([f,n])=>{const ks=tvetOf(f);return `<details class="tv-g"><summary><span class="tv-c">${f}</span><b>${esc(n)}</b><small data-n="${ks.length}">${ks.length}</small></summary><div class="subs">${ks.map(k=>sbtn(k,SUBJ[k],` data-s="${esc((SUBJ[k][2]+' '+SUBJ[k][1]).toLowerCase())}"`)).join('')}</div></details>`}).join('')}</div>
 <p class="mu tv-none" hidden>${ru?'Ничего не найдено. Проверьте название или код.':'Ештеңе табылмады. Атауын немесе кодын тексеріңіз.'}</p>`;
}
// Іздеу бетті қайта салмайды (жазып отырған өріс фокусын жоғалтпайды): сәйкес келмейтінін жасырады.
function tvFilter(v){
 const q=String(v||'').trim().toLowerCase();let any=false;
 document.querySelectorAll('.tv-g').forEach(g=>{
  let n=0;
  g.querySelectorAll('.sb').forEach(b=>{const ok=!q||b.dataset.s.includes(q);b.hidden=!ok;if(ok)n++});
  const c=g.querySelector('summary small');c.textContent=q?`${n} / ${c.dataset.n}`:c.dataset.n;
  g.hidden=!n;g.open=!!q&&n>0;if(n)any=true;
 });
 const no=$('.tv-none');if(no)no.hidden=any;
}
/* ---------- Тест ---------- */
function pickV(){
 const counts=countsFor(curCat());
 const saved=Number(st.g('att_test_count',25));
 const selected=counts.includes(saved)?saved:saved>25?counts[1]:25;
 return `<div class="w pg">
 ${catalogV()}
 <div class="test-settings"><label for="testCount">Тест сұрақтарының саны</label>
 <select id="testCount" onchange="st.s('att_test_count',Number(this.value))">${counts.map(n=>`<option value="${n}" ${selected===n?'selected':''}>${n} сұрақ</option>`).join('')}</select></div>
 ${lang==='ru'?'<p class="mu">Сұрақтар құжаттардағы түпнұсқа тілде берілген.</p>':''}
 <h3 class="cat-subh">Пәндер</h3>
 ${subsV()}</div>`;
}
function startTest(s){
 if(!Object.hasOwn(SUBJ,s))return;
 const countNode=$('#testCount');
 const count=Number(countNode?countNode.value:st.g('att_test_count',25));
 const limit=TEST_COUNTS.includes(count)?count:25;
 st.s('att_test_count',limit);
 const pool=Q.filter(q=>q[0]===s);
 if(!pool.length){alert(lang==='ru'?'В этом предмете пока нет вопросов.':'Бұл пән бойынша сұрақ табылмады.');return;}
 const qs=shuf(pool).slice(0,Math.min(limit,pool.length));
 T={s,qs,a:qs.map(()=>-1),i:0,t0:0,lim:testDurationMinutes(s)*60};RES=null;
 if(location.hash!=='#/test')location.hash='#/test';else route();
}
function testV(){
 const q=T.qs[T.i],n=T.qs.length,done=T.a.filter(x=>x>=0).length,ru=lang==='ru';
 return `<div class="w pg test-pg"><div class="sheet test-sheet"><i class="rm tl"></i><i class="rm tr"></i><i class="rm bl"></i><i class="rm br"></i>
 <div class="top"><h2>${s2(q[0])}</h2><div class="tm" id="tm" role="timer" aria-label="${ru?'Оставшееся время':'Қалған уақыт'}" title="${ru?'Оставшееся время':'Қалған уақыт'}">${fmt(T.lim)}</div></div>
 <div class="test-overview"><span>${ru?`Отвечено: ${done} из ${n}`:`${done} / ${n} жауап берілді`}</span><div class="test-overview-progress"><i style="width:${Math.round(done/n*100)}%"></i></div></div>
 <div class="dots">${T.qs.map((_,k)=>k).filter(k=>k===0||k===n-1||Math.abs(k-T.i)<=4).map((k,j,arr)=>`${j&&k-arr[j-1]>1?'<span class="dots-ellipsis">…</span>':''}<button type="button" class="${T.a[k]>=0?'a':''} ${k===T.i?'cur':''}" onclick="T.i=${k};route()" aria-label="${ru?`Вопрос ${k+1}`:`${k+1}-сұрақ`}"${k===T.i?' aria-current="step"':''}>${k+1}</button>`).join('')}</div>
 <div class="qcard"><p class="q"><span class="qn">${T.i+1}</span><span>${esc(QT(q)[0])}</span></p>${QT(q)[1].map((o,k)=>`<button type="button" class="op ${T.a[T.i]===k?'s':''}" aria-pressed="${T.a[T.i]===k}" onclick="T.a[T.i]=${k};route({keepScroll:true})"><b>${'ABCD'[k]}</b><span>${esc(o)}</span></button>`).join('')}</div></div>
 <div class="row test-actions"><button class="btn o" ${T.i?'':'disabled'} onclick="T.i--;route()">Артқа</button>
 ${T.i<n-1?`<button class="btn" onclick="T.i++;route()">Келесі</button>`:`<button class="btn" onclick="if(confirm(lang==='ru'?'Завершить тест?':'Тестті аяқтау?'))finishTest()">Аяқтау</button>`}</div></div>`;
}
const LEGACY_SUBJ={kaz:[ico('kaz'),'Қазақ тілі мен әдебиеті'],rus:[ico('rus'),'Орыс тілі мен әдебиеті'],art:[ico('art'),'Музыка, көркем еңбек']};
const s2=k=>{const v=SUBJ[k]||LEGACY_SUBJ[k];return v?v[0]+' '+v[1]:esc(k)};
function tick(){
 clearInterval(timer);
 const f=()=>{if(!T||!T.t0){clearInterval(timer);return}const l=T.lim-Math.floor((Date.now()-T.t0)/1000);const e=$('#tm');if(e)e.textContent=fmt(Math.max(l,0));if(l<=0){clearInterval(timer);finishTest()}};
 // Интервал f()-тен бұрын қойылады: уақыт біткен болса, f оны өзі тоқтатады.
 timer=setInterval(f,1000);f();
}
function finishTest(){
 clearInterval(timer);
 if(!T||!T.t0)return;
 const c=T.qs.filter((q,i)=>T.a[i]===q[3]).length,n=T.qs.length,p=Math.round(c/n*100);
 const sec=Math.min(Math.floor((Date.now()-T.t0)/1000),T.lim);
 DATA.hist.push({d:new Date().toISOString(),s:T.s,c,n,p,sec,err:!!T.err});
 // Қате жауап берілген сұрақтарды есте сақтау (дұрыс жауап берілсе — тізімнен шығады).
 const right=[],wrong=[],bad=new Set(DATA.wrong[T.s]||[]);
 T.qs.forEach((q,i)=>{const id=Q.indexOf(q);if(id<0)return;if(T.a[i]===q[3]){right.push(id);bad.delete(id)}else{wrong.push(id);bad.add(id)}});
 DATA.wrong[T.s]=[...bad];
 // Нәтиже серверге жіберіледі; желі болмаса, кезекте тұрып, кейін жіберіледі.
 const q=st.g(qk(),[]);q.push({subject:T.s,total:n,correct:c,seconds:sec,mistakesMode:!!T.err,right,wrong});st.s(qk(),q.slice(-30));flushQ();
 RES={T,c,n,p,sec};T=null;
 // Басқа бетте (мысалы, чатта) болса, бетті қайта салмаймыз: нәтиже «Тест» бетінде көрінеді.
 if((location.hash.slice(2)||'').split('/')[0]==='test')route();
}
function resV(){
 const {T:t,c,n,p,sec}=RES;
 return `<div class="w pg"><div class="sheet res-sheet"><i class="rm tl"></i><i class="rm tr"></i><i class="rm bl"></i><i class="rm br"></i>
 <div class="score"><b>${p}%</b>${PEN_O}</div>
 <div class="res-txt"><h2 class="pen">${p>=80?'Тамаша нәтиже!':p>=50?'Жақсы, жалғастырыңыз':'Қайталап көрейік'}</h2><p class="mu">${c} / ${n} дұрыс · ${fmt(sec)}</p>
 <button type="button" class="btn" onclick="RES=null;route()">Жаңа тест</button></div></div>
 <h3 class="rev-h">Қателерді талдау</h3>
 <ol class="rev">${t.qs.map((q,i)=>{const ok=t.a[i]===q[3];return `<li class="rv ${ok?'ok':'no'}"><span class="mk">${ok?PEN_OK:PEN_NO}</span><div><p class="q">${i+1}. ${esc(QT(q)[0])}</p><p class="mu">${ok?'<span class="ok-t">Дұрыс</span>':`<span class="bad-t">Қате</span> · сіздің жауабыңыз: ${t.a[i]<0?'жоқ':esc(QT(q)[1][t.a[i]])}`} · дұрыс жауап: <b>${esc(QT(q)[1][q[3]])}</b></p>
 ${ok?'':`<button type="button" class="chip" onclick="pend='Мына сұрақтың дұрыс жауабы неге «${esc(QT(q)[1][q[3]]).replace(/'/g,'’')}» екенін түсіндір: ${esc(QT(q)[0]).replace(/'/g,'’')}';location.hash='#/chat'">AI түсіндірсін</button>`}</div></li>`}).join('')}</ol></div>`;
}

/* ---------- Сервер: аккаунт, нәтижелер ---------- */
// Аккаунттар мен нәтижелер MySQL дерекқорында сақталады; браузерде тек тіл, тақырып және чат тарихы қалады.
var ME=null,U=null,DATA={hist:[],wrong:{}},mode='in',after='#/';
const L=(kk,ru)=>lang==='ru'?ru:kk;
// Тіркелу мен профильдегі «Пәні» тізімі: мектеп пәндері, блоктар және салалары бойынша ТжКБ мамандықтары.
function subjOpts(sel){
 const o=k=>`<option value="${k}"${k===sel?' selected':''}>${esc(SUBJ[k][1])}</option>`,g=(t,ks)=>`<optgroup label="${esc(t)}">${ks.map(o).join('')}</optgroup>`;
 return g(L('Мектеп пәндері','Школьные предметы'),SCHOOL_KEYS)+g(L('Басқа блоктар','Другие блоки'),Object.keys(BLOCK_SUBJ))
  +TVET.fields.map(([f,n])=>g(`${L('ТжКБ','ТиПО')} · ${f} ${n}`,tvetOf(f))).join('');
}
const ERRM={NETWORK:['Сервермен байланыс жоқ. Интернетті немесе серверді тексеріңіз.','Нет связи с сервером. Проверьте интернет или сервер.'],
 DB_NOT_CONFIGURED:['Дерекқор бапталмаған. Сервердегі .env файлын тексеріңіз.','База данных не настроена. Проверьте файл .env на сервере.'],
 DB_UNAVAILABLE:['Дерекқорға қосылу мүмкін болмады. MySQL қосулы екенін тексеріңіз.','Не удалось подключиться к базе данных. Проверьте, запущен ли MySQL.'],
 SERVER_ERROR:['Сервер қатесі. Қайта байқап көріңіз.','Ошибка сервера. Попробуйте ещё раз.'],
 AUTH_REQUIRED:['Сессия аяқталды. Қайта кіріңіз.','Сессия завершена. Войдите снова.'],
 RATE_LIMIT:['Сұраныс тым көп. {n} секундтан кейін қайталаңыз.','Слишком много запросов. Повторите через {n} с.'],
 BAD_EMAIL:['Email дұрыс емес.','Неверный email.'],
 EMAIL_TAKEN:['Бұл email тіркелген. «Кіру» бетінен кіріңіз.','Этот email уже зарегистрирован. Войдите в аккаунт.'],
 CODE_WAIT:['Жаңа кодты {n} секундтан кейін сұрауға болады.','Новый код можно запросить через {n} с.'],
 CODE_DAILY:['Бұл email үшін бүгінгі код лимиті бітті. Ертең қайталаңыз.','Лимит кодов на сегодня исчерпан. Повторите завтра.'],
 MAIL_FAILED:['Хат жіберілмеді. Кейінірек қайталаңыз.','Не удалось отправить письмо. Повторите позже.'],
 CODE_BAD:['Код 6 саннан тұруы керек.','Код состоит из 6 цифр.'],
 CODE_MISSING:['Код табылмады. Жаңа код сұраңыз.','Код не найден. Запросите новый.'],
 CODE_EXPIRED:['Кодтың мерзімі бітті. Жаңа код сұраңыз.','Срок действия кода истёк. Запросите новый.'],
 CODE_LOCKED:['Код тым көп рет қате енгізілді. Жаңа код сұраңыз.','Код введён неверно слишком много раз. Запросите новый.'],
 CODE_WRONG:['Код қате. Тағы {n} мүмкіндік қалды.','Неверный код. Осталось попыток: {n}.'],
 BAD_NAME:['Аты-жөніңізді енгізіңіз.','Введите ФИО.'],
 BAD_PASSWORD:['Құпиясөз кемі 8 таңбадан тұруы керек.','Пароль должен содержать минимум 8 символов.'],
 BAD_CATEGORY:['Аттестация санатын таңдаңыз.','Выберите категорию аттестации.'],
 BAD_SUBJECT:['Пәніңізді таңдаңыз.','Выберите свой предмет.'],
 NO_CONSENT:['Жеке деректерді өңдеуге келісім беріңіз.','Дайте согласие на обработку персональных данных.'],
 LOGIN_FAILED:['Email немесе құпиясөз дұрыс емес.','Неверный email или пароль.'],
 BAD_PHOTO:['Фото пішімі қате немесе тым үлкен.','Неверный формат фото или слишком большой файл.'],
 PW_MISMATCH:['Құпиясөздер сәйкес емес.','Пароли не совпадают.'],
 PW_EMPTY:['Құпиясөзді енгізіңіз.','Введите пароль.']};
const errText=e=>{const t=ERRM[e&&e.code];if(t)return t[lang==='ru'?1:0].replace('{n}',String(e.retryAfter??e.left??''));return (lang!=='ru'&&e&&typeof e.error==='string'&&e.error)||ERRM.SERVER_ERROR[lang==='ru'?1:0]};
async function api(path,body){
 const o={credentials:'same-origin',headers:{Accept:'application/json'}};
 if(body!==undefined){o.method='POST';o.headers['Content-Type']='application/json';o.body=JSON.stringify(body)}
 let r,j={};
 try{r=await fetch('/api/'+path,o)}catch(e){throw {code:'NETWORK'}}
 try{j=await r.json()}catch(e){}
 if(!r.ok){
  j=Object.assign({code:'SERVER_ERROR'},j,{status:r.status});
  if(r.status===401&&!path.startsWith('auth/')&&ME){setMe(null);after=location.hash||'#/';location.hash='#/login'}
  throw j;
 }
 return j;
}
function setMe(j){
 ME=(j&&j.user)||null;U=ME?String(ME.id):null;
 DATA={hist:ME&&Array.isArray(j.attempts)?j.attempts:[],wrong:ME&&j.mistakes&&typeof j.mistakes==='object'?j.mistakes:{}};
 if(!ME){CH=[];T=null;RES=null}
}
const me=()=>ME?ME.name:'',cat=()=>ME?ME.category:'';
const ini=()=>me().split(/\s+/).map(w=>w[0]||'').join('').slice(0,2).toUpperCase();
const CATS=['Педагог','Педагог-модератор','Педагог-сарапшы','Педагог-зерттеуші','Педагог-шебер'];
// Желі болмаса, тест нәтижесі кезекте тұрып, кейін серверге жіберіледі.
const qk=()=>'att_q_'+U;
async function flushQ(){
 if(!U||flushQ.on)return 0;
 flushQ.on=true;let n=0;
 try{
  for(;;){
   const q=st.g(qk(),[]);if(!q.length)break;
   try{const j=await api('attempts',q[0]);if(Array.isArray(j.mistakes))DATA.wrong[q[0].subject]=j.mistakes;n++}
   catch(e){if(e.status!==400)break}
   const rest=st.g(qk(),[]);rest.shift();st.s(qk(),rest);
  }
 }finally{flushQ.on=false}
 return n;
}
async function boot(){
 try{setMe(await api('me'))}catch(e){setMe(null)}
 route();
 if(await flushQ()){try{setMe(await api('me'));if(!T)route({keepScroll:true})}catch(e){}}
}
var theme=document.documentElement.dataset.theme||'light';
function setTheme(){theme=theme==='dark'?'light':'dark';document.documentElement.dataset.theme=theme;st.s('att_theme',theme)}
function authNav(){return (U?`<a class="av${location.hash.startsWith('#/cabinet')?' on':''}" href="#/cabinet" title="Жеке кабинет">${ME.photo?`<img src="${ME.photo}" alt="">`:esc(ini())}</a>`:`<a class="navbtn" href="#/login">Кіру</a>`)+`<button class="th" onclick="setTheme()" title="Күн / Түн" aria-label="Күн / Түн"><svg class="mn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button><button class="lg" onclick="toggleLang()" title="Тіл / Язык" aria-label="Тіл / Язык"><span class="${lang!=='ru'?'on':''}">ҚАЗ</span><i aria-hidden="true">/</i><span class="${lang==='ru'?'on':''}">РУС</span></button>`}
function logout(){api('auth/logout',{}).catch(()=>{});setMe(null);location.hash='#/';route()}

/* ---------- Кіру / Тіркелу / Құпиясөзді қалпына келтіру (email-код) ---------- */
var AUTH={v:{},sent:false,dev:false,until:0,busy:false,email:''},RSN=null;
const EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function authSave(e){const t=e.target;if(t&&t.id&&/^(nm|em|pw|pw2|ct|su|ok|cd)$/.test(t.id))AUTH.v[t.id]=t.type==='checkbox'?t.checked:t.value}
function fillAuth(){Object.entries(AUTH.v).forEach(([id,v])=>{const e=document.getElementById(id);if(!e)return;if(e.type==='checkbox')e.checked=!!v;else e.value=v})}
function setMode(m){mode=m;const em=AUTH.v.em;AUTH={v:em?{em}:{},sent:false,dev:false,until:0,busy:false,email:''};clearInterval(RSN);route()}
function changeEmail(){AUTH.sent=false;AUTH.dev=false;delete AUTH.v.cd;clearInterval(RSN);route({keepScroll:true});const e=$('#em');if(e)e.focus()}
function authMsg(m,ok){const e=$('#er');if(e){e.textContent=m;e.classList.toggle('ok',!!ok)}}
function authBusy(b){AUTH.busy=b;const x=$('#authBtn');if(x){x.disabled=b;x.classList.toggle('busy',b)}}
function loginV(){
 const up=mode==='up',rs=mode==='reset',sent=AUTH.sent;
 const F=(id,lbl,attrs)=>`<label>${lbl}<input id="${id}" ${attrs}></label>`;
 const pwNew=id=>F(id,id==='pw'?L('Жаңа құпиясөз','Новый пароль'):'Құпиясөзді қайталаңыз',`type="password" autocomplete="new-password"${id==='pw'?` placeholder="${L('кемі 8 таңба','минимум 8 символов')}"`:''}`);
 const codeBox=`<div class="codebox"><p>${L(`Код <b>${esc(AUTH.email)}</b> адресіне жіберілді. Хат келмесе, «Спам» бумасын қараңыз.`,`Код отправлен на <b>${esc(AUTH.email)}</b>. Если письма нет, проверьте папку «Спам».`)}</p>${AUTH.dev?`<p class="dev">${L('Тест режимі: код сервер терезесінде (консольде) көрсетілді.','Тестовый режим: код показан в окне сервера (в консоли).')}</p>`:''}
  ${F('cd',L('Email-ге келген код','Код из письма'),'inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"')}
  <div class="code-acts"><button type="button" class="lnk" id="rsnd" onclick="sendCode()">${L('Кодты қайта жіберу','Отправить код снова')}</button><button type="button" class="lnk" onclick="changeEmail()">${L('Email-ді өзгерту','Изменить email')}</button></div></div>`;
 let f='';
 if(up)f+=F('nm','Аты-жөні','autocomplete="name" placeholder="Мысалы, Айгүл Сәрсенова"');
 f+=F('em','Email',`type="email" inputmode="email" autocomplete="email" placeholder="${L('мысалы, aigul@mail.kz','например, aigul@mail.kz')}"${sent?' readonly':''}`);
 if(mode==='in')f+=F('pw','Құпиясөз','type="password" autocomplete="current-password"')+`<div class="fgt"><button type="button" class="lnk" onclick="setMode('reset')">${L('Құпиясөзді ұмыттыңыз ба?','Забыли пароль?')}</button></div>`;
 if(up){
  f+=F('pw','Құпиясөз',`type="password" autocomplete="new-password" placeholder="${L('кемі 8 таңба','минимум 8 символов')}"`)+pwNew('pw2')
   +'<label>Аттестация санаты<select id="ct">'+CATS.map(c=>`<option>${c}</option>`).join('')+'</select></label><label>Пәні<select id="su"><option value="" selected disabled>Пәнді таңдаңыз</option>'+subjOpts()+'</select></label>'
   +`<label class="chk"><input type="checkbox" id="ok"><span>${L('Аты-жөнімді, email-імді және тест нәтижелерімді UstazMind сайтында сақтауға және өңдеуге келісемін.','Согласен(на) на хранение и обработку моих ФИО, email и результатов тестов на сайте UstazMind.')}</span></label>`;
  if(sent)f+=codeBox;
 }
 if(rs&&sent)f+=codeBox+pwNew('pw')+pwNew('pw2');
 const btn=mode==='in'?'Кіру':sent?(up?'Тіркелу':L('Құпиясөзді сақтау','Сохранить пароль')):L('Код жіберу','Отправить код');
 const note=up?`<p class="mu af-note">${L('Деректер UstazMind серверінде сақталады. Құпиясөз тек шифрланған түрде сақталады.','Данные хранятся на сервере UstazMind. Пароль хранится только в зашифрованном виде.')}</p>`
  :rs?`<p class="af-note"><button type="button" class="lnk" onclick="setMode('in')">← ${L('Кіру бетіне оралу','Вернуться ко входу')}</button></p>`:'';
 // Кірмеген адам «Тест», «Көмекші» не кабинетті ашса, неге кіру керегін айтамыз.
 const why={'#/test':L('Тест тапсыру үшін аккаунтқа кіріңіз немесе тіркеліңіз','Чтобы пройти тест, войдите или зарегистрируйтесь'),
  '#/chat':L('Көмекшіге сұрақ қою үшін аккаунтқа кіріңіз немесе тіркеліңіз','Чтобы задать вопрос помощнику, войдите или зарегистрируйтесь'),
  '#/cabinet':L('Жеке кабинетті ашу үшін аккаунтқа кіріңіз','Чтобы открыть личный кабинет, войдите в аккаунт')}[after];
 return `<section class="auth w"><div class="ah">${why&&!rs?`<p class="over" role="status">${why}</p>`:''}<h1>${rs?L('Құпиясөзді қалпына келтіру','Восстановление пароля'):up?L('Аккаунт ашыңыз — прогресіңіз сақталады','Создайте аккаунт — прогресс сохранится'):L('Қайта оралғаныңызға қуаныштымыз','Рады видеть вас снова')}</h1><p>${rs?L('Email-ге 6 таңбалы код жібереміз. Кодты енгізіп, жаңа құпиясөз қойыңыз.','Мы отправим на email 6-значный код. Введите его и задайте новый пароль.'):L('Тест нәтижелеріңіз, пәндер бойынша пайыздарыңыз және аттестация санатыңыз бір жерде тұрады.','Результаты тестов, проценты по предметам и ваша категория аттестации — в одном месте.')}</p></div>
 <div class="sheet af" oninput="authSave(event)" onchange="authSave(event)" onkeydown="if(event.key==='Enter'&&event.target.tagName==='INPUT'&&event.target.type!=='checkbox'){event.preventDefault();submitAuth()}"><i class="rm tl"></i><i class="rm tr"></i><i class="rm bl"></i><i class="rm br"></i><div class="af-h">${rs?L('Құпиясөзді қалпына келтіру','Восстановление пароля'):up?'Тіркеу парағы':'Кіру парағы'}</div>${rs?'':`<div class="seg"><button type="button" class="${up?'':'on'}" onclick="setMode('in')">Кіру</button><button type="button" class="${up?'on':''}" onclick="setMode('up')">Тіркелу</button></div>`}
 ${f}
 <p class="er" id="er" role="alert"></p><button type="button" class="btn wide" id="authBtn" onclick="submitAuth()">${btn}</button>
 ${note}</div></section>`;
}
async function submitAuth(){
 if(AUTH.busy)return;
 const g=id=>(($('#'+id)||{}).value||''),em=g('em').trim().toLowerCase(),bad=code=>authMsg(errText({code}));
 if(!EMAIL_RE.test(em))return bad('BAD_EMAIL');
 if(mode==='in'){const pw=g('pw');if(!pw)return bad('PW_EMPTY');return authRun(()=>api('auth/login',{email:em,password:pw}))}
 const pw=g('pw'),pw2=g('pw2'),cd=g('cd').replace(/\D/g,'');
 if(mode==='up'){
  if(g('nm').trim().length<2)return bad('BAD_NAME');
  if(pw.length<8)return bad('BAD_PASSWORD');
  if(pw!==pw2)return bad('PW_MISMATCH');
  if(!Object.hasOwn(SUBJ,g('su')))return bad('BAD_SUBJECT');
  if(!($('#ok')||{}).checked)return bad('NO_CONSENT');
  if(!AUTH.sent)return sendCode();
  if(cd.length!==6)return bad('CODE_BAD');
  return authRun(()=>api('auth/signup',{email:em,code:cd,name:g('nm').trim(),password:pw,category:g('ct'),subject:g('su'),consent:true}));
 }
 if(!AUTH.sent)return sendCode();
 if(cd.length!==6)return bad('CODE_BAD');
 if(pw.length<8)return bad('BAD_PASSWORD');
 if(pw!==pw2)return bad('PW_MISMATCH');
 return authRun(()=>api('auth/reset',{email:em,code:cd,password:pw}));
}
async function authRun(fn){
 authBusy(true);
 try{
  const j=await fn(),wasUp=mode==='up';
  setMe(j);clearInterval(RSN);AUTH={v:{},sent:false,dev:false,until:0,busy:false,email:''};mode='in';
  const to=(wasUp&&after==='#/')?'#/cabinet':after;after='#/';location.hash=to;route();flushQ();
 }catch(e){authBusy(false);authMsg(errText(e))}
}
async function sendCode(){
 if(AUTH.busy)return;
 const em=AUTH.sent?AUTH.email:(($('#em')||{}).value||'').trim().toLowerCase();
 if(!EMAIL_RE.test(em))return authMsg(errText({code:'BAD_EMAIL'}));
 if(AUTH.sent&&Date.now()<AUTH.until)return;
 authBusy(true);
 try{
  const j=await api('auth/code',{email:em,purpose:mode==='up'?'signup':'reset',lang}),first=!AUTH.sent;
  Object.assign(AUTH,{sent:true,email:em,dev:!!j.devMode,until:Date.now()+(j.resend||60)*1000});AUTH.v.em=em;delete AUTH.v.cd;
  authBusy(false);
  if(first)route({keepScroll:true});else{rsnTick();authMsg(L('Жаңа код жіберілді.','Новый код отправлен.'),true)}
  const c=$('#cd');if(c){c.value='';c.focus()}
 }catch(e){
  authBusy(false);
  if(e.code==='CODE_WAIT'){
   // Код жақында жіберілген (мысалы, бет жаңартылған): хаттағы кодты енгізуге мүмкіндік береміз.
   const first=!AUTH.sent;
   Object.assign(AUTH,{sent:true,email:em,until:Date.now()+(e.retryAfter||60)*1000});AUTH.v.em=em;
   if(first){route({keepScroll:true});return authMsg(L('Код жақында жіберілген. Хаттағы кодты енгізіңіз немесе жаңасын күте тұрыңыз.','Код уже отправлен недавно. Введите код из письма или дождитесь нового.'))}
   rsnTick();
  }
  authMsg(errText(e));
 }
}
// «Кодты қайта жіберу» батырмасындағы кері санақ.
function rsnTick(){
 clearInterval(RSN);
 const f=()=>{const b=$('#rsnd');if(!b){clearInterval(RSN);return}const s=Math.ceil((AUTH.until-Date.now())/1000);b.disabled=s>0;b.textContent=s>0?L(`Қайта жіберу: ${s} с`,`Отправить снова: ${s} с`):L('Кодты қайта жіберу','Отправить код снова');if(s<=0)clearInterval(RSN)};
 f();RSN=setInterval(f,1000);
}

/* ---------- Жеке кабинет: тек мұғалімнің өз пәні ---------- */
var EDIT=false,AVN=0,PWC=null;
const THR=[50,60,70,80,90];
const CAT_DAT={'Педагог':'Педагогқа','Педагог-модератор':'Педагог-модераторға','Педагог-сарапшы':'Педагог-сарапшыға','Педагог-зерттеуші':'Педагог-зерттеушіге','Педагог-шебер':'Педагог-шеберге'};
const CAT_RU={'Педагог':'Педагог','Педагог-модератор':'Педагог-модератор','Педагог-сарапшы':'Педагог-эксперт','Педагог-зерттеуші':'Педагог-исследователь','Педагог-шебер':'Педагог-мастер'};
const CAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
// Мұғалімнің пәні: профильде сақталған, болмаса ең көп тапсырған пәні.
function mySubj(){
 if(ME&&ME.subject&&Object.hasOwn(SUBJ,ME.subject))return ME.subject;
 const cnt={};DATA.hist.forEach(h=>{if(Object.hasOwn(SUBJ,h.s))cnt[h.s]=(cnt[h.s]||0)+1});
 const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];return top?top[0]:'';
}
// Күнді «27 қазан» / «27 октября» түрінде жазу (браузердің тіл дерегіне тәуелсіз).
const MON_KK=['қаңтар','ақпан','наурыз','сәуір','мамыр','маусым','шілде','тамыз','қыркүйек','қазан','қараша','желтоқсан'],MON_RU=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const fmtDay=(d,ru)=>{const t=new Date(d);return t.getDate()+' '+(ru?MON_RU:MON_KK)[t.getMonth()]};
const errIds=s=>(DATA.wrong[s]||[]).filter(i=>Q[i]&&Q[i][0]===s);
// Ою-өрнекті аватар (фото жоқ кезде).
function avaSVG(){const id='oyu'+(++AVN);return `<svg class="ava" viewBox="0 0 150 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="${id}" width="40" height="22" patternUnits="userSpaceOnUse"><path d="M20 15C20 5 8 3 6 9C5 13 10 14 11 10M20 15C20 5 32 3 34 9C35 13 30 14 29 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".28"/></pattern></defs><rect width="150" height="200" style="fill:var(--paper2)"/><rect width="150" height="200" fill="url(#${id})"/><circle cx="75" cy="100" r="44" style="fill:var(--paper2)" stroke="currentColor" stroke-width="2"/><text x="75" y="114" text-anchor="middle" font-family="Literata,Georgia,serif" font-weight="500" font-size="38" fill="currentColor">${esc(ini())}</text></svg>`}
function pwcV(){
 if(!PWC)return '';
 if(PWC.done)return `<div class="pwc"><p class="ok-t">${esc(PWC.msg)}</p></div>`;
 const ph=L('кемі 8 таңба','минимум 8 символов'),em=esc(ME.email);
 const body=PWC.sent?`<p class="mu">${L(`Код ${em} адресіне жіберілді.`,`Код отправлен на ${em}.`)}${PWC.dev?` <span class="dev">${L('Тест режимі: код сервер терезесінде.','Тестовый режим: код в окне сервера.')}</span>`:''}</p>
  <label>${L('Email-ге келген код','Код из письма')}<input id="pcd" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"></label>
  <label>${L('Жаңа құпиясөз','Новый пароль')}<input id="ppw" type="password" autocomplete="new-password" placeholder="${ph}"></label>
  <label>Құпиясөзді қайталаңыз<input id="ppw2" type="password" autocomplete="new-password"></label>`
  :`<p class="mu">${L(`Растау коды ${em} адресіне жіберіледі.`,`Код подтверждения придёт на ${em}.`)}</p>`;
 return `<div class="pwc"><h3>${L('Құпиясөзді өзгерту','Смена пароля')}</h3>${body}<p class="er" id="per" role="alert">${esc(PWC.msg||'')}</p>
 <div class="acts"><button type="button" class="btn" id="pwBtn" onclick="${PWC.sent?'pwSave()':'pwSend()'}">${PWC.sent?L('Құпиясөзді сақтау','Сохранить пароль'):L('Код жіберу','Отправить код')}</button><button type="button" class="btn o" onclick="PWC=null;route({keepScroll:true})">${L('Болдырмау','Отмена')}</button></div></div>`;
}
function cabV(){
 const ru=lang==='ru',u=ME||{},sb=mySubj(),ph=u.photo||'';
 const pic=ph?`<img class="ava" src="${ph}" alt="">`:avaSVG();
 const upl=ru?'Загрузить фото':'Фото жүктеу';
 const head=`<div class="who"><div class="ph">${pic}<button type="button" class="cam" onclick="document.getElementById('phf').click()" aria-label="${upl}" title="${upl}">${CAM}</button><input type="file" id="phf" accept="image/*" hidden onchange="setPhoto(this.files[0]);this.value=''"></div>
 <div><h1>${esc(me())}</h1><div class="ccat">${esc(cat()||'Педагог')}</div>${sb?`<div class="csub"><span>Пәні:</span> <b>${SUBJ[sb][1]}</b></div>`:''}</div></div>`;
 let body;
 if(!sb){
  body=`<div class="hr"></div><h3 class="pick-h">Пәніңізді таңдаңыз</h3><p class="mu">Кабинет сіздің пәніңізге құрылады. Кейін өзгертуге болады.</p>
  <div class="pick-row"><select id="es0">${subjOpts()}</select><button type="button" class="btn" onclick="setSubj($('#es0').value)">Сақтау</button></div>`;
 }else{
  const H=DATA.hist.filter(h=>h.s===sb),n=H.length;
  const avg=n?Math.round(H.reduce((a,x)=>a+x.p,0)/n):0,best=n?Math.max(...H.map(x=>x.p)):0;
  const ci=Math.max(0,CATS.indexOf(cat()||'Педагог')),ti=Math.min(ci+1,4),thr=THR[ti],tc=CATS[ti],w=errIds(sb).length;
  const goalT=ru?`Подготовка: ${CAT_RU[tc]}`:`${CAT_DAT[tc]} дайындық`;
  const note=!n?(ru?'Пройдите первый тест — результат появится здесь.':'Алғашқы тестті тапсырыңыз — нәтиже осында шығады.')
   :avg>=thr?(ru?'Порог пройден! Закрепите результат.':'Шектен өттіңіз! Нәтижені тұрақты ұстаңыз.')
   :(ru?`До порога ${thr-avg}%.`:`Шекке ${thr-avg}% қалды.`)+(w?(ru?` Сначала повторите ошибки (${w}).`:` Алдымен ${w} қате жауапты қайталаңыз.`):(ru?' Пройдите ещё один тест.':' Тағы бір тест тапсырыңыз.'));
  const dt=d=>fmtDay(d,ru);
  body=`<div class="hr"></div>
  <div class="cnums"><div class="hl"><b>${n?avg+'%':'—'}</b><span>орташа нәтиже</span></div><div><b>${n?best+'%':'—'}</b><span>үздік нәтиже</span></div><div><b>${n}</b><span>тест тапсырылды</span></div></div>
  <div class="hr"></div>
  <div class="goal-h"><b>${goalT}</b><span>${n?`${avg}% / ${thr}%`:`${thr}%`}</span></div>
  <div class="gbar" style="--thr:${thr}%"><i style="width:${avg}%"></i></div>
  <p class="goal-p">${note}</p>
  <div class="acts3"><button type="button" class="btn" onclick="startTest('${sb}')">Тест тапсыру</button>${w?`<button type="button" class="btn o" onclick="startErr('${sb}')"><span>Қателерді қайталау</span> <small>${w}</small></button>`:''}</div>
  ${n?`<div class="hr"></div><div class="clist"><h3>Соңғы тесттер</h3>${H.slice(-3).reverse().map(h=>`<div class="rw"><span>${h.n} сұрақ</span><small>${dt(h.d)}</small><b>${h.p}%</b></div>`).join('')}</div>`:''}`;
 }
 const edit=EDIT?`<div class="card cab-edit" id="cabEdit"><h3>Профильді өңдеу</h3>
 <label>Аты-жөні<input id="en" value="${esc(me())}"></label>
 <label>Аттестация санаты<select id="ec">${CATS.map(c=>`<option${c===cat()?' selected':''}>${c}</option>`).join('')}</select></label>
 <label>Пәні<select id="es">${subjOpts(sb)}</select></label>
 <p class="mu cab-mail">Email: <b>${esc(u.email||'')}</b></p>
 <div class="acts"><button type="button" class="btn" onclick="saveProf()">Сақтау</button><button type="button" class="btn o" onclick="EDIT=false;PWC=null;route({keepScroll:true})">Жабу</button></div>
 ${pwcV()}
 <div class="acts">${PWC?'':`<button type="button" class="btn o" onclick="PWC={};route({keepScroll:true})">${L('Құпиясөзді өзгерту','Сменить пароль')}</button>`}${ph?'<button type="button" class="btn o" onclick="rmPhoto()">Фотоны өшіру</button>':''}<button type="button" class="btn o dg" onclick="clrHist()">Тарихты тазалау</button><button type="button" class="btn o dg" onclick="delAcc()">Аккаунтты жою</button></div></div>`:'';
 const hasRes=sb&&DATA.hist.some(h=>h.s===sb);
 return `<div class="w pg cab"><div class="minis"><div class="sheet cab-sheet"><i class="rm tl"></i><i class="rm tr"></i><i class="rm bl"></i><i class="rm br"></i>${head}${body}</div>${edit}
 <div class="cab-links"><button type="button" onclick="openEdit()">Профильді өңдеу</button><button type="button" onclick="openEdit('es')">Пәнді өзгерту</button>${hasRes?'<button type="button" onclick="shareRes()">Нәтижемен бөлісу</button>':''}<button type="button" onclick="logout()">Шығу</button></div></div></div>`;
}
function openEdit(focus){EDIT=true;route({keepScroll:true});const e=$('#cabEdit');if(e){e.scrollIntoView({behavior:'smooth',block:'center'});const f=$('#'+(focus||'en'));if(f)f.focus()}}
async function setSubj(k){if(!Object.hasOwn(SUBJ,k)||!ME)return;try{const j=await api('me',{subject:k});Object.assign(ME,j.user);route()}catch(e){alert(errText(e))}}
async function saveProf(){
 const nm=($('#en').value||'').trim(),k=$('#es').value;if(!ME)return;
 if(nm.length<2)return alert(errText({code:'BAD_NAME'}));
 try{const j=await api('me',{name:nm,category:$('#ec').value,subject:Object.hasOwn(SUBJ,k)?k:ME.subject});Object.assign(ME,j.user);EDIT=false;PWC=null;route()}catch(e){alert(errText(e))}
}
async function pwSend(){
 const b=$('#pwBtn');if(b)b.disabled=true;
 try{const j=await api('auth/code',{email:ME.email,purpose:'reset',lang});PWC={sent:true,dev:!!j.devMode};route({keepScroll:true});const c=$('#pcd');if(c)c.focus()}
 catch(e){PWC={msg:errText(e)};route({keepScroll:true})}
}
async function pwSave(){
 const g=id=>(($('#'+id)||{}).value||''),cd=g('pcd').replace(/\D/g,''),pw=g('ppw'),say=c=>{const p=$('#per');if(p)p.textContent=typeof c==='string'?c:errText(c)};
 if(cd.length!==6)return say({code:'CODE_BAD'});
 if(pw.length<8)return say({code:'BAD_PASSWORD'});
 if(pw!==g('ppw2'))return say({code:'PW_MISMATCH'});
 const b=$('#pwBtn');if(b)b.disabled=true;
 try{const j=await api('auth/reset',{email:ME.email,code:cd,password:pw});setMe(j);PWC={done:true,msg:L('Құпиясөз өзгертілді. Басқа құрылғылардағы кіру жабылды.','Пароль изменён. На других устройствах выполнен выход.')};route({keepScroll:true})}
 catch(e){if(b)b.disabled=false;say(e)}
}
// Қате жауаптардан тест: сол пәннің бұрын қате жауап берілген сұрақтары.
function startErr(s){
 if(!Object.hasOwn(SUBJ,s))return;
 const ids=errIds(s);if(!ids.length)return;
 const saved=Number(st.g('att_test_count',25)),max=TEST_COUNTS.includes(saved)?saved:25;
 const qs=shuf(ids.map(i=>Q[i])).slice(0,max);
 T={s,qs,a:qs.map(()=>-1),i:0,t0:0,lim:testDurationMinutes(s)*60,err:true};RES=null;
 if(location.hash!=='#/test')location.hash='#/test';else route();
}
// Фото: 3×4 пішімге қиып, 300×400 JPEG ретінде серверге сақталады.
async function setPhoto(f){
 if(!f||!/^image\//.test(f.type)||!ME)return;
 let data;
 try{
  const bmp=await createImageBitmap(f),W=300,H=400,c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d'),k=Math.max(W/bmp.width,H/bmp.height),w=bmp.width*k,h=bmp.height*k;
  x.drawImage(bmp,(W-w)/2,(H-h)/2,w,h);data=c.toDataURL('image/jpeg',.85);
 }catch(e){return alert(lang==='ru'?'Не удалось обработать фото. Попробуйте другое изображение.':'Фотоны өңдеу мүмкін болмады. Басқа суретті байқап көріңіз.')}
 try{const j=await api('me/photo',{photo:data});ME.photo=j.photo;route({keepScroll:true})}catch(e){alert(errText(e))}
}
async function rmPhoto(){try{await api('me/photo',{photo:''});ME.photo='';route({keepScroll:true})}catch(e){alert(errText(e))}}
// Нәтижемен бөлісу: соңғы тест нәтижесінен сурет жасалады.
async function shareRes(){
 const sb=mySubj(),H=DATA.hist.filter(h=>h.s===sb);if(!H.length)return;
 const h=H[H.length-1],ru=lang==='ru',sn=ru?(D[SUBJ[sb][1]]||SUBJ[sb][1]):SUBJ[sb][1];
 try{await Promise.all([document.fonts.load('800 100px Geologica'),document.fonts.load('500 100px Literata'),document.fonts.load('italic 500 80px Literata')])}catch(e){}
 const c=document.createElement('canvas');c.width=c.height=1080;const x=c.getContext('2d');
 x.fillStyle='#F3F0E8';x.fillRect(0,0,1080,1080);x.fillStyle='#FFFDF8';x.fillRect(60,60,960,960);x.strokeStyle='#E3DDD0';x.lineWidth=2;x.strokeRect(60,60,960,960);
 x.fillStyle='#1D1B17';[[88,88],[970,88],[88,970],[970,970]].forEach(([a,b])=>x.fillRect(a,b,22,22));
 x.font='800 48px Geologica, sans-serif';x.fillText('Ustaz',130,200);const uw=x.measureText('Ustaz').width;x.fillStyle='#2340D0';x.fillText('Mind',130+uw,200);
 x.fillStyle='#6B655B';x.font='500 38px Geologica, sans-serif';x.fillText(me(),130,310);
 x.fillStyle='#1D1B17';x.font='700 46px Geologica, sans-serif';x.fillText(`${sn}, ${h.n} ${ru?'вопросов':'сұрақ'}`,130,372);
 x.font='500 280px Literata, Georgia, serif';const txt=h.p+'%',tw=x.measureText(txt).width;x.fillText(txt,160,700);
 x.strokeStyle='#B8322A';x.lineWidth=7;x.lineCap='round';x.beginPath();x.ellipse(160+tw/2,600,tw/2+80,170,-0.04,0.3*Math.PI,2.25*Math.PI);x.stroke();
 x.save();x.translate(130,905);x.rotate(-0.04);x.fillStyle='#B8322A';x.font='italic 500 84px Literata, Georgia, serif';x.fillText(h.p>=70?(ru?'Молодец!':'Жарайсыз!'):(ru?'Вперёд!':'Алға!'),0,0);x.restore();
 x.fillStyle='#6B655B';x.font='500 32px Geologica, sans-serif';x.textAlign='right';x.fillText(fmtDay(h.d,ru),950,900);
 const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)return;
 const file=new File([blob],'UstazMind-natije.png',{type:'image/png'});
 if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'UstazMind',text:`${sn}: ${h.p}%`})}catch(e){}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
async function clrHist(){
 if(!confirm(lang==='ru'?'Очистить всю историю тестов?':'Барлық тест тарихы өшіріледі. Жалғастырасыз ба?'))return;
 try{await api('attempts/clear',{});st.s(qk(),[]);DATA={hist:[],wrong:{}};EDIT=false;PWC=null;route()}catch(e){alert(errText(e))}
}
async function delAcc(){
 if(!confirm(lang==='ru'?'Удалить аккаунт и всю историю? Это действие нельзя отменить.':'Аккаунт пен барлық нәтиже біржола өшіріледі. Жалғастырасыз ба?'))return;
 try{await api('me/delete',{});try{localStorage.removeItem('att_c_'+U);localStorage.removeItem(qk())}catch(e){}setMe(null);EDIT=false;PWC=null;location.hash='#/';route()}catch(e){alert(errText(e))}
}

/* ---------- Жоғарыға шығу стрелкасы ---------- */
(function(){const b=document.createElement('button');b.className='totop';b.type='button';b.title='Жоғарыға';b.setAttribute('aria-label','Жоғарыға');
b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>';
b.onclick=()=>window.scrollTo({top:0,behavior:'smooth'});document.body.appendChild(b);
// Телефонда батырма мәтінді жаппауы үшін тек жоғары қарай айналдырғанда шығады да, 2,5 секундтан кейін жасырылады.
const phone=matchMedia('(max-width:900px)');let lastY=window.scrollY||0,hideT=0;
const f=()=>{const y=window.scrollY||document.documentElement.scrollTop;
 if(!phone.matches){clearTimeout(hideT);b.classList.toggle('on',y>400);lastY=y;return}
 const dy=y-lastY;if(y>400&&Math.abs(dy)<=2)return;
 if(y<=400||dy>0){clearTimeout(hideT);b.classList.remove('on')}
 else{b.classList.add('on');clearTimeout(hideT);hideT=setTimeout(()=>b.classList.remove('on'),2500)}
 lastY=y};
addEventListener('scroll',f,{passive:true});f()})();

boot();
