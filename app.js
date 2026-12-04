const tg = window.Telegram && window.Telegram.WebApp;
try { if (tg) { tg.ready(); tg.expand(); tg.setHeaderColor('#09090B'); tg.setBackgroundColor('#09090B'); } } catch(e) {}
const buzz = () => { try { if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred('light'); } catch(e) {} };

const quotes = [
  "«Делай — и всё будет. Маленький шаг сегодня сильнее идеального плана на завтра»",
  "«Порядок снаружи начинается с ясности внутри»",
  "«Не жди идеального момента — возьми обычный момент и сделай его сильным»",
  "«Дисциплина — это выбор между тем, чего хочешь сейчас, и тем, чего хочешь больше всего»",
  "«Фокус на одном главном действии побеждает суету десяти мелких»"
];
let qIdx = Math.floor(Math.random() * quotes.length);
document.getElementById('sQuote').textContent = quotes[qIdx];
document.getElementById('hQuote').textContent = quotes[qIdx];
function nextQuote() { buzz(); qIdx = (qIdx + 1) % quotes.length; document.getElementById('hQuote').textContent = quotes[qIdx]; }

let secLeft = 1500, tInt = null;
function updTimer() { const m = String(Math.floor(secLeft/60)).padStart(2,'0'), s = String(secLeft%60).padStart(2,'0'); document.getElementById('tVal').textContent = m + ':' + s; }
function toggleTimer() { buzz(); if (tInt) { clearInterval(tInt); tInt = null; document.getElementById('tBtn').textContent = '▶ Старт'; } else { document.getElementById('tBtn').textContent = '⏸ Пауза'; tInt = setInterval(() => { if (secLeft > 0) { secLeft--; updTimer(); } else { clearInterval(tInt); tInt = null; st.bonus = (st.bonus || 0) + 25; save(); alert('Фокус-сессия завершена! +25 pts'); } }, 1000); } }
function resetTimer() { buzz(); clearInterval(tInt); tInt = null; secLeft = 1500; updTimer(); document.getElementById('tBtn').textContent = '▶ Старт'; }

let st = JSON.parse(localStorage.getItem('ping_clean_v3') || 'null') || {
  streak: 3, pulse: 'mid', bonus: 0, days: new Array(7).fill(0),
  t: [{id:1,txt:'Finish important tasks',p:'Важно',d:true},{id:2,txt:'Track your spending',p:'Сегодня',d:true},{id:3,txt:'Собрать монохромный PING',p:'Сегодня',d:true},{id:4,txt:'Купить продукты на вечер',p:'Сегодня',d:false},{id:5,txt:'Почитать 30 минут',p:'Позже',d:false}],
  n: [{id:1,t:'Концепция PING',b:'Меньше хаоса — больше ясности'},{id:2,t:'Список покупок',b:'Авокадо, кофе, оливковое масло'}],
  x: [{id:1,t:'Поступление',a:45000,tp:'income',c:'Доход'},{id:2,t:'Кофе и завтрак',a:650,tp:'expense',c:'Еда'},{id:3,t:'Подписки',a:990,tp:'expense',c:'Покупки'}]
};

const todayIdx = (new Date().getDay() + 6) % 7;
function markDay() { if (!st.days[todayIdx]) { st.days[todayIdx] = 1; st.streak = (st.streak || 1) + 1; } }
function setPulse(p) { buzz(); st.pulse = p; save(); }
const save = () => { localStorage.setItem('ping_clean_v3', JSON.stringify(st)); draw(); };

const order = ['home', 'tasks', 'finance', 'notes', 'together'];
let cur = 'home';
function go(id) {
  if (id === cur) return;
  buzz();
  const dir = order.indexOf(id) >= order.indexOf(cur) ? 'sr' : 'sl';
  cur = id;
  document.querySelectorAll('.sec').forEach(e => e.classList.remove('act', 'sr', 'sl'));
  document.querySelectorAll('.d-btn').forEach(e => e.classList.remove('act'));
  document.getElementById('sec-' + id).classList.add('act', dir);
  const b = document.querySelector('.d-btn[data-t="' + id + '"]');
  if (b) b.classList.add('act');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

const openQ = () => { buzz(); document.getElementById('qMod').classList.add('open'); };
const closeQ = () => document.getElementById('qMod').classList.remove('open');
const addT = () => { const v = document.getElementById('tIn').value.trim(); if (!v) return; buzz(); st.t.unshift({id:Date.now(),txt:v,p:document.getElementById('tPri').value,d:false}); document.getElementById('tIn').value = ''; save(); };
const togT = id => { buzz(); const x = st.t.find(i => i.id === id); if (x) { x.d = !x.d; if (x.d) markDay(); } save(); };
const delT = (id, e) => { e.stopPropagation(); st.t = st.t.filter(i => i.id !== id); save(); };
const addN = () => { const b = document.getElementById('nB').value.trim(); if (!b) return; buzz(); st.n.unshift({id:Date.now(),t:document.getElementById('nT').value.trim() || 'Заметка',b}); document.getElementById('nT').value = ''; document.getElementById('nB').value = ''; save(); };
const delN = id => { st.n = st.n.filter(i => i.id !== id); save(); };
const addX = () => { const t = document.getElementById('xT').value.trim(), a = parseFloat(document.getElementById('xA').value); if (!t || isNaN(a) || a <= 0) return; buzz(); st.x.unshift({id:Date.now(),t,a,tp:document.getElementById('xTp').value,c:document.getElementById('xC').value}); document.getElementById('xT').value = ''; document.getElementById('xA').value = ''; markDay(); save(); };
const delX = id => { st.x = st.x.filter(i => i.id !== id); save(); };

function pickRandom() {
  buzz();
  const open = st.t.filter(i => !i.d);
  if (!open.length) { alert('Все задачи на сегодня выполнены!'); return; }
  draw(open[Math.floor(Math.random() * open.length)].id);
}

function draw(hlId = null) {
  const dn = st.t.filter(i => i.d).length, tot = st.t.length, left = tot - dn;
  const score = Math.min(100, dn * 15 + st.x.length * 5 + (st.bonus || 0));
  document.getElementById('sBadge').textContent = `⚡ ${st.streak || 1} DAYS`;
  document.getElementById('rBadge').textContent = score >= 85 ? 'Zen Master' : score >= 60 ? 'Architect' : score >= 30 ? 'Focused' : 'Starter';
  document.getElementById('cVal').textContent = score + ' pts';
  document.getElementById('rChip').textContent = `${dn} из ${tot} задач готово`;
  document.getElementById('tLeft').textContent = `Осталось ${left}`;
  document.getElementById('nCnt').textContent = `${st.n.length} записи`;

  const days = ['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'];
  document.getElementById('wGrid').innerHTML = days.map((d, i) => `<div class="d-box ${st.days[i] ? 'act' : ''}">${d}</div>`).join('');
  document.querySelectorAll('.p-btn').forEach(b => b.classList.toggle('sel', b.dataset.p === st.pulse));
  const hints = { low: 'Закрой 1 самую лёгкую задачу', mid: 'Отличный темп для главных дел', max: 'Запускай таймер на 25 минут!' };
  document.getElementById('pHint').textContent = hints[st.pulse] || 'Выбери настрой';

  const rT = i => `<div class="item ${hlId===i.id?'hl':''}" onclick="togT(${i.id})"><div class="chk ${i.d?'dn':''}">${i.d?'✓':''}</div><div class="ib"><div class="it ${i.d?'dn':''}">${i.txt}</div><div class="is">${i.p}</div></div><span class="pill">${i.p}</span><button class="del" onclick="delT(${i.id},event)">×</button></div>`;
  document.getElementById('hList').innerHTML = st.t.slice(0, 3).map(rT).join('');
  document.getElementById('tList').innerHTML = st.t.map(rT).join('');
  document.getElementById('nList').innerHTML = st.n.map(i => `<div class="item"><div class="chk dn">✎</div><div class="ib"><div class="it">${i.t}</div><div class="is">${i.b}</div></div><button class="del" onclick="delN(${i.id})">×</button></div>`).join('');

  let inc = 0, exp = 0;
  st.x.forEach(i => i.tp === 'income' ? inc += i.a : exp += i.a);
  const bal = inc - exp;
  document.getElementById('fSubT').textContent = bal.toLocaleString('ru-RU') + ' ₽';
  document.getElementById('fBal').textContent = bal.toLocaleString('ru-RU') + ' ₽';
  document.getElementById('fSub').textContent = `Доходы +${inc.toLocaleString('ru-RU')} ₽ • Расходы −${exp.toLocaleString('ru-RU')} ₽`;
  document.getElementById('xList').innerHTML = st.x.map(i => `<div class="item"><div class="chk ${i.tp==='income'?'dn':''}">${i.tp==='income'?'+':'−'}</div><div class="ib"><div class="it">${i.t}</div><div class="is">${i.c}</div></div><div style="font-weight:700;color:${i.tp==='income'?'#FAFAFA':'#A1A1AA'}">${i.tp==='income'?'+':'−'}${i.a.toLocaleString('ru-RU')} ₽</div><button class="del" onclick="delX(${i.id})">×</button></div>`).join('');
}
draw();
